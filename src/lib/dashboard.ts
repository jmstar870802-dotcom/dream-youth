// 첫 화면 대시보드의 통계(등록·출석·결석·새친구, 주간 출석, 출석률)를 계산한다
import { splitAttendance } from "@/lib/attend";
import type { Member } from "@/lib/member";
import { buildNewcomers, sundaysBetween } from "@/lib/newcomer";
import type { AttendMaster, ClassInfo } from "@/types/types";

const WEEKS = 8;
const LEVELS = [["M", "중학교"], ["H", "고등학교"]] as const; // 학교 코드의 코드연결1
const PRE_MIDDLE_SCHOOL = "998"; // 학교 코드의 예비중학

export interface DashboardData {
  date: string; // 통계 기준 일요일
  registered: number;
  present: number;
  absent: number;
  newcomers: number;
  rate: number; // 출석률(%)
  weeks: { label: string; count: number }[]; // 오래된 주부터
  grades: { label: string; present: number; total: number }[]; // 학년별 출석
}

// 한국 시간 기준 오늘 또는 그 이전의 가장 최근 일요일(YYYY-MM-DD)
export function lastSunday(now: Date = new Date()) {
  const today = new Date(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(now));
  today.setUTCDate(today.getUTCDate() - today.getUTCDay());
  return today.toISOString().slice(0, 10);
}

// records는 새친구 판단에 필요한 6개월치 출석부이며, 주간 출석도 여기서 함께 센다.
export function buildDashboard(base: string, members: Member[], classes: ClassInfo[], records: AttendMaster[], schools: { cdSysDef: string; cdConn1: string | null }[] = []): DashboardData {
  const { present, absent } = splitAttendance(base, members, classes, records.filter((r) => r.attendDate === base));
  const registered = present.length + absent.length;
  const first = new Date(`${base}T00:00:00Z`);
  first.setUTCDate(first.getUTCDate() - 7 * (WEEKS - 1));
  const sundays = sundaysBetween(first.toISOString().slice(0, 10), base).reverse();
  const count = (date: string) =>
    new Set(records.filter((r) => r.attendDate === date).flatMap((r) => r.attendDetail.filter((d) => d.attendYn === "Y").map((d) => d.memberId))).size;

  // 학년별 출석. 학교의 중·고 구분과 학년(1~3)으로 나누고, 예비중이 아닌 나머지는 "해당없음"으로 모은다.
  const memberOf = new Map(members.map((m) => [m.id, m]));
  const levelOf = new Map(schools.map((s) => [s.cdSysDef, s.cdConn1]));
  const row = (label: string) => ({ label, present: 0, total: 0 });
  const rows = new Map<string, ReturnType<typeof row>>(LEVELS.flatMap(([level, name]) => [1, 2, 3].map((g) => [`${level}${g}`, row(`${name} ${g}학년`)] as const)));
  const preMiddle = row("예비중");
  const none = row("해당없음");
  for (const [list, isPresent] of [[present, 1], [absent, 0]] as const) {
    for (const { memberId } of list) {
      const m = memberOf.get(memberId);
      const school = m?.school ?? "";
      const target = school === PRE_MIDDLE_SCHOOL ? preMiddle : (rows.get(`${levelOf.get(school)}${m?.grade}`) ?? none);
      target.total += 1;
      target.present += isPresent;
    }
  }
  const grades = [...rows.values(), preMiddle, none].filter((g) => g.total > 0);

  return {
    date: base,
    registered,
    present: present.length,
    absent: absent.length,
    newcomers: buildNewcomers(base, members, classes, records).rows.length,
    rate: registered ? Math.round((present.length / registered) * 100) : 0,
    grades,
    weeks: sundays.map((d) => ({ label: d.slice(5).replace("-", "/"), count: count(d) })),
  };
}
