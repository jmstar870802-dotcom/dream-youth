// 행사일정 입력 검사와 달력 표시 변환 테스트
import { describe, expect, it } from "vitest";
import { addDays, toCalendarEvent, validateEvent } from "@/lib/event";

const input = { title: "수련회", startDate: "2027-01-10", endDate: "2027-01-12", color: "primary" };

describe("validateEvent", () => {
  it("올바른 값은 통과한다", () => {
    expect(validateEvent(input)).toBe("");
  });

  it.each([
    [{ title: "" }, "제목을 입력하세요."],
    [{ title: "가".repeat(101) }, "제목은 100자까지 입력할 수 있습니다."],
    [{ startDate: "" }, "시작일과 종료일을 확인하세요."],
    [{ endDate: "2027-02-30" }, "시작일과 종료일을 확인하세요."],
    [{ endDate: "2027-01-09" }, "종료일이 시작일보다 빠릅니다."],
    [{ color: "pink" }, "색상을 선택하세요."],
  ])("%o 는 거절한다", (patch, message) => {
    expect(validateEvent({ ...input, ...patch })).toBe(message);
  });
});

describe("toCalendarEvent", () => {
  it("종료일 당일까지 보이도록 끝 날짜를 하루 뒤로 준다", () => {
    expect(toCalendarEvent({ id: 3, ...input })).toEqual({
      id: "3", title: "수련회", start: "2027-01-10", end: "2027-01-13", allDay: true, extendedProps: { color: "primary" },
    });
  });

  it("해를 넘겨도 날짜를 계산한다", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2027-01-01", -1)).toBe("2026-12-31");
  });
});
