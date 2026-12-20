// 학생 검색 조건 테스트
import { describe, expect, it } from "vitest";
import { filterStudents } from "@/lib/member";

const students = [
  { id: 1, userName: "홍길동", school: "S1", class: "A" },
  { id: 2, userName: "임꺽정", school: "S2", class: "A" },
  { id: 3, userName: "홍두깨", school: null, class: null },
];
const ids = (filter: { school?: string; classId?: string; name?: string }) =>
  filterStudents(students, { school: "", classId: "", name: "", ...filter }).map((m) => m.id);

describe("filterStudents", () => {
  it("조건이 없으면 모두 보여 준다", () => expect(ids({})).toEqual([1, 2, 3]));
  it("학교, 반, 성명으로 거른다", () => {
    expect(ids({ school: "S2" })).toEqual([2]);
    expect(ids({ classId: "A" })).toEqual([1, 2]);
    expect(ids({ name: " 홍 " })).toEqual([1, 3]);
    expect(ids({ classId: "A", name: "홍" })).toEqual([1]);
  });
});
