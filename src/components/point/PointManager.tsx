// 포인트관리 화면. 조회조건, 목록, 등록·수정·삭제를 관리한다.
"use client";
import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deletePointAction } from "@/action/point.action";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { Option } from "@/lib/member";
import { PointKind, PointRow } from "@/lib/point";
import PointFormModal from "./PointFormModal";

interface PointManagerProps {
  filter: { from: string; to: string; classId: string; name: string };
  today: string;
  rows: PointRow[];
  classes: Option[];
  students: Option[];
  kinds: PointKind[];
  isClassFixed: boolean; // 선생님은 담당 반만 보여 반 조건을 숨긴다
}

const boxClass = "rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03] max-md:p-2.5";
const headClass = "bg-gray-200 px-3 py-3 text-center text-theme-sm font-medium text-gray-500 dark:bg-gray-800 dark:text-gray-400";
const cellClass = "whitespace-nowrap px-3 py-3 text-center text-theme-sm text-gray-700 dark:text-gray-300";
const selectClass = "h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 text-sm text-gray-800 shadow-theme-xs focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90";
const actionClass = "rounded-lg px-3 py-1 text-theme-sm font-medium text-white transition";
const signed = (point: number) => (point > 0 ? `+${point}` : String(point));
const pointColor = (point: number) => (point < 0 ? "text-error-500" : "text-brand-500");

export default function PointManager({ filter, today, rows, classes, students, kinds, isClassFixed }: PointManagerProps) {
  const router = useRouter();
  const [form, setForm] = useState(filter);
  const [editing, setEditing] = useState<PointRow | "new" | null>(null);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const total = rows.reduce((sum, r) => sum + r.point, 0);
  const change = (patch: Partial<typeof filter>) => setForm((prev) => ({ ...prev, ...patch }));

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/point?${new URLSearchParams(form)}`, { scroll: false });
    router.refresh(); // 조건이 같아도 다시 조회한다.
  };

  const remove = (row: PointRow) => {
    if (!window.confirm(`${row.name} 학생의 ${row.pointDate} ${row.kind} 포인트를 삭제할까요?`)) return;
    startTransition(async () => {
      const result = await deletePointAction(row.id);
      setError(result.error);
    });
  };

  const actions = (row: PointRow) => (
    <div className="flex justify-center gap-1">
      <button type="button" className={`${actionClass} bg-brand-500 hover:bg-brand-600`} onClick={() => setEditing(row)}>수정</button>
      <button type="button" className={`${actionClass} bg-error-500 hover:bg-error-600`} onClick={() => remove(row)} disabled={isPending}>삭제</button>
    </div>
  );

  return (
    <div className="space-y-4">
      <form onSubmit={search} className={`${boxClass} grid grid-cols-2 items-end gap-3 lg:grid-cols-[repeat(4,1fr)_auto]`}>
        <div>
          <Label htmlFor="from">시작일자</Label>
          <Input id="from" type="date" max="9999-12-31" value={form.from} onChange={(e) => change({ from: e.target.value })} />
        </div>
        <div>
          <Label htmlFor="to">종료일자</Label>
          <Input id="to" type="date" max="9999-12-31" value={form.to} onChange={(e) => change({ to: e.target.value })} />
        </div>
        {!isClassFixed && (
          <div>
            <Label htmlFor="classId">반</Label>
            <select id="classId" className={selectClass} value={form.classId} onChange={(e) => change({ classId: e.target.value })}>
              <option value="">전체</option>
              {classes.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>
        )}
        <div className={isClassFixed ? "col-span-2" : ""}>
          <Label htmlFor="name">성명</Label>
          <Input id="name" value={form.name} onChange={(e) => change({ name: e.target.value })} />
        </div>
        <div className="col-span-2 flex justify-end lg:col-span-1">
          <Button size="sm" buttonType="submit">조회</Button>
        </div>
      </form>

      <section className={boxClass}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            총 <b className="text-gray-900 dark:text-white">{rows.length}</b>건 · 합계{" "}
            <b className="text-gray-900 dark:text-white">{total}</b>점
          </p>
          <Button size="sm" buttonType="button" onClick={() => setEditing("new")} disabled={students.length === 0}>포인트 등록</Button>
        </div>
        {error && <p className="mb-3 text-sm text-error-500">{error}</p>}

        <div className="hidden max-h-[60svh] overflow-auto rounded-xl border border-gray-200 md:block dark:border-gray-800">
          <Table>
            <TableHeader className="sticky top-0">
              <TableRow>
                {["일자", "성명", "반", "학년", "학교", "구분", "포인트", "관리"].map((title) => (
                  <TableCell key={title} isHeader className={headClass}>{title}</TableCell>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
              {rows.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className={cellClass}>{r.pointDate}</TableCell>
                  <TableCell className={`${cellClass} font-bold`}>{r.name}</TableCell>
                  <TableCell className={cellClass}>{r.className}</TableCell>
                  <TableCell className={cellClass}>{r.grade}</TableCell>
                  <TableCell className={cellClass}>{r.school}</TableCell>
                  <TableCell className={cellClass}>{r.kind}</TableCell>
                  <TableCell className={cellClass}><b className={pointColor(r.point)}>{signed(r.point)}</b></TableCell>
                  <TableCell className={cellClass}>{actions(r)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* 좁은 화면에서는 건마다 카드로 보여 준다. */}
        <ul className="space-y-2 md:hidden">
          {rows.map((r) => (
            <li key={r.id} className="rounded-xl border border-l-4 border-gray-300 border-l-brand-500 bg-white p-3 text-sm shadow-sm dark:border-gray-700 dark:border-l-brand-400 dark:bg-gray-900">
              <div className="flex items-center justify-between gap-2">
                <b className="text-gray-900 dark:text-white">{r.name}</b>
                <b className={`text-lg ${pointColor(r.point)}`}>{signed(r.point)}</b>
              </div>
              <p className="text-gray-500 dark:text-gray-400">{[r.className, r.grade, r.school].filter(Boolean).join(" · ")}</p>
              <div className="mt-2 flex items-center justify-between gap-2 text-gray-700 dark:text-gray-300">
                <span>{r.pointDate} · {r.kind}</span>
                {actions(r)}
              </div>
            </li>
          ))}
        </ul>

        {rows.length === 0 && <p className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">조회된 포인트가 없습니다.</p>}
      </section>

      {editing && (
        <PointFormModal
          students={students}
          kinds={kinds}
          today={today}
          row={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
