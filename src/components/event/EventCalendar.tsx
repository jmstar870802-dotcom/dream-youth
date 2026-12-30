// 행사일정 달력(월·주·일, 생일포함 선택)과 일정 입력 팝업
"use client";
import { useState, useTransition } from "react";
import type { EventContentArg } from "@fullcalendar/core";
import koLocale from "@fullcalendar/core/locales/ko";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import FullCalendar from "@fullcalendar/react";
import timeGridPlugin from "@fullcalendar/timegrid";
import { deleteEventAction, saveEventAction } from "@/action/event.action";
import Checkbox from "@/components/form/input/Checkbox";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { addDays, Birthday, birthdayEvents, EVENT_COLORS, EventInput, EventItem, toCalendarEvent } from "@/lib/event";

type Form = EventInput & { id?: number };

const inputClass = "h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3 text-sm text-gray-800 dark:border-gray-700 dark:text-white/90 dark:scheme-dark";
const labelClass = "mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400";
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date());

const renderEvent = ({ event }: EventContentArg) => (
  <div className={`event-fc-color fc-event-main flex w-full overflow-hidden rounded-sm !py-1 !pl-1 fc-bg-${event.extendedProps.color}`}>
    <div className="fc-daygrid-event-dot" />
    <div className="fc-event-title">{event.title}</div>
  </div>
);

export default function EventCalendar({ events, birthdays, canEdit }: { events: EventItem[]; birthdays: Birthday[]; canEdit: boolean }) {
  const [year, setYear] = useState(() => Number(today().slice(0, 4))); // 보이는 달력의 첫 해
  const [showBirthdays, setShowBirthdays] = useState(false);
  const [form, setForm] = useState<Form | null>(null);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const open = (next: Form) => {
    setError("");
    setForm(next);
  };
  const openNew = (startDate = today(), endDate = startDate) => open({ title: "", startDate, endDate, color: "primary" });
  const change = (patch: Partial<Form>) => setForm((prev) => prev && { ...prev, ...patch });

  const run = (action: () => ReturnType<typeof saveEventAction>) =>
    startTransition(async () => {
      setError("");
      const result = await action().catch(() => ({ status: false, error: "처리에 실패했습니다. 연결 상태를 확인하고 다시 시도해 주세요." }));
      if (result.status) setForm(null);
      else setError(result.error);
    });

  return (
    <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
      <div className="flex justify-end px-6 pt-4">
        <Checkbox label="생일포함" checked={showBirthdays} onChange={setShowBirthdays} />
      </div>
      <div className="custom-calendar">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          locale={koLocale}
          initialView="dayGridMonth"
          headerToolbar={{ left: canEdit ? "prev,next addEventButton" : "prev,next", center: "title", right: "dayGridMonth,timeGridWeek,timeGridDay" }}
          customButtons={{ addEventButton: { text: "일정 추가 +", click: () => openNew() } }}
          // 한 화면은 길어야 두 해에 걸친다.
          events={[...events.map(toCalendarEvent), ...(showBirthdays ? birthdayEvents(birthdays, [year, year + 1]) : [])]}
          datesSet={({ start }) => setYear(start.getFullYear())}
          eventContent={renderEvent}
          selectable={canEdit}
          select={({ startStr, endStr, allDay }) => {
            const start = startStr.slice(0, 10);
            // 날짜 칸을 끌어 고르면 end는 다음 날이다. 주·일 보기의 시간 칸은 시작일 하루로 본다.
            openNew(start, allDay ? addDays(endStr, -1) : start);
          }}
          eventClick={({ event }) => {
            const found = events.find((e) => String(e.id) === event.id);
            if (found) open(found);
          }}
        />
      </div>

      <Modal isOpen={form !== null} onClose={() => setForm(null)} className="m-4 max-h-[90svh] max-w-[500px] overflow-y-auto p-6">
        {form && (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              run(() => saveEventAction(form));
            }}
          >
            <h5 className="text-lg font-semibold text-gray-800 dark:text-white/90">{!canEdit ? "일정 보기" : form.id ? "일정 수정" : "일정 추가"}</h5>
            <fieldset disabled={!canEdit} className="space-y-4">
              <div>
                <label htmlFor="eventTitle" className={labelClass}>제목</label>
                <input id="eventTitle" className={inputClass} maxLength={100} value={form.title} onChange={(e) => change({ title: e.target.value })} />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="eventStart" className={labelClass}>시작일</label>
                  <input id="eventStart" type="date" className={inputClass} value={form.startDate} onChange={(e) => change({ startDate: e.target.value, endDate: form.endDate < e.target.value ? e.target.value : form.endDate })} />
                </div>
                <div>
                  <label htmlFor="eventEnd" className={labelClass}>종료일</label>
                  <input id="eventEnd" type="date" className={inputClass} min={form.startDate} value={form.endDate} onChange={(e) => change({ endDate: e.target.value })} />
                </div>
              </div>
              <div>
                <span className={labelClass}>색상</span>
                <div className="flex flex-wrap gap-4">
                  {EVENT_COLORS.map(({ value, label }) => (
                    <label key={value} className="flex items-center gap-1.5 text-sm text-gray-700 dark:text-gray-400">
                      <input type="radio" name="eventColor" checked={form.color === value} onChange={() => change({ color: value })} />
                      {label}
                    </label>
                  ))}
                </div>
              </div>
            </fieldset>
            {error && <p role="alert" className="text-sm font-medium text-error-500">{error}</p>}
            <div className="flex items-center justify-end gap-2">
              {canEdit && form.id && (
                <Button size="sm" buttonType="button" variant="outline" className="mr-auto !text-error-500" disabled={isPending} onClick={() => window.confirm("이 일정을 삭제할까요?") && run(() => deleteEventAction(form.id!))}>
                  삭제
                </Button>
              )}
              <Button size="sm" buttonType="button" variant="outline" onClick={() => setForm(null)}>닫기</Button>
              {canEdit && <Button size="sm" buttonType="submit" disabled={isPending}>{isPending ? "처리 중" : "저장"}</Button>}
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
