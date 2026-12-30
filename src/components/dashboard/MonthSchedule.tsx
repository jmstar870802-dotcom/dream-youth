// 첫 화면의 월간 일정. 그 달의 행사일정(왼쪽)과 생일자(오른쪽)를 날짜별로 보여 주고 한 달씩 넘긴다.
"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ReactNode, useState } from "react";
import { addMonths, Birthday, EventItem, monthSchedule } from "@/lib/event";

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

export default function MonthSchedule({ today, events, birthdays }: { today: string; events: EventItem[]; birthdays: Birthday[] }) {
  const [month, setMonth] = useState(() => today.slice(0, 7));
  const schedule = monthSchedule(month, events, birthdays);
  const name = `${Number(month.slice(5))}월`;

  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex items-center justify-center gap-3">
        <button type="button" aria-label="이전 달" className={navClass} onClick={() => setMonth(addMonths(month, -1))}>
          <ChevronLeft className="size-5" />
        </button>
        <p className="font-medium text-gray-800 dark:text-white/90">{month.slice(0, 4)}년 {name}</p>
        <button type="button" aria-label="다음 달" className={navClass} onClick={() => setMonth(addMonths(month, 1))}>
          <ChevronRight className="size-5" />
        </button>
      </div>
      <div className="grid flex-1 grid-cols-2 gap-3">
        <Box
          title={`${name} 행사일정`}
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
        <Box title={`생일자 ${name}`} today={today} groups={schedule.birthdays.map((group) => ({ ...group, items: [group.items.join(", ")] }))} />
      </div>
    </div>
  );
}
