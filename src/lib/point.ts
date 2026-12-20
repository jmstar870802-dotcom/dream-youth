// 포인트관리 화면과 저장에서 함께 쓰는 값
export const POINT_CODE = "A003";
export const ATTEND_POINT_SE = "A1"; // 포인트구분의 "출석"

export interface PointRecord {
  id: number;
  userId: number; // 학생(Member) id
  pointDate: string;
  pointSe: string;
  point: number;
}

export interface PointKind {
  value: string;
  label: string;
  conn?: string; // 코드연결1. 고르면 포인트에 자동으로 넣는다.
}

export interface PointRow extends PointRecord {
  name: string;
  className: string;
  grade: string;
  school: string;
  kind: string;
}

type Names = Record<string, string>;

export const todayKst = (now: Date = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(now);

// n개월 전 같은 날. 그 달에 없는 날짜면 말일로 맞춘다.
export function monthsBefore(date: string, months: number) {
  const [year, month, day] = date.split("-").map(Number);
  const lastDay = new Date(Date.UTC(year, month - months, 0)).getUTCDate();
  return new Date(Date.UTC(year, month - 1 - months, Math.min(day, lastDay))).toISOString().slice(0, 10);
}

const normalize = (text: string) => text.replace(/\s/g, "").toLowerCase();

// 포인트 기록에 현재 학생 정보를 붙이고 조회조건으로 거른다. fixedClassId가 null이 아니면 그 반만 남긴다.
export function pointRows(
  points: PointRecord[],
  members: { id: number; userName: string; class: string | null; grade: string | null; school: string | null }[],
  names: { classes: Names; grades: Names; schools: Names; kinds: Names },
  filter: { classId: string; name: string; fixedClassId: string | null },
): PointRow[] {
  const students = new Map(members.map((m) => [m.id, m]));
  const label = (list: Names, code: string | null) => (code ? (list[code] ?? code) : "");

  return points.flatMap((record) => {
    const student = students.get(record.userId);
    if (!student) return [];
    if (filter.fixedClassId !== null && (!filter.fixedClassId || student.class !== filter.fixedClassId)) return [];
    if (filter.classId && student.class !== filter.classId) return [];
    if (!normalize(student.userName).includes(normalize(filter.name))) return [];
    return [{
      ...record,
      name: student.userName,
      className: label(names.classes, student.class),
      grade: label(names.grades, student.grade),
      school: label(names.schools, student.school),
      kind: label(names.kinds, record.pointSe),
    }];
  });
}

// 코드연결1에 적힌 점수. 0이 아닌 정수가 아니면 빈 문자열이다.
export const toPoint = (value: string | undefined) => {
  const text = value?.trim() ?? "";
  return /^[+-]?\d+$/.test(text) && Number(text) !== 0 ? String(Number(text)) : "";
};

// 구분을 바꿀 때의 포인트 입력값. 새 구분에 점수가 없으면 자동으로 넣었던 값만 지운다.
export function autoPoint(current: string, previousConn: string | undefined, nextConn: string | undefined) {
  const next = toPoint(nextConn);
  if (next) return next;
  return current === toPoint(previousConn) ? "" : current;
}
