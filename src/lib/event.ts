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

// "2026-12" 에서 n달 뒤
export function addMonths(month: string, n: number) {
  const d = new Date(`${month}-01T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + n);
  return d.toISOString().slice(0, 7);
}

// "2027-01-03" → "1/3"
const shortDate = (date: string) => `${Number(date.slice(5, 7))}/${Number(date.slice(8))}`;

function groupBy<T>(entries: { date: string; label: string; item: T }[]) {
  const groups: { date: string; label: string; items: T[] }[] = [];
  for (const { date, label, item } of [...entries].sort((a, b) => a.date.localeCompare(b.date) || a.label.localeCompare(b.label))) {
    const last = groups.at(-1);
    if (last?.label === label) last.items.push(item);
    else groups.push({ date, label, items: [item] });
  }
  return groups;
}

// 그 달의 행사일정(기간별)과 생일 이름(날짜별, 가나다순)
export function monthSchedule(month: string, events: EventItem[], birthdays: Birthday[]) {
  return {
    events: groupBy(
      events
        .filter((e) => e.startDate.slice(0, 7) <= month && e.endDate.slice(0, 7) >= month)
        .map((e) => ({
          date: e.startDate,
          label: e.startDate === e.endDate ? shortDate(e.startDate) : `${shortDate(e.startDate)}~${shortDate(e.endDate)}`,
          item: e,
        })),
    ),
    birthdays: groupBy(
      birthdayEvents(birthdays, [Number(month.slice(0, 4))])
        .filter((b) => b.start.startsWith(month))
        .map((b) => ({ date: b.start, label: shortDate(b.start), item: b.title.replace("🎂 ", "") }))
        .sort((a, b) => a.item.localeCompare(b.item, "ko")),
    ),
  };
}
