// 첫 화면 대시보드의 통계(등록·출석·결석·새친구, 주간 출석, 출석률)를 계산한다
import { splitAttendance } from "@/lib/attend";
import type { Member } from "@/lib/member";
import { buildNewcomers, sundaysBetween } from "@/lib/newcomer";
import type { AttendMaster, ClassInfo } from "@/types/types";

const WEEKS = 8;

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
export function buildDashboard(base: string, members: Member[], classes: ClassInfo[], records: AttendMaster[], gradeOptions: { value: string; label: string }[] = []): DashboardData {
  const { present, absent } = splitAttendance(base, members, classes, records.filter((r) => r.attendDate === base));
  const registered = present.length + absent.length;
  const first = new Date(`${base}T00:00:00Z`);
  first.setUTCDate(first.getUTCDate() - 7 * (WEEKS - 1));
  const sundays = sundaysBetween(first.toISOString().slice(0, 10), base).reverse();
  const count = (date: string) =>
    new Set(records.filter((r) => r.attendDate === date).flatMap((r) => r.attendDetail.filter((d) => d.attendYn === "Y").map((d) => d.memberId))).size;

  // 학년별 출석. 학년 코드에 없는 학생은 "기타"로 모으고, 인원이 없는 학년은 뺀다.
  const gradeOf = new Map(members.map((m) => [m.id, m.grade]));
  const rows = new Map<string, { label: string; present: number; total: number }>(gradeOptions.map((g) => [g.value, { label: g.label, present: 0, total: 0 }]));
  const etc = { label: "기타", present: 0, total: 0 };
  for (const [list, isPresent] of [[present, 1], [absent, 0]] as const) {
    for (const row of list) {
      const target = rows.get(gradeOf.get(row.memberId) ?? "") ?? etc;
      target.total += 1;
      target.present += isPresent;
    }
  }
  const grades = [...rows.values(), etc].filter((g) => g.total > 0);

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
