// 선생님 담당 반 판단 테스트
import { describe, expect, it } from "vitest";
import { saveNotice, teacherClassId } from "@/lib/attend";

const members = [
  { id: 1, class: "A" },
  { id: 2, class: null },
];

describe("teacherClassId", () => {
  it("선생님은 담당 반을 돌려준다", () => {
    expect(teacherClassId({ id: 1, mngrSe: "T" }, members)).toBe("A");
    expect(teacherClassId({ id: "1" as never, mngrSe: "T" }, members)).toBe("A");
  });
  it("담당 반이 없거나 회원이 없는 선생님은 빈 문자열이다", () => {
    expect(teacherClassId({ id: 2, mngrSe: "T" }, members)).toBe("");
    expect(teacherClassId({ id: 9, mngrSe: "T" }, members)).toBe("");
  });
  it("선생님이 아니면 제한하지 않는다", () => {
    expect(teacherClassId({ id: 1, mngrSe: "A" }, members)).toBeNull();
    expect(teacherClassId(undefined, members)).toBeNull();
  });
});

describe("saveNotice", () => {
  const entries = [{ attendYn: "Y" }, { attendYn: "Y" }, { attendYn: "N" }];

  it("성공하면 인원을 알려 준다", () => {
    expect(saveNotice({ status: true, error: "" }, entries)).toEqual({ type: "success", text: "저장했습니다. 출석 2명, 결석 1명" });
  });
  it("저장은 됐지만 안내가 있으면 경고로 보여 준다", () => {
    expect(saveNotice({ status: true, error: "포인트는 넣지 않았습니다." }, entries)).toEqual({ type: "warning", text: "포인트는 넣지 않았습니다." });
  });
  it("실패하면 오류 문구를 보여 준다", () => {
    expect(saveNotice({ status: false, error: "처리에 실패했습니다" }, entries)).toEqual({ type: "error", text: "처리에 실패했습니다" });
  });
});
