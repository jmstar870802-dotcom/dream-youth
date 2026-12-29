// 행사일정의 값 정의, 입력 검사, 달력 표시 변환
export const EVENT_COLORS = [
  { value: "primary", label: "파랑" },
  { value: "success", label: "초록" },
  { value: "warning", label: "주황" },
  { value: "danger", label: "빨강" },
] as const;

export interface EventInput {
  title: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // 종료일 당일까지
  color: string;
}

export type EventItem = EventInput & { id: number };

const isDate = (value: string) => {
  const d = new Date(`${value}T00:00:00Z`);
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(d.getTime()) && d.toISOString().startsWith(value);
};

export function addDays(date: string, days: number) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function validateEvent({ title, startDate, endDate, color }: EventInput) {
  if (!title) return "제목을 입력하세요.";
  if (title.length > 100) return "제목은 100자까지 입력할 수 있습니다.";
  if (!isDate(startDate) || !isDate(endDate)) return "시작일과 종료일을 확인하세요.";
  if (endDate < startDate) return "종료일이 시작일보다 빠릅니다.";
  if (!EVENT_COLORS.some((c) => c.value === color)) return "색상을 선택하세요.";
  return "";
}

// FullCalendar의 end는 그날을 포함하지 않아 하루를 더한다.
export const toCalendarEvent = ({ id, title, startDate, endDate, color }: EventItem) => ({
  id: String(id),
  title,
  start: startDate,
  end: addDays(endDate, 1),
  allDay: true,
  extendedProps: { color },
});

export interface Birthday {
  id: number;
  name: string;
  monthDay: string; // MM-DD. 암호가 생년월일이라 태어난 해는 화면으로 보내지 않는다.
}

// 생년월일이 있고 2001년 이후에 태어난, 사용 중인 회원만 고른다.
export function listBirthdays(members: { id: number; userName: string; birthday: string | null; useYn: string }[]): Birthday[] {
  return members.flatMap(({ id, userName, birthday, useYn }) => {
    const digits = birthday?.replace(/\D/g, "") ?? "";
    const date = `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6)}`;
    if (useYn !== "Y" || !isDate(date) || date < "2001") return [];
    return [{ id, name: userName, monthDay: date.slice(5) }];
  });
}

export const birthdayEvents = (birthdays: Birthday[], years: number[]) =>
  years.flatMap((year) =>
    birthdays.map(({ id, name, monthDay }) => {
      const date = `${year}-${monthDay}`;
      return {
        id: `birthday-${id}-${year}`,
        title: `🎂 ${name}`,
        start: isDate(date) ? date : `${year}-02-28`,
        allDay: true,
        extendedProps: { color: "warning" },
      };
    }),
  );

// 그 날짜가 속한 주의 일요일
export const weekStart = (date: string) => addDays(date, -new Date(`${date}T00:00:00Z`).getUTCDay());

// 일요일부터 토요일까지 날짜별 일정(여러 날 일정은 날마다)과 생일 이름(가나다순)
export function weekSchedule(start: string, events: EventItem[], birthdays: Birthday[]) {
  const year = Number(start.slice(0, 4));
  const dated = birthdayEvents(birthdays, [year, year + 1]);
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(start, i);
    return {
      date,
      events: events.filter((e) => e.startDate <= date && e.endDate >= date),
      birthdays: dated
        .filter((b) => b.start === date)
        .map((b) => b.title.replace("🎂 ", ""))
        .sort((a, b) => a.localeCompare(b, "ko")),
    };
  });
}
