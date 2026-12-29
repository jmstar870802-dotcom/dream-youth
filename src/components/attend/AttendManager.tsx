// 출석관리 화면. 출석일자, 반 목록, 학생별 출석 입력을 관리한다.
"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveAttendAction } from "@/action/attend.action";
import Input from "@/components/form/input/InputField";
import SearchSelect from "@/components/member/SearchSelect";
import Switch from "@/components/form/switch/Switch";
import Button from "@/components/ui/button/Button";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { AttendEntry, AttendStudent, SaveNotice, saveNotice } from "@/lib/attend";
import AttendDatePicker from "./AttendDatePicker";

interface AttendManagerProps {
  date: string;
  classes: { classId: string; className: string; teachers: string }[];
  selected?: string;
  students: AttendStudent[];
  savedAt: string; // 저장된 출석부가 없으면 빈 문자열
  isClassFixed: boolean; // 선생님은 담당 반이 고정되어 반 선택을 숨긴다
}

const boxClass = "rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]";
const headClass = "bg-gray-200 px-3 py-3 text-center text-theme-sm font-medium text-gray-500 dark:bg-gray-800 dark:text-gray-400";
const cellClass = "px-3 py-3 text-theme-sm text-gray-700 dark:text-gray-300";
const tableBox = "max-h-[60svh] overflow-auto rounded-xl border border-gray-200 dark:border-gray-800";
// 좁은 화면에서는 표 머리글 대신 값 앞에 이름표를 붙인다. 글자 수가 달라도 콜론 위치를 맞춘다.
const MobileLabel = ({ text }: { text: string }) => (
  <span className="flex shrink-0 font-medium text-gray-500 md:hidden dark:text-gray-400">
    <span className="flex w-[3em] justify-between">
      {[...text].map((letter, i) => (
        <span key={i}>{letter}</span>
      ))}
    </span>
    &nbsp;:
  </span>
);
const noticeClass = {
  success: "border-success-500 bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-400",
  warning: "border-warning-500 bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-orange-400",
  error: "border-error-500 bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-400",
};
const normalize = (text: string) => text.replace(/\s/g, "").toLowerCase();

