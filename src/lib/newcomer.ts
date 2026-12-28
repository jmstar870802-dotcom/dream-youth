// 새친구 대상 학생(기준년 또는 최근 6개월)과 주차별 출석표를 계산한다
import type { Member } from "@/lib/member";
import type { AttendMaster, ClassInfo } from "@/types/types";

export type CellState = "present" | "absent" | "none" | "before";

export interface NewcomerRow {
  memberId: number;
  name: string;
  school: string | null;
  classId: string | null;
  className: string;
  registrDate: string;
  cells: CellState[]; // dates와 같은 순서
  attended: number;
  total: number; // 등록 후 일요일 수
  warn: boolean; // 최근 두 주를 모두 출석하지 않음
}

const toDate = (value: string) => new Date(`${value}T00:00:00Z`);
const toText = (d: Date) => d.toISOString().slice(0, 10);
const digits = (value: string) => value.replaceAll("-", "");

// months개월 전 날짜. 그 달에 같은 날이 없으면 말일로 맞춘다.
export function monthsBefore(date: string, months: number) {
  const d = toDate(date);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() - months);
  const lastDay = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, lastDay));
  return toText(d);
}

// from~to 사이의 일요일을 최근 순으로 돌려준다.
export function sundaysBetween(from: string, to: string) {
  const end = toDate(to);
  end.setUTCDate(end.getUTCDate() - end.getUTCDay());
  const result: string[] = [];
  for (; toText(end) >= from; end.setUTCDate(end.getUTCDate() - 7)) result.push(toText(end));
  return result;
}

// 주소의 ?year= 값으로 조회 기간을 정한다. 목록에 없는 값은 올해이고, 올해는 오늘까지다.
export function yearRange(param: string | undefined, today: string, members: Member[]) {
  const current = Number(today.slice(0, 4));
  const registered = members
    .filter((m) => m.mngrSe === "S" && m.registrDate)
    .map((m) => Number(m.registrDate!.slice(0, 4)))
    .filter((y) => y > 0 && y <= current);
  const first = Math.min(current, ...registered);
  const years = Array.from({ length: current - first + 1 }, (_, i) => current - i);
  const year = years.includes(Number(param)) ? Number(param) : current;
  return { year, years, from: `${year}-01-01`, to: year === current ? today : `${year}-12-31` };
}

// start~base에 등록한 학생이 대상이다. start를 생략하면 base에서 6개월 전이다.
export function buildNewcomers(base: string, members: Member[], classes: ClassInfo[], records: AttendMaster[], start = monthsBefore(base, 6)) {
  const dates = sundaysBetween(start, base);
  // 날짜별로 학생의 출석 여부를 모은다. 같은 날 기록이 둘 이상이면 출석을 우선한다.
  const attend = new Map<string, "Y" | "N">();
  for (const r of records) {
    for (const d of r.attendDetail) {
      const key = `${r.attendDate}|${d.memberId}`;
      if (attend.get(key) !== "Y") attend.set(key, d.attendYn === "Y" ? "Y" : "N");
    }
  }

  const rows: NewcomerRow[] = [];
  for (const m of members) {
    const reg = m.registrDate;
    if (m.mngrSe !== "S" || m.useYn !== "Y" || !reg || digits(reg) < digits(start) || digits(reg) > digits(base)) continue;
    const cells = dates.map<CellState>((date) => {
      if (digits(date) < digits(reg)) return "before";
      const yn = attend.get(`${date}|${m.id}`);
      return yn === "Y" ? "present" : yn === "N" ? "absent" : "none";
    });
    const registered = cells.filter((c) => c !== "before").length;
    rows.push({
      memberId: m.id,
      name: m.userName,
      school: m.school,
      classId: m.class,
      className: classes.find((c) => c.classId === m.class)?.className ?? "",
      registrDate: reg,
      cells,
      attended: cells.filter((c) => c === "present").length,
      total: registered,
      warn: registered >= 2 && cells[0] !== "present" && cells[1] !== "present",
    });
  }
  rows.sort((a, b) => a.className.localeCompare(b.className, "ko") || a.name.localeCompare(b.name, "ko"));
  return { dates, rows };
}
