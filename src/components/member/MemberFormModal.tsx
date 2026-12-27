// 선생님·학생 추가·수정 팝업
"use client";
import React, { useState, useTransition } from "react";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import type { ActionResult } from "@/lib/api";
import { classTeachers, formatDateText, formatPhone, Member, MemberField, MemberFieldKey, Option } from "@/lib/member";
import SearchSelect from "./SearchSelect";

interface MemberFormModalProps {
  title: string;
  fields: MemberField[];
  options: Partial<Record<MemberFieldKey, Option[]>>;
  member?: Member; // 없으면 신규 등록
  onSave: (values: Record<string, string>) => Promise<ActionResult>;
  onClose: () => void;
  onDelete?: () => void; // 수정 팝업에서만 삭제 버튼을 보여준다.
}

const selectClass = "h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 text-sm text-gray-800 shadow-theme-xs focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90";
const widthClass = { third: "sm:col-span-2", half: "sm:col-span-3", full: "sm:col-span-6" };
const isDate = (value: string) => value === "" || /^\d{4}-\d{2}-\d{2}$/.test(value);

export default function MemberFormModal({ title, fields, options, member, onSave, onClose, onDelete }: MemberFormModalProps) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      fields.map(({ key, type }) => {
        const value = member?.[key] ?? (key === "useYn" ? "Y" : "");
        if (type === "dateText" && /^\d{8}$/.test(value)) return [key, formatDateText(value)];
        return [key, type === "phone" && /^\d{11}$/.test(value) ? formatPhone(value) : value];
      }),
    ),
  );
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const hasTeacher = fields.some((f) => f.type === "classTeachers");
      const result = await onSave(
        hasTeacher ? { ...values, teacher: classTeachers(options.teacher ?? [], values.class).ids } : values,
      );
      if (result.status) onClose();
      else setError(result.error);
    });
  };

  const renderField = ({ key, type, required }: MemberField) => {
    const value = values[key];
    const change = (next: string) => setValues((prev) => ({ ...prev, [key]: next }));

    if (type === "classTeachers") {
      const { names } = classTeachers(options.teacher ?? [], values.class);
      return <Input id={key} value={names} placeholder="반을 선택하면 표시됩니다." disabled />;
    }

    if (type === "search") {
      return <SearchSelect id={key} value={value} options={options[key] ?? []} onChange={change} />;
    }

    if (type === "select") {
      const list = options[key] ?? [];
      // 목록에서 사라진 값은 저장할 때 지워지지 않도록 그대로 보여준다.
      const isMissing = value !== "" && !list.some((o) => o.value === value);
      return (
        <select id={key} className={selectClass} value={value} onChange={(e) => change(e.target.value)}>
          {key !== "useYn" && <option value="">선택</option>}
          {isMissing && <option value={value}>{value} (목록에 없음)</option>}
          {list.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      );
    }

    if (type === "phone") {
      return <Input id={key} type="tel" placeholder="000-0000-0000" value={value} onChange={(e) => change(formatPhone(e.target.value))} />;
    }

    if (type === "dateText") {
      return <Input id={key} placeholder="YYYY-MM-DD" required={required} value={value} onChange={(e) => change(formatDateText(e.target.value))} />;
    }

    // 날짜 형식이 아닌 기존 값은 지워지지 않도록 글자 입력으로 보여준다.
    const inputType = type === "date" && isDate(member?.[key] ?? "") ? "date" : "text";
    // 최댓값을 정해야 연도가 4자리에서 끝나고 월, 일로 자동으로 넘어간다.
    const max = inputType === "date" ? "9999-12-31" : undefined;
    return <Input id={key} type={inputType} max={max} value={value} onChange={(e) => change(e.target.value)} />;
  };

  return (
    <Modal isOpen onClose={onClose} className="m-4 max-w-[700px] p-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          {title} {member ? "수정" : "추가"}
        </h4>
        <div className="grid max-h-[65svh] gap-4 overflow-y-auto p-1 pt-6 sm:grid-cols-6">
          {fields.map((field) => (
            <div key={field.key} className={widthClass[field.width ?? "half"]}>
              <Label htmlFor={field.key}>
                {field.label}
                {field.required && <span className="text-error-500"> *</span>}
              </Label>
              {renderField(field)}
            </div>
          ))}
        </div>
        {error && <p className="text-sm text-error-500">{error}</p>}
        <div className="flex justify-end gap-2">
          {onDelete && (
            <button type="button" className="mr-auto rounded-lg bg-error-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-error-600" onClick={onDelete}>삭제</button>
          )}
          <Button size="sm" variant="outline" buttonType="button" onClick={onClose}>취소</Button>
          <Button size="sm" buttonType="submit" disabled={isPending}>저장</Button>
        </div>
      </form>
    </Modal>
  );
}
