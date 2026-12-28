// 새친구 출석표 계산 테스트
import { describe, expect, it } from "vitest";
import { buildNewcomers, monthsBefore, sundaysBetween, yearRange } from "@/lib/newcomer";
import type { AttendMaster, ClassInfo } from "@/types/types";
import type { Member } from "@/lib/member";

const member = (id: number, registrDate: string | null, extra: Partial<Member> = {}): Member => ({
  id, userId: "", userName: `학생${id}`, birthday: "", phone: null, mngrSe: "S", gender: null, school: null,
  grade: null, class: "A", parentsPhone: null, address: null, leader: null, teacher: null, registrDate,
  useYn: "Y", insertId: null, insertDate: null, updateId: null, updateDate: null, ...extra,
});
const classes = [{ classId: "A", className: "1반" }] as ClassInfo[];
const record = (attendDate: string, ...details: [number, "Y" | "N"][]) =>
  ({ id: 1, classId: "A", attendDate, attendDetail: details.map(([memberId, attendYn]) => ({ memberId, attendYn, classId: "A" })) }) as unknown as AttendMaster;

describe("monthsBefore", () => {
  it("달 단위로 거슬러 가고 없는 날은 말일로 맞춘다", () => {
    expect(monthsBefore("2026-12-21", 6)).toBe("2026-06-21");
    expect(monthsBefore("2026-03-31", 6)).toBe("2025-09-30");
    expect(monthsBefore("2026-08-31", 6)).toBe("2026-02-28");
  });
});

describe("sundaysBetween", () => {
  it("일요일만 최근 순으로 돌려주고 끝 날짜도 포함한다", () => {
    expect(sundaysBetween("2026-12-01", "2026-12-21")).toEqual(["2026-12-20", "2026-12-13", "2026-12-06"]);
    expect(sundaysBetween("2026-12-14", "2026-12-20")[0]).toBe("2026-12-20");
  });
});

describe("yearRange", () => {
  const members = [member(1, "20240310"), member(2, "2026-05-01"), member(3, null), member(4, "2020-01-01", { mngrSe: "T" })];

  it("기본은 올해이며 오늘까지이고, 연도 목록은 가장 이른 학생 등록 연도부터다", () => {
    expect(yearRange(undefined, "2026-12-28", members)).toEqual({ year: 2026, years: [2026, 2025, 2024], from: "2026-01-01", to: "2026-12-28" });
  });

  it("지난 해는 12월 31일까지다", () => {
    expect(yearRange("2024", "2026-12-28", members)).toMatchObject({ year: 2024, from: "2024-01-01", to: "2024-12-31" });
  });

  it("목록에 없는 값은 올해로 본다", () => {
    for (const value of ["abc", "2027", "2023", ""]) expect(yearRange(value, "2026-12-28", members).year).toBe(2026);
  });
});

describe("기준년 조회", () => {
  it("그해에 등록한 학생만 대상이고 그해의 일요일을 보여 준다", () => {
    const list = [member(1, "2026-01-01"), member(2, "2025-12-31"), member(3, "20261228")];
    const { dates, rows } = buildNewcomers("2026-12-28", list, classes, [], "2026-01-01");
    expect(rows.map((r) => r.memberId).sort()).toEqual([1, 3]);
    expect(dates).toHaveLength(52);
    expect([dates[0], dates.at(-1)]).toEqual(["2026-12-27", "2026-01-04"]);
  });

  it("첫 일요일 전이면 일요일 없이 학생만 보여 준다", () => {
    const { dates, rows } = buildNewcomers("2027-01-02", [member(1, "2027-01-01")], classes, [], "2027-01-01");
    expect(dates).toEqual([]);
    expect(rows[0]).toMatchObject({ total: 0, warn: false });
  });
});

describe("buildNewcomers", () => {
  const base = "2026-12-21";
  const records = [record("2026-12-20", [1, "Y"], [2, "N"]), record("2026-12-13", [1, "N"])];

  it("6개월 안에 등록한 사용 중인 학생만 대상이다", () => {
    const { rows } = buildNewcomers(
      base,
      [member(1, "2026-11-30"), member(2, "2026-06-20"), member(3, "2027-01-01"), member(4, null),
        member(5, "2026-12-01", { useYn: "N" }), member(6, "2026-12-01", { mngrSe: "T" }), member(7, "2026-06-21")],
      classes,
      records,
    );
    expect(rows.map((r) => r.memberId).sort()).toEqual([1, 7]);
  });

  it("등록 전 칸은 before, 기록이 없으면 none, 출석 횟수와 등록 후 일요일 수를 센다", () => {
    const { dates, rows } = buildNewcomers(base, [member(1, "2026-12-10")], classes, records);
    expect(dates[0]).toBe("2026-12-20");
    expect(dates).toHaveLength(27);
    expect(rows[0].cells.slice(0, 3)).toEqual(["present", "absent", "before"]);
    expect(rows[0]).toMatchObject({ attended: 1, total: 2, className: "1반" });
  });

  it("등록일에 -가 없어도 같은 결과로 비교한다", () => {
    const { rows } = buildNewcomers(base, [member(1, "20261210"), member(2, "20260620"), member(3, "20270101")], classes, records);
    expect(rows.map((r) => r.memberId)).toEqual([1]);
    expect(rows[0].cells.slice(0, 3)).toEqual(["present", "absent", "before"]);
  });

  it("기록이 전혀 없어도 행이 나오고 등록 후 칸은 모두 none이다", () => {
    const { rows } = buildNewcomers(base, [member(9, "2026-12-01")], classes, []);
    expect(rows[0].cells.slice(0, 3)).toEqual(["none", "none", "none"]);
    expect(rows[0].attended).toBe(0);
  });

  it("최근 두 주를 모두 출석하지 않으면 경고하고, 등록한 주가 하나면 경고하지 않는다", () => {
    const { rows } = buildNewcomers(base, [member(2, "2026-12-01"), member(1, "2026-12-01"), member(3, "2026-12-18")], classes, records);
    const warn = Object.fromEntries(rows.map((r) => [r.memberId, r.warn]));
    expect(warn).toEqual({ 1: false, 2: true, 3: false });
  });
});
