// 선생님·학생 목록 표와 추가·수정·삭제 동작을 관리한다.
"use client";
import { Fragment, useState } from "react";
import { deleteMemberAction, saveMemberAction } from "@/action/member.action";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { classTeachers, filterStudents, formatDateText, formatPhone, Member, MEMBER_FIELDS, MemberFieldKey, MemberRole, Option } from "@/lib/member";
import MemberFormModal from "./MemberFormModal";
import SearchSelect from "./SearchSelect";

interface MemberManagerProps {
  role: MemberRole;
  title: string;
  members: Member[];
  options: Partial<Record<MemberFieldKey, Option[]>>;
  points?: Record<number, number>; // 학생별 포인트 합계. 학생관리에서만 넘긴다.
}

const headClass = "whitespace-nowrap bg-gray-200 px-4 py-3 text-center text-theme-sm font-medium text-gray-500 dark:bg-gray-800 dark:text-gray-400";
const cellClass = "whitespace-nowrap px-4 py-3 text-center text-theme-sm text-gray-700 dark:text-gray-300";
const actionClass = "rounded-lg px-3 py-1 text-theme-sm font-medium text-white transition";

// 학생 표 열 순서. 모바일은 반까지, 데스크탑은 선생님까지 왼쪽에 고정한다.
const STUDENT_ORDER: MemberFieldKey[] = ["userName", "class", "school", "grade", "teacher", "gender", "birthday", "phone", "parentsPhone", "address", "leader", "registrDate"];
const STICKY: Partial<Record<MemberFieldKey | "point", string>> = {
  userName: "sticky left-0 z-10 w-[90px] min-w-[90px] max-w-[90px]",
  point: "sticky left-[90px] z-10 w-[70px] min-w-[70px] max-w-[70px]",
  class: "sticky left-[160px] z-10 w-[110px] min-w-[110px] max-w-[110px]",
  school: "md:sticky md:left-[270px] md:z-10 md:w-[140px] md:min-w-[140px] md:max-w-[140px]",
  grade: "md:sticky md:left-[410px] md:z-10 md:w-[70px] md:min-w-[70px] md:max-w-[70px]",
  teacher: "md:sticky md:left-[480px] md:z-10 md:w-[120px] md:min-w-[120px] md:max-w-[120px]",
};

export default function MemberManager({ role, title, members, options, points }: MemberManagerProps) {
  const [search, setSearch] = useState({ school: "", classId: "", name: "" });
  const shown = role === "S" ? filterStudents(members, search) : members;
  const change = (patch: Partial<typeof search>) => setSearch((prev) => ({ ...prev, ...patch }));
  const [form, setForm] = useState<{ member?: Member } | null>(null);
  const fields = MEMBER_FIELDS[role];
  const columns = role === "S" ? STUDENT_ORDER.map((key) => fields.find((f) => f.key === key)!) : fields;
  const stick = (key: MemberFieldKey | "point", bg: string) => (role === "S" && STICKY[key] ? `${STICKY[key]} ${bg} overflow-hidden text-ellipsis` : "");

  const display = (member: Member, key: MemberFieldKey) => {
    if (key === "teacher") return classTeachers(options.teacher ?? [], member.class).names;
    const value = member[key] ?? "";
    if (/^\d{11}$/.test(value) && (key === "phone" || key === "parentsPhone")) return formatPhone(value);
    if ((key === "birthday" || key === "registrDate") && /^\d{8}$/.test(value)) return formatDateText(value);
    const label = options[key]?.find((o) => o.value === value)?.label;
    return label ?? value;
  };

  const remove = async (member: Member) => {
    if (!window.confirm(`${member.userName} ${title} 정보를 삭제할까요?`)) return;
    const result = await deleteMemberAction(role, member.id);
    if (!result.status) window.alert(result.error);
  };

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          {title} 목록 ({shown.length}명)
        </h3>
        <Button size="sm" buttonType="button" onClick={() => setForm({})}>추가</Button>
      </div>
      {role === "S" && (
        <div className="mb-3 grid gap-3 sm:grid-cols-3">
          <div>
            <Label htmlFor="searchSchool">학교명</Label>
            <SearchSelect id="searchSchool" value={search.school} options={options.school ?? []} onChange={(school) => change({ school })} />
          </div>
          <div>
            <Label htmlFor="searchClass">반</Label>
            <SearchSelect id="searchClass" value={search.classId} options={options.class ?? []} onChange={(classId) => change({ classId })} />
          </div>
          <div>
            <Label htmlFor="searchName">학생명</Label>
            <Input id="searchName" value={search.name} onChange={(e) => change({ name: e.target.value })} />
          </div>
        </div>
      )}
      <div className="max-h-[65svh] overflow-auto rounded-xl border border-gray-200 dark:border-gray-800">
        <Table>
          <TableHeader className="sticky top-0 z-20">
            <TableRow>
              {columns.map((f) => (
                <Fragment key={f.key}>
                  <TableCell isHeader className={`${headClass} ${stick(f.key, "")}`}>{f.label}</TableCell>
                  {points && f.key === "userName" && <TableCell isHeader className={`${headClass} ${stick("point", "")}`}>포인트</TableCell>}
                </Fragment>
              ))}
              <TableCell isHeader className={headClass}>관리</TableCell>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
            {shown.map((member) => (
              <TableRow key={member.id}>
                {columns.map((f) => (
                  <Fragment key={f.key}>
                    <TableCell className={`${cellClass} ${stick(f.key, "bg-white dark:bg-gray-900")}`}>{display(member, f.key)}</TableCell>
                    {points && f.key === "userName" && <TableCell className={`${cellClass} font-bold ${stick("point", "bg-white dark:bg-gray-900")}`}>{points[member.id] ?? 0}</TableCell>}
                  </Fragment>
                ))}
                <TableCell className={cellClass}>
                  <button type="button" className={`${actionClass} bg-brand-500 hover:bg-brand-600`} onClick={() => setForm({ member })}>수정</button>
                  <button type="button" className={`${actionClass} ml-1 bg-error-500 hover:bg-error-600`} onClick={() => remove(member)}>삭제</button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {shown.length === 0 && (
          <p className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">
            {members.length === 0 ? `등록된 ${title} 정보가 없습니다.` : "검색 결과가 없습니다."}
          </p>
        )}
      </div>
      {form && (
        <MemberFormModal
          title={title}
          fields={fields}
          options={options}
          member={form.member}
          onSave={(values) => saveMemberAction(role, form.member?.id, values)}
          onClose={() => setForm(null)}
        />
      )}
    </section>
  );
}
