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
