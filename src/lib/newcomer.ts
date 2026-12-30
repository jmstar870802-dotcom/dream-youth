// 기준년에 등록한 새친구과 주차별 출석표를 계산한다
import type { Member } from "@/lib/member";
import type { AttendMaster, ClassInfo } from "@/types/types";

export interface NewcomerRow {
  no: number; // insertDate가 빠른 순 일련번호
  memberId: number;
  name: string;
  school: string | null;
  classId: string | null;
  className: string;
  registrDate: string;
  attendDates: string[]; // 출석한 일요일, 최근 순
  attended: number;
  total: number; // 등록 후 일요일 수
  warn: boolean; // 최근 두 주를 모두 출석하지 않음
}

const toDate = (value: string) => new Date(`${value}T00:00:00Z`);
const toText = (d: Date) => d.toISOString().slice(0, 10);
const digits = (value: string) => value.replaceAll("-", "");

// from~to 사이의 일요일을 최근 순으로 돌려준다.
export function sundaysBetween(from: string, to: string) {
  const end = toDate(to);
  end.setUTCDate(end.getUTCDate() - end.getUTCDay());
  const result: string[] = [];
  for (; toText(end) >= from; end.setUTCDate(end.getUTCDate() - 7)) result.push(toText(end));
  return result;
}

// 주소의 ?year= 값으로 조회 기간을 정한다. 목록에 없는 값은 올해이고, 올해는 오늘까지다.
// 목록은 올해 앞뒤 10년이며, 그 밖에 등록한 학생이 있으면 그 해까지 늘린다.
export function yearRange(param: string | undefined, today: string, members: Member[]) {
  const current = Number(today.slice(0, 4));
  const registered = members
    .filter((m) => m.mngrSe === "S" && m.registrDate)
    .map((m) => Number(m.registrDate!.slice(0, 4)))
    .filter((y) => y > 0);
  const first = Math.min(current - 10, ...registered);
  const last = Math.max(current + 10, ...registered);
  const years = Array.from({ length: last - first + 1 }, (_, i) => last - i);
  const year = years.includes(Number(param)) ? Number(param) : current;
  return { year, years, from: `${year}-01-01`, to: year === current ? today : `${year}-12-31` };
}

// start~base에 등록한 학생이 대상이다. 출석표는 오늘(today)이 지난 일요일까지만 만든다.
export function buildNewcomers(base: string, members: Member[], classes: ClassInfo[], records: AttendMaster[], start: string, today = base) {
  const dates = sundaysBetween(start, base < today ? base : today);
  // 날짜별로 학생의 출석 여부를 모은다. 같은 날 기록이 둘 이상이면 출석을 우선한다.
  const attend = new Map<string, "Y" | "N">();
  for (const r of records) {
    for (const d of r.attendDetail) {
      const key = `${r.attendDate}|${d.memberId}`;
      if (attend.get(key) !== "Y") attend.set(key, d.attendYn === "Y" ? "Y" : "N");
    }
  }

  const rows: NewcomerRow[] = [];
  // insertDate가 없는 학생은 뒤로 보낸다.
  const ordered = [...members].sort(
    (a, b) => Number(!a.insertDate) - Number(!b.insertDate) || (a.insertDate ?? "").localeCompare(b.insertDate ?? "") || a.id - b.id,
  );
  for (const m of ordered) {
    const reg = m.registrDate;
    if (m.mngrSe !== "S" || m.useYn !== "Y" || !reg || digits(reg) < digits(start) || digits(reg) > digits(base)) continue;
    const registered = dates.filter((date) => digits(date) >= digits(reg));
    const attendDates = registered.filter((date) => attend.get(`${date}|${m.id}`) === "Y");
    rows.push({
      no: rows.length + 1,
      memberId: m.id,
      name: m.userName,
      school: m.school,
      classId: m.class,
      className: classes.find((c) => c.classId === m.class)?.className ?? "",
      registrDate: reg,
      attendDates,
      attended: attendDates.length,
      total: registered.length,
      warn: registered.length >= 2 && !attendDates.includes(registered[0]) && !attendDates.includes(registered[1]),
    });
  }
  return { dates, rows };
}
