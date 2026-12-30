// 첫 화면의 2주 일정. 일요일부터 14일간의 행사일정(왼쪽)과 생일자(오른쪽)를 날짜별로 보여 주고 2주씩 넘긴다.
"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ReactNode, useState } from "react";
import { addDays, Birthday, EventItem, twoWeekSchedule, weekStart } from "@/lib/event";

const boxClass = "rounded-2xl border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-white/[0.03] sm:p-4";
const navClass = "flex size-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 dark:border-gray-800 dark:text-gray-400 dark:hover:bg-gray-900";
const DOT: Record<string, string> = { primary: "bg-brand-500", success: "bg-success-500", warning: "bg-orange-500", danger: "bg-error-500" };

function Box({ title, groups, today }: { title: string; groups: { date: string; label: string; items: ReactNode[] }[]; today: string }) {
  return (
    <section className={boxClass}>
      <h3 className="mb-3 text-center font-medium text-gray-800 dark:text-white/90">{title}</h3>
      <ul className="space-y-2">
        {groups.map((group) => (
          <li key={group.label} className={`flex flex-wrap gap-x-2 rounded-lg p-1 text-theme-sm text-gray-800 dark:text-white/90 ${group.date === today ? "bg-brand-50 dark:bg-brand-500/15" : ""}`}>
            <span className="min-w-9 font-medium">{group.label}</span>
            <ul className="min-w-0 flex-1 space-y-1 break-words break-keep">
              {group.items.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function TwoWeekSchedule({ today, events, birthdays }: { today: string; events: EventItem[]; birthdays: Birthday[] }) {
  const [start, setStart] = useState(() => weekStart(today));
  const schedule = twoWeekSchedule(start, events, birthdays);
  const label = (date: string) => `${Number(date.slice(5, 7))}/${Number(date.slice(8))}`;

  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex items-center justify-center gap-3">
        <button type="button" aria-label="이전 2주" className={navClass} onClick={() => setStart(addDays(start, -14))}>
          <ChevronLeft className="size-5" />
        </button>
        <p className="font-medium text-gray-800 dark:text-white/90">{label(start)} ~ {label(addDays(start, 13))}</p>
        <button type="button" aria-label="다음 2주" className={navClass} onClick={() => setStart(addDays(start, 14))}>
          <ChevronRight className="size-5" />
        </button>
      </div>
      <div className="grid flex-1 grid-cols-2 gap-3">
        <Box
          title="행사일정"
          today={today}
          groups={schedule.events.map((group) => ({
            ...group,
            items: group.items.map((e) => (
              <span key={e.id} className="flex gap-1.5">
                <span className={`mt-1.5 size-2 shrink-0 rounded-full ${DOT[e.color]}`} />
                <span className="min-w-0">{e.title}</span>
              </span>
            )),
          }))}
        />
        <Box title="생일자" today={today} groups={schedule.birthdays.map((group) => ({ ...group, items: [group.items.join(", ")] }))} />
      </div>
    </div>
  );
}
