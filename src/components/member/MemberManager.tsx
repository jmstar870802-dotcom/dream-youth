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

// 학생 표 열 순서. 데스크탑만 수정 버튼부터 선생님까지 왼쪽에 고정하고, 모바일은 고정하지 않는다.
const STUDENT_ORDER: MemberFieldKey[] = ["userName", "class", "school", "grade", "teacher", "gender", "birthday", "phone", "parentsPhone", "address", "leader", "registrDate"];
// 고정 열은 padding(px-2 = 16px)을 포함한 너비를 딱 맞게 잡아야 left 오프셋이 어긋나지 않는다.
type StickyKey = MemberFieldKey | "point" | "edit";
const STICKY: Partial<Record<StickyKey, { cell: string; inner: string }>> = {
  edit: { cell: "px-4 md:sticky md:left-0 md:z-10 md:w-[70px] md:min-w-[70px] md:max-w-[70px] md:px-2", inner: "md:w-[54px]" },
  userName: { cell: "px-4 md:sticky md:left-[70px] md:z-10 md:w-[90px] md:min-w-[90px] md:max-w-[90px] md:px-2", inner: "md:w-[74px]" },
  point: { cell: "px-4 md:sticky md:left-[160px] md:z-10 md:w-[70px] md:min-w-[70px] md:max-w-[70px] md:px-2", inner: "md:w-[54px]" },
  class: { cell: "px-4 md:sticky md:left-[230px] md:z-10 md:w-[110px] md:min-w-[110px] md:max-w-[110px] md:px-2", inner: "md:w-[94px]" },
  school: { cell: "px-4 md:sticky md:left-[340px] md:z-10 md:w-[140px] md:min-w-[140px] md:max-w-[140px] md:px-2", inner: "md:w-[124px]" },
  grade: { cell: "px-4 md:sticky md:left-[480px] md:z-10 md:w-[70px] md:min-w-[70px] md:max-w-[70px] md:px-2", inner: "md:w-[54px]" },
  teacher: { cell: "px-4 md:sticky md:left-[550px] md:z-10 md:w-[120px] md:min-w-[120px] md:max-w-[120px] md:px-2", inner: "md:w-[104px]" },
};

export default function MemberManager({ role, title, members, options, points }: MemberManagerProps) {
  const [search, setSearch] = useState({ school: "", classId: "", name: "" });
  const shown = filterStudents(members, search); // 선생님은 성명만 입력할 수 있다.
  const change = (patch: Partial<typeof search>) => setSearch((prev) => ({ ...prev, ...patch }));
  const [form, setForm] = useState<{ member?: Member } | null>(null);
  const fields = MEMBER_FIELDS[role];
  const columns = role === "S" ? STUDENT_ORDER.map((key) => fields.find((f) => f.key === key)!) : fields;
  const sticky = (key: StickyKey) => (role === "S" ? STICKY[key] : undefined);
  const cls = (base: string, key: StickyKey, bg = "") => {
    const s = sticky(key);
    return s ? `${base.replace("px-4", "")} ${s.cell} ${bg}` : base;
  };
  const inner = (key: StickyKey, content: React.ReactNode) => {
    const s = sticky(key);
    return s ? <div className={`${s.inner} truncate`}>{content}</div> : content;
  };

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
    else setForm(null);
  };

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          {title} 목록 ({shown.length}명)
        </h3>
        <Button size="sm" buttonType="button" onClick={() => setForm({})}>추가</Button>
      </div>
      <div className="mb-3 grid gap-3 sm:grid-cols-3">
        {role === "S" && (
          <>
            <div>
              <Label htmlFor="searchClass">반</Label>
              <SearchSelect id="searchClass" value={search.classId} options={options.class ?? []} onChange={(classId) => change({ classId })} />
            </div>
            <div>
              <Label htmlFor="searchSchool">학교명</Label>
              <SearchSelect id="searchSchool" value={search.school} options={options.school ?? []} onChange={(school) => change({ school })} />
            </div>
          </>
        )}
        <div>
          <Label htmlFor="searchName">{role === "S" ? "학생명" : "성명"}</Label>
          <Input id="searchName" value={search.name} onChange={(e) => change({ name: e.target.value })} />
        </div>
      </div>
      <div className="max-h-[65svh] overflow-auto rounded-xl border border-gray-200 dark:border-gray-800">
        <Table>
          <TableHeader className="sticky top-0 z-20">
            <TableRow>
              <TableCell isHeader className={cls(headClass, "edit")}>{inner("edit", "관리")}</TableCell>
              {columns.map((f) => (
                <Fragment key={f.key}>
                  <TableCell isHeader className={cls(headClass, f.key)}>{inner(f.key, f.label)}</TableCell>
                  {points && f.key === "userName" && <TableCell isHeader className={cls(headClass, "point")}>{inner("point", "포인트")}</TableCell>}
                </Fragment>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
            {shown.map((member) => (
              <TableRow key={member.id}>
                <TableCell className={cls(cellClass, "edit", "bg-white dark:bg-gray-900")}>
                  {inner("edit", <button type="button" className={`${actionClass} bg-brand-500 hover:bg-brand-600`} onClick={() => setForm({ member })}>수정</button>)}
                </TableCell>
                {columns.map((f) => (
                  <Fragment key={f.key}>
                    <TableCell className={cls(cellClass, f.key, "bg-white dark:bg-gray-900")}>{inner(f.key, display(member, f.key))}</TableCell>
                    {points && f.key === "userName" && <TableCell className={cls(`${cellClass} font-bold`, "point", "bg-white dark:bg-gray-900")}>{inner("point", points[member.id] ?? 0)}</TableCell>}
                  </Fragment>
                ))}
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
          onDelete={form.member ? () => remove(form.member!) : undefined}
          onClose={() => setForm(null)}
        />
      )}
    </section>
  );
}
