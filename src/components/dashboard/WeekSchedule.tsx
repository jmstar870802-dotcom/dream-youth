// 첫 화면의 주간 일정표. 일요일부터 토요일까지 날짜별로 행사일정(왼쪽)과 생일(오른쪽)을 보여 주고 한 주씩 넘긴다.
"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { addDays, Birthday, EventItem, weekSchedule, weekStart } from "@/lib/event";

const headClass = "bg-gray-200 px-2 py-2 text-center text-theme-sm font-medium text-gray-500 dark:bg-gray-800 dark:text-gray-400";
const cellClass = "break-words px-2 py-2 align-top text-theme-sm text-gray-800 dark:text-white/90";
const navClass = "flex size-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 dark:border-gray-800 dark:text-gray-400 dark:hover:bg-gray-900";
const DOT: Record<string, string> = { primary: "bg-brand-500", success: "bg-success-500", warning: "bg-orange-500", danger: "bg-error-500" };

// "2026-12-29" → "12/29(화)"
const label = (date: string) => `${date.slice(5).replace("-", "/")}(${"일월화수목금토"[new Date(`${date}T00:00:00Z`).getUTCDay()]})`;

export default function WeekSchedule({ today, events, birthdays }: { today: string; events: EventItem[]; birthdays: Birthday[] }) {
  const [start, setStart] = useState(() => weekStart(today));
  const days = weekSchedule(start, events, birthdays);

  return (
    <div className="h-full rounded-2xl border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-white/[0.03] sm:p-4">
      <div className="mb-3 flex items-center justify-center gap-3">
        <button type="button" aria-label="이전 주" className={navClass} onClick={() => setStart(addDays(start, -7))}>
          <ChevronLeft className="size-5" />
        </button>
        <p className="font-medium text-gray-800 dark:text-white/90">{label(start)} ~ {label(days[6].date)}</p>
        <button type="button" aria-label="다음 주" className={navClass} onClick={() => setStart(addDays(start, 7))}>
          <ChevronRight className="size-5" />
        </button>
      </div>
      <table className="w-full table-fixed">
        <thead>
          <tr>
            <th className={`${headClass} w-[5.5rem]`}>날짜</th>
            <th className={headClass}>행사일정</th>
            <th className={headClass}>생일</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
          {days.map((day) => (
            <tr key={day.date} className={day.date === today ? "bg-brand-50 dark:bg-brand-500/15" : ""}>
              <td className={`${cellClass} whitespace-nowrap text-center font-medium`}>{label(day.date)}</td>
              <td className={cellClass}>
                <ul className="space-y-1">
                  {day.events.map((e) => (
                    <li key={e.id} className="flex gap-2">
                      <span className={`mt-1.5 size-2 shrink-0 rounded-full ${DOT[e.color]}`} />
                      <span className="min-w-0">{e.title}</span>
                    </li>
                  ))}
                </ul>
              </td>
              <td className={cellClass}>
                <ul className="space-y-1">
                  {day.birthdays.map((name, i) => (
                    <li key={i}>🎂 {name}</li>
                  ))}
                </ul>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
