// 포인트 조회 조합 테스트
import { describe, expect, it } from "vitest";
import { autoPoint, monthsBefore, pointRows, todayKst } from "@/lib/point";

const members = [
  { id: 1, userName: "홍길동", mngrSe: "S", class: "A", grade: "G1", school: "S1" },
  { id: 2, userName: "임꺽정", mngrSe: "S", class: "B", grade: null, school: null },
];
const names = { classes: { A: "1반", B: "2반" }, grades: { G1: "중1" }, schools: { S1: "OO중" }, kinds: { A1: "출석" } };
const points = [
  { id: 10, userId: 1, pointDate: "2026-12-20", pointSe: "A1", point: 10 },
  { id: 11, userId: 2, pointDate: "2026-12-13", pointSe: "ZZ", point: -5 },
  { id: 12, userId: 9, pointDate: "2026-12-13", pointSe: "A1", point: 1 },
];
const none = { classId: "", name: "", fixedClassId: null };

describe("point", () => {
  it("오늘은 한국 시간이고 3개월 전은 말일을 넘기지 않는다", () => {
    expect(todayKst(new Date("2026-12-19T16:00:00Z"))).toBe("2026-12-20");
    expect(monthsBefore("2026-12-20", 3)).toBe("2026-09-20");
    expect(monthsBefore("2026-05-31", 3)).toBe("2026-02-28");
    expect(monthsBefore("2027-02-15", 3)).toBe("2026-11-15");
  });

  it("학생 정보와 합치고 학생이 없는 기록은 뺀다", () => {
    const rows = pointRows(points, members, names, none);
    expect(rows.map((r) => r.id)).toEqual([10, 11]);
    expect(rows[0]).toMatchObject({ name: "홍길동", className: "1반", grade: "중1", school: "OO중", kind: "출석", point: 10 });
    expect(rows[1]).toMatchObject({ grade: "", school: "", kind: "ZZ" });
  });

  it("반, 성명, 담당 반으로 거른다", () => {
    const ids = (filter: Partial<{ classId: string; name: string; fixedClassId: string | null }>) =>
      pointRows(points, members, names, { ...none, ...filter }).map((r) => r.id);
    expect(ids({ classId: "B" })).toEqual([11]);
    expect(ids({ name: " 길 동" })).toEqual([10]);
    expect(ids({ fixedClassId: "B", classId: "A" })).toEqual([]);
    expect(ids({ fixedClassId: "" })).toEqual([]);
  });

  it("구분을 고르면 코드연결1의 점수를 넣는다", () => {
    expect(autoPoint("", "", "10")).toBe("10");
    expect(autoPoint("3", "", " +5 ")).toBe("5");
    expect(autoPoint("10", "10", "-20")).toBe("-20");
  });

  it("점수가 없는 구분은 자동으로 넣은 값만 지우고 직접 쓴 값은 둔다", () => {
    expect(autoPoint("10", "10", undefined)).toBe("");
    expect(autoPoint("7", "10", "abc")).toBe("7");
    expect(autoPoint("7", undefined, "0")).toBe("7");
  });
});
