// 출석관리 화면과 저장에서 함께 쓰는 값
import { classTeachers } from "@/lib/member";
import { AttendMaster, ClassInfo, UserData } from "@/types/types";

export interface AttendEntry {
  memberId: number;
  attendYn: "Y" | "N";
  bigo: string;
}

export interface AttendStudent extends AttendEntry {
  name: string;
}

// 한국 시간 기준 오늘 이후의 첫 일요일(오늘이 일요일이면 오늘)을 YYYY-MM-DD로 돌려준다.
export function upcomingSunday(now: Date = new Date()) {
  const today = new Date(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(now));
  today.setUTCDate(today.getUTCDate() + ((7 - today.getUTCDay()) % 7));
  return today.toISOString().slice(0, 10);
}

// 출석일자 이후에 등록한 학생은 제외한다. 등록일이 없는 학생은 항상 보여준다. "-"를 제거한 뒤 비교한다.
export const isRegistered = (registrDate: string | null, date: string) =>
  !registrDate || registrDate.replaceAll("-", "") <= date.replaceAll("-", "");

// 학교·학년 코드값을 코드명으로 바꾸는 표. 표에 없으면 코드값을 그대로 쓴다.
export interface CodeNames {
  schools: Record<string, string>;
  grades: Record<string, string>;
}

// 학생명 표기. "홍길동(학교명/학년)" 형태이며 학교·학년이 없으면 있는 값만 붙인다.
export const studentLabel = (
  m: { userName: string; school: string | null; grade: string | null },
  names: CodeNames = { schools: {}, grades: {} },
) => {
  const info = [m.school && (names.schools[m.school] ?? m.school), m.grade && (names.grades[m.grade] ?? m.grade)]
    .filter(Boolean)
    .join("/");
  return info ? `${m.userName}(${info})` : m.userName;
};

export interface StatusRow {
  memberId: number;
  name: string;
  className: string;
  teachers: string;
  bigo: string;
  isEntered: boolean; // 그 날짜에 출석이 저장되었는지
}

// 선생님은 담당 반만 출석을 다룬다. 선생님이 아니면 null, 담당 반이 없으면 빈 문자열이다.
export function teacherClassId(
  user: { id: number; mngrSe: string } | undefined,
  members: { id: number; class: string | null }[],
) {
  if (user?.mngrSe !== "T") return null;
  return members.find((m) => m.id === Number(user.id))?.class ?? "";
}

export interface SaveNotice {
  type: "success" | "warning" | "error";
  text: string;
}

// 저장 결과를 화면에 보여 줄 문구로 바꾼다. 성공인데 error가 있으면 함께 알릴 안내다.
export function saveNotice(result: { status: boolean; error: string }, entries: { attendYn: string }[]): SaveNotice {
  if (!result.status) return { type: "error", text: result.error };
  if (result.error) return { type: "warning", text: result.error };
  const present = entries.filter((e) => e.attendYn === "Y").length;
  return { type: "success", text: `저장했습니다. 출석 ${present}명, 결석 ${entries.length - present}명` };
}

// 그 날짜의 학생을 출석과 미출석으로 나눈다. 저장된 기록이 없는 학생은 미출석이다.
export function splitAttendance(
  date: string,
  members: Omit<UserData, "password">[],
  classes: ClassInfo[],
  records: AttendMaster[],
  names?: CodeNames,
) {
  const teachers = members
    .filter((m) => m.mngrSe === "T" && m.useYn === "Y")
    .sort((a, b) => a.userName.localeCompare(b.userName, "ko"))
    .map((m) => ({ value: String(m.id), label: m.userName, classId: m.class }));
  const present: StatusRow[] = [];
  const absent: StatusRow[] = [];

  for (const m of members) {
    if (m.mngrSe !== "S" || !isRegistered(m.registrDate, date)) continue;
    const saved = records.flatMap((r) => r.attendDetail.filter((d) => d.memberId === m.id));
    // 반을 옮겨 기록이 둘 이상이면 출석한 기록을 우선한다.
    const detail = saved.find((d) => d.attendYn === "Y") ?? saved[0];
    if (!detail && m.useYn !== "Y") continue;
    const classId = detail?.classId ?? m.class;
    (detail?.attendYn === "Y" ? present : absent).push({
      memberId: m.id,
      name: studentLabel(m, names),
      className: classes.find((c) => c.classId === classId)?.className ?? "",
      teachers: classTeachers(teachers, classId).names,
      bigo: detail?.bigo ?? "",
      isEntered: !!detail,
    });
  }

  const order = (a: StatusRow, b: StatusRow) =>
    a.className.localeCompare(b.className, "ko") || a.name.localeCompare(b.name, "ko");
  return { present: present.sort(order), absent: absent.sort(order) };
}
