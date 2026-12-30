// 행사일정 입력 검사와 달력 표시 변환 테스트
import { describe, expect, it } from "vitest";
import { addDays, birthdayEvents, listBirthdays, toCalendarEvent, validateEvent, twoWeekSchedule, weekStart } from "@/lib/event";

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

describe("생일", () => {
  const member = (id: number, birthday: string, useYn = "Y") => ({ id, userName: `학생${id}`, birthday, useYn });

  it("2001년 이후 출생한 사용 중인 회원의 월·일만 남긴다", () => {
    const list = [member(1, "2010-03-05"), member(2, "20110704"), member(3, "2000-12-31"), member(4, ""), member(5, "2010-02-30"), member(6, "2010-01-01", "N")];
    expect(listBirthdays(list)).toEqual([
      { id: 1, name: "학생1", monthDay: "03-05" },
      { id: 2, name: "학생2", monthDay: "07-04" },
    ]);
  });

  it("보이는 해마다 만들고, 2월 29일은 평년에 28일로 보인다", () => {
    const events = birthdayEvents([{ id: 1, name: "가", monthDay: "02-29" }], [2027, 2028]);
    expect(events.map((e) => [e.id, e.start, e.title])).toEqual([
      ["birthday-1-2027", "2027-02-28", "🎂 가"],
      ["birthday-1-2028", "2028-02-29", "🎂 가"],
    ]);
  });
});

describe("2주 일정", () => {
  const event = (id: number, startDate: string, endDate = startDate) => ({ id, title: `일정${id}`, startDate, endDate, color: "primary" });

  it("기간은 일요일부터다", () => {
    expect(weekStart("2026-12-30")).toBe("2026-12-27");
    expect(weekStart("2026-12-27")).toBe("2026-12-27");
    expect(weekStart("2027-01-02")).toBe("2026-12-27");
  });

  it("14일에 걸친 일정을 기간이 같은 것끼리 날짜순으로 묶는다", () => {
    const events = [event(1, "2027-01-09"), event(2, "2027-01-03"), event(3, "2026-12-25", "2026-12-27"), event(4, "2027-01-03"), event(5, "2027-01-10"), event(6, "2026-12-26")];
    expect(twoWeekSchedule("2026-12-27", events, []).events.map((g) => [g.date, g.label, g.items.map((e) => e.id)])).toEqual([
      ["2026-12-25", "12/25~12/27", [3]],
      ["2027-01-03", "1/3", [2, 4]],
      ["2027-01-09", "1/9", [1]],
    ]);
  });

  it("해를 넘긴 생일도 날짜별로 묶어 가나다순으로 담는다", () => {
    const birthdays = [{ id: 1, name: "나", monthDay: "01-01" }, { id: 2, name: "다", monthDay: "12-27" }, { id: 3, name: "가", monthDay: "01-01" }, { id: 4, name: "라", monthDay: "01-10" }, { id: 5, name: "마", monthDay: "12-26" }];
    expect(twoWeekSchedule("2026-12-27", [], birthdays).birthdays).toEqual([
      { date: "2026-12-27", label: "12/27", items: ["다"] },
      { date: "2027-01-01", label: "1/1", items: ["가", "나"] },
    ]);
  });

  it("2월 29일 생일은 평년에 28일로 보인다", () => {
    expect(twoWeekSchedule("2027-02-28", [], [{ id: 1, name: "가", monthDay: "02-29" }]).birthdays.map((g) => g.label)).toEqual(["2/28"]);
  });
});
