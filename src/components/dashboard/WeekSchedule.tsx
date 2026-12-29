// 첫 화면의 주간 행사일정(왼쪽)과 생일(오른쪽). 일요일부터 토요일까지 한 주씩 넘겨 본다.
"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { addDays, Birthday, EventItem, weekSchedule, weekStart } from "@/lib/event";

const boxClass = "min-w-0 break-words rounded-2xl border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-white/[0.03] sm:p-4";
const titleClass = "text-lg font-semibold text-gray-800 dark:text-white/90";
const emptyClass = "py-6 text-center text-sm text-gray-500 dark:text-gray-400";
const navClass = "flex size-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 dark:border-gray-800 dark:text-gray-400 dark:hover:bg-gray-900";
const DOT: Record<string, string> = { primary: "bg-brand-500", success: "bg-success-500", warning: "bg-orange-500", danger: "bg-error-500" };

// "2026-12-29" → "12/29(화)"
const label = (date: string) => `${date.slice(5).replace("-", "/")}(${"일월화수목금토"[new Date(`${date}T00:00:00Z`).getUTCDay()]})`;

export default function WeekSchedule({ today, events, birthdays }: { today: string; events: EventItem[]; birthdays: Birthday[] }) {
  const [start, setStart] = useState(() => weekStart(today));
  const week = weekSchedule(start, events, birthdays);

  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex items-center justify-center gap-3">
        <button type="button" aria-label="이전 주" className={navClass} onClick={() => setStart(addDays(start, -7))}>
          <ChevronLeft className="size-5" />
        </button>
        <p className="font-medium text-gray-800 dark:text-white/90">{label(start)} ~ {label(week.end)}</p>
        <button type="button" aria-label="다음 주" className={navClass} onClick={() => setStart(addDays(start, 7))}>
          <ChevronRight className="size-5" />
        </button>
      </div>
      <div className="grid flex-1 grid-cols-2 gap-3">
        <section className={boxClass}>
          <h3 className={titleClass}>행사일정</h3>
          {week.events.length === 0 ? (
            <p className={emptyClass}>행사일정이 없습니다.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {week.events.map((e) => (
                <li key={e.id} className="flex gap-3 text-gray-800 dark:text-white/90">
                  <span className={`mt-2 size-2 shrink-0 rounded-full ${DOT[e.color]}`} />
                  <div>
                    <p>{e.title}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {label(e.startDate)}{e.endDate !== e.startDate && ` ~ ${label(e.endDate)}`}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className={boxClass}>
          <h3 className={titleClass}>생일</h3>
          {week.birthdays.length === 0 ? (
            <p className={emptyClass}>생일인 사람이 없습니다.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {week.birthdays.map((b, i) => (
                <li key={i} className="text-gray-800 dark:text-white/90">
                  <p>🎂 {b.name}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{label(b.date)}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
