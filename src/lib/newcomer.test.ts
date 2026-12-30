// 새친구 출석표 계산 테스트
import { describe, expect, it } from "vitest";
import { buildNewcomers, monthsBefore, sundaysBetween } from "@/lib/newcomer";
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

  it("출석한 날짜만 최근 순으로 담고, 출석 횟수와 등록 후 일요일 수를 센다", () => {
    const { dates, rows } = buildNewcomers(base, [member(1, "2026-12-10")], classes, records);
    expect(dates[0]).toBe("2026-12-20");
    expect(dates).toHaveLength(27);
    expect(rows[0].attendDates).toEqual(["2026-12-20"]);
    expect(rows[0]).toMatchObject({ attended: 1, total: 2, className: "1반" });
  });

  it("등록일에 -가 없어도 같은 결과로 비교한다", () => {
    const { rows } = buildNewcomers(base, [member(1, "20261210"), member(2, "20260620"), member(3, "20270101")], classes, records);
    expect(rows.map((r) => r.memberId)).toEqual([1]);
    expect(rows[0].attendDates).toEqual(["2026-12-20"]);
  });

  it("기록이 전혀 없어도 행이 나온다", () => {
    const { rows } = buildNewcomers(base, [member(9, "2026-12-01")], classes, []);
    expect(rows[0].attendDates).toEqual([]);
    expect(rows[0].attended).toBe(0);
  });

  it("최근 두 주를 모두 출석하지 않으면 경고하고, 등록한 주가 하나면 경고하지 않는다", () => {
    const { rows } = buildNewcomers(base, [member(2, "2026-12-01"), member(1, "2026-12-01"), member(3, "2026-12-18")], classes, records);
    const warn = Object.fromEntries(rows.map((r) => [r.memberId, r.warn]));
    expect(warn).toEqual({ 1: false, 2: true, 3: false });
  });

  it("insertDate가 빠른 순으로 일련번호를 매기고 없는 학생은 뒤에 둔다", () => {
    const at = (id: number, insertDate: string | null) => member(id, "2026-12-01", { insertDate });
    const { rows } = buildNewcomers(
      base,
      [at(1, "2026-12-03T00:00:00.000Z"), at(2, null), at(3, "2026-12-02T00:00:00.000Z")],
      classes,
      [],
    );
    expect(rows.map((r) => [r.no, r.memberId])).toEqual([[1, 3], [2, 1], [3, 2]]);
  });
});