export default function AttendManager({ date, classes, selected, students, savedAt, isClassFixed }: AttendManagerProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [studentQuery, setStudentQuery] = useState("");
  const [draft, setDraft] = useState<{ key: string; rows: AttendStudent[] } | null>(null);
  const [notice, setNotice] = useState<SaveNotice | null>(null);
  const [isPending, startTransition] = useTransition();

  // 날짜, 반, 저장 시각이 바뀌면 이전에 입력하던 값은 버린다.
  const key = `${date}|${selected}|${savedAt}`;
  const isDirty = draft?.key === key;
  const rows = isDirty ? draft.rows : students;
  // 학생 검색은 보이는 명단만 걸러내고, 저장은 항상 전체 명단으로 한다.
  const shownRows = rows.filter((r) => normalize(r.name).includes(normalize(studentQuery)));
  const attendCount = rows.filter((r) => r.attendYn === "Y").length;
  const found = classes.filter((c) => [c.className, c.teachers].some((text) => normalize(text).includes(normalize(query))));

  const move = (nextDate: string, classId?: string) => {
    if (isDirty && !window.confirm("저장하지 않은 출석이 있습니다. 이동할까요?")) return false;
    setDraft(null);
    setNotice(null);
    const query = new URLSearchParams({ date: nextDate, ...(classId && { classId }) });
    router.push(`/attend?${query}`, { scroll: false });
    return true;
  };

  const change = (memberId: number, patch: Partial<AttendEntry>) => {
    setNotice(null); // 값을 바꾸면 이전 저장 결과는 더 이상 맞지 않는다.
    setDraft((prev) => ({
      key,
      rows: (prev?.key === key ? prev.rows : students).map((r) => (r.memberId === memberId ? { ...r, ...patch } : r)),
    }));
  };

  const save = () =>
    startTransition(async () => {
      setNotice(null);
      const entries = rows.map(({ memberId, attendYn, bigo }) => ({ memberId, attendYn, bigo }));
      // 연결이 끊겨 action 호출 자체가 실패해도 결과를 알려 준다.
      const result = await saveAttendAction(selected!, date, entries).catch(() => ({
        status: false,
        error: "저장에 실패했습니다. 연결 상태를 확인하고 다시 시도해 주세요.",
      }));
      if (result.status) setDraft(null);
      setNotice(saveNotice(result, entries));
    });

  return (
    <div className="space-y-4">
      <AttendDatePicker date={date} onSelect={(next) => move(next, selected)} />

      <div className={`grid gap-4 lg:items-start ${isClassFixed ? "" : "lg:grid-cols-[1fr_2fr]"}`}>
        {/* 좁은 화면에서는 반 리스트 대신 콤보박스. 펼친 목록이 아래 표에 가려지지 않게 위에 둔다. */}
        <section hidden={isClassFixed} className={`${boxClass} relative z-20 lg:hidden`}>
          <label htmlFor="classCombo" className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">반</label>
          <SearchSelect
            id="classCombo"
            value={selected ?? ""}
            options={classes.map((c) => ({ value: c.classId, label: c.teachers ? `${c.className} (${c.teachers})` : c.className }))}
            onChange={(classId) => classId && classId !== selected && move(date, classId)}
          />
        </section>

        <section className={`${boxClass} hidden ${isClassFixed ? "" : "lg:block"}`}>
          <h3 className="mb-3 text-lg font-semibold text-gray-800 dark:text-white/90">반 리스트</h3>
          <div className="mb-3">
            <Input id="classSearch" placeholder="반명 또는 선생님명 검색" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <div className={tableBox}>
            <Table>
              <TableHeader className="sticky top-0">
                <TableRow>
                  <TableCell isHeader className={headClass}>반명</TableCell>
                  <TableCell isHeader className={headClass}>선생님명</TableCell>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                {found.map((c) => (
                  <TableRow key={c.classId} className={c.classId === selected ? "bg-brand-50 dark:bg-brand-500/15" : ""}>
                    <TableCell className={cellClass}>
                      <button type="button" className="w-full text-left font-medium text-brand-500 hover:underline" onClick={() => c.classId !== selected && move(date, c.classId)}>
                        {c.className}
                      </button>
                    </TableCell>
                    <TableCell className={cellClass}>{c.teachers}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {found.length === 0 && (
              <p className="py-10 text-center text-sm text-gray-500">{classes.length === 0 ? "등록된 반이 없습니다." : "검색 결과가 없습니다."}</p>
            )}
          </div>
        </section>

        <section className={`${boxClass} max-md:p-2.5`}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-3">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                  {selected ? `${classes.find((c) => c.classId === selected)?.className} 학생` : "학생 리스트"}
                </h3>
                <div className="w-[200px]">
                  <Input id="studentSearch" className="!h-7 !rounded-md !py-0" placeholder="학생명 검색" value={studentQuery} onChange={(e) => setStudentQuery(e.target.value)} />
                </div>
              </div>
              {selected && students.length > 0 && (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {rows.length}명 중 출석 {attendCount}명 · {isDirty ? "저장 전 변경 있음" : savedAt ? "저장됨" : "저장된 출석 없음"}
                </p>
              )}
            </div>
            <Button size="sm" buttonType="button" onClick={save} disabled={!selected || rows.length === 0 || isPending}>{isPending ? "저장 중" : "저장"}</Button>
          </div>
          {notice && (
            <p role="status" className={`mb-3 rounded-lg border px-4 py-3 text-sm font-medium ${noticeClass[notice.type]}`}>
              {notice.text}
            </p>
          )}
          <div className={tableBox}>
            <Table className="max-md:block">
              <TableHeader className="sticky top-0 z-10 max-md:hidden">
                <TableRow>
                  <TableCell isHeader className={`${headClass} w-16 whitespace-nowrap`}>번호</TableCell>
                  <TableCell isHeader className={headClass}>학생명</TableCell>
                  <TableCell isHeader className={headClass}>출석여부</TableCell>
                  <TableCell isHeader className={`${headClass} w-1/2`}>비고</TableCell>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-gray-100 max-md:block max-md:space-y-2 max-md:divide-y-0 max-md:bg-gray-100 max-md:p-1.5 dark:divide-white/[0.05] dark:max-md:bg-black/30">
                {shownRows.map((r) => (
                  <TableRow key={`${key}|${r.memberId}`} className="max-md:flex max-md:flex-col max-md:rounded-xl max-md:border max-md:border-l-4 max-md:border-gray-300 max-md:border-l-brand-500 max-md:bg-white max-md:py-2 max-md:shadow-sm dark:max-md:border-gray-700 dark:max-md:border-l-brand-400 dark:max-md:bg-gray-900">
                    {/* 검색해도 번호가 바뀌지 않도록 전체 명단의 순서를 쓴다. */}
                    <TableCell className={`${cellClass} text-center max-md:hidden`}>{rows.indexOf(r) + 1}</TableCell>
                    <TableCell className={`${cellClass} whitespace-nowrap text-center max-md:flex max-md:gap-3 max-md:py-1.5`}>
                      <MobileLabel text="학생명" />
                      <span className="font-bold text-gray-900 dark:text-white">
                        <span className="md:hidden">{rows.indexOf(r) + 1}. </span>
                        {r.name}
                      </span>
                    </TableCell>
                    <TableCell className={`${cellClass} max-md:flex max-md:items-center max-md:gap-3 max-md:py-1.5`}>
                      <MobileLabel text="출석" />
                      <div className="flex justify-center">
                        <Switch label={r.attendYn} defaultChecked={r.attendYn === "Y"} onChange={(checked) => change(r.memberId, { attendYn: checked ? "Y" : "N" })} />
                      </div>
                    </TableCell>
                    <TableCell className={`${cellClass} min-w-40 max-md:flex max-md:items-center max-md:gap-3 max-md:py-1.5`}>
                      <MobileLabel text="비고" />
                      <div className="min-w-0 flex-1">
                        <Input id={`bigo-${r.memberId}`} value={r.bigo} onChange={(e) => change(r.memberId, { bigo: e.target.value })} />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {rows.length > 0 && shownRows.length === 0 && (
              <p className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">검색 결과가 없습니다.</p>
            )}
            {rows.length === 0 && (
              <p className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">
                {selected ? "이 반에 등록된 학생이 없습니다." : isClassFixed ? "담당하는 반이 없습니다." : "왼쪽에서 반을 선택하세요."}
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
