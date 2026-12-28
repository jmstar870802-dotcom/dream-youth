// 새친구관리 화면. 조회 조건과 주차별 출석표를 보여준다.
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import SearchSelect from "@/components/member/SearchSelect";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { filterStudents, formatDateText, Option } from "@/lib/member";
import { CellState, NewcomerRow } from "@/lib/newcomer";

interface NewcomerBoardProps {
  year: number;
  years: number[]; // 최근 해가 먼저
  dates: string[]; // 최근 주가 먼저
  rows: NewcomerRow[];
  options: { school: Option[]; class: Option[] };
}

const headClass = "whitespace-nowrap bg-gray-200 px-2 py-3 text-center text-theme-sm font-medium text-gray-500 dark:bg-gray-800 dark:text-gray-400";
const cellClass = "whitespace-nowrap px-2 py-2 text-center text-theme-sm text-gray-700 dark:text-gray-300";
// 고정 열이 가려지지 않도록 배경을 준다.
const stickyClass = "sticky left-0 z-10 bg-white dark:bg-gray-900";

const CELLS: Record<CellState, { label: string; box: string }> = {
  present: { label: "출석", box: "bg-success-500 text-white" },
  absent: { label: "결석", box: "bg-error-500 text-white" },
  none: { label: "기록 없음", box: "bg-gray-200 text-gray-500 dark:bg-gray-700 dark:text-gray-400" },
  before: { label: "등록 전", box: "" },
};

export default function NewcomerBoard({ year, years, dates, rows, options }: NewcomerBoardProps) {
  const router = useRouter();
  const [search, setSearch] = useState({ school: "", classId: "", name: "" });
  const change = (patch: Partial<typeof search>) => setSearch((prev) => ({ ...prev, ...patch }));
  const shown = filterStudents(rows.map((r) => ({ ...r, userName: r.name, class: r.classId })), search);

  return (
    <div className="space-y-4">
      <div className="w-40">
        <Label htmlFor="year">기준년</Label>
        <select
          id="year"
          value={year}
          onChange={(e) => router.push(`/newcomer?year=${e.target.value}`, { scroll: false })}
          className="h-11 w-full rounded-lg border border-gray-300 bg-white px-4 text-sm text-gray-800 shadow-theme-xs focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10 focus:outline-hidden dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
        >
          {years.map((y) => (
            <option key={y} value={y}>{y}년</option>
          ))}
        </select>
      </div>
      <section className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]">
        <h3 className="mb-3 text-lg font-semibold text-gray-800 dark:text-white/90">
          새친구 ({shown.length}명) <span className="text-sm font-normal text-gray-500">{year}년에 등록한 학생</span>
        </h3>
        <div className="mb-3 grid gap-3 sm:grid-cols-3">
          <div>
            <Label htmlFor="searchSchool">학교명</Label>
            <SearchSelect id="searchSchool" value={search.school} options={options.school} onChange={(school) => change({ school })} />
          </div>
          <div>
            <Label htmlFor="searchClass">반</Label>
            <SearchSelect id="searchClass" value={search.classId} options={options.class} onChange={(classId) => change({ classId })} />
          </div>
          <div>
            <Label htmlFor="searchName">학생명</Label>
            <Input id="searchName" value={search.name} onChange={(e) => change({ name: e.target.value })} />
          </div>
        </div>
        <ul className="mb-3 flex flex-wrap gap-3 text-xs text-gray-600 dark:text-gray-400">
          {(["present", "absent", "none"] as const).map((state) => (
            <li key={state} className="flex items-center gap-1">
              <span className={`inline-block h-3 w-3 rounded-sm ${CELLS[state].box}`} />
              {CELLS[state].label}
            </li>
          ))}
        </ul>
        <div className="max-h-[65svh] overflow-auto rounded-xl border border-gray-200 dark:border-gray-800">
          <Table>
            <TableHeader className="sticky top-0 z-20">
              <TableRow>
                <TableCell isHeader className={`${headClass} ${stickyClass} !bg-gray-200 dark:!bg-gray-800`}>학생명</TableCell>
                <TableCell isHeader className={headClass}>반</TableCell>
                <TableCell isHeader className={headClass}>등록일</TableCell>
                <TableCell isHeader className={headClass}>출석</TableCell>
                {dates.map((d) => (
                  <TableCell key={d} isHeader className={headClass}>{d.slice(5).replace("-", "/")}</TableCell>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
              {shown.map((r) => (
                <TableRow key={r.memberId}>
                  <TableCell className={`${cellClass} ${stickyClass} font-medium`}>
                    {r.name}
                    {r.warn && <span className="ml-1 rounded bg-error-50 px-1 text-xs text-error-600 dark:bg-error-500/15">연속 결석</span>}
                  </TableCell>
                  <TableCell className={cellClass}>{r.className}</TableCell>
                  <TableCell className={cellClass}>{/^\d{8}$/.test(r.registrDate) ? formatDateText(r.registrDate) : r.registrDate}</TableCell>
                  <TableCell className={cellClass}>{r.attended}/{r.total}</TableCell>
                  {r.cells.map((state, i) => (
                    <TableCell key={dates[i]} className={cellClass}>
                      {state !== "before" && (
                        <span title={`${dates[i]} ${CELLS[state].label}`} className={`inline-block h-6 w-9 rounded ${CELLS[state].box}`} />
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {shown.length === 0 && (
            <p className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">조건에 맞는 새친구가 없습니다.</p>
          )}
        </div>
      </section>
    </div>
  );
}
