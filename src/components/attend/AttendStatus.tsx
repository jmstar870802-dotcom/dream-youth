// 출결현황 화면. 출석과 미출석 학생 목록을 나란히 보여준다.
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { StatusRow } from "@/lib/attend";
import AttendDatePicker from "./AttendDatePicker";

const headClass = "whitespace-nowrap bg-gray-200 px-3 py-3 text-center text-theme-sm font-medium text-gray-500 dark:bg-gray-800 dark:text-gray-400";
const cellClass = "px-3 py-3 text-center text-theme-sm text-gray-700 dark:text-gray-300";

function StatusList({ title, rows, className }: { title: string; rows: StatusRow[]; className: string }) {
  return (
    <section className={`rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03] ${className}`}>
      <h3 className="mb-3 text-lg font-semibold text-gray-800 dark:text-white/90">
        {title} <span className="text-brand-500">{rows.length}명</span>
      </h3>
      <div className="max-h-[65svh] overflow-auto rounded-xl border border-gray-200 dark:border-gray-800">
        <Table>
          <TableHeader className="sticky top-0">
            <TableRow>
              {["번호", "반", "학생명", "선생님", "비고"].map((label) => (
                <TableCell key={label} isHeader className={headClass}>{label}</TableCell>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
            {rows.map((r, i) => (
              <TableRow key={r.memberId}>
                <TableCell className={cellClass}>{i + 1}</TableCell>
                <TableCell className={cellClass}>{r.className}</TableCell>
                <TableCell className={`${cellClass} whitespace-nowrap font-medium`}>{r.name}</TableCell>
                <TableCell className={cellClass}>{r.teachers}</TableCell>
                <TableCell className={cellClass}>
                  {r.isEntered ? r.bigo : <span className="whitespace-nowrap text-gray-400">미입력</span>}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {rows.length === 0 && (
          <p className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">{title} 학생이 없습니다.</p>
        )}
      </div>
    </section>
  );
}

export default function AttendStatus({ date, present, absent }: { date: string; present: StatusRow[]; absent: StatusRow[] }) {
  const router = useRouter();
  // 좁은 화면에서는 버튼으로 고른 목록 하나만 보여준다.
  const [tab, setTab] = useState<"출석" | "미출석">("출석");
  const lists = [
    { title: "출석" as const, rows: present },
    { title: "미출석" as const, rows: absent },
  ];

  const tabs = (
    <div className="flex gap-1">
      {lists.map(({ title }) => (
        <button
          key={title}
          type="button"
          aria-pressed={tab === title}
          onClick={() => setTab(title)}
          className={`h-11 whitespace-nowrap rounded-lg px-3 text-sm font-medium transition ${
            tab === title ? "bg-brand-500 text-white" : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
          }`}
        >
          {title}
        </button>
      ))}
    </div>
  );

  return (
    <div className="space-y-4">
      <AttendDatePicker date={date} left={tabs} onSelect={(next) => router.push(`/attend-status?date=${next}`, { scroll: false })} />
      <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
        {lists.map(({ title, rows }) => (
          <StatusList key={title} title={title} rows={rows} className={tab === title ? "" : "max-lg:hidden"} />
        ))}
      </div>
    </div>
  );
}
