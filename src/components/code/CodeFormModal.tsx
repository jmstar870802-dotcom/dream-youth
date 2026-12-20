// 코드 추가·수정 팝업
"use client";
import React, { useState, useTransition } from "react";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { CodeActionResult } from "@/action/code.action";
import { CodeRow, CONN_LABELS } from "./CodePanel";

interface CodeFormModalProps {
  title: string;
  codeLabel: string;
  nameLabel: string;
  row?: CodeRow; // 없으면 신규 등록
  hasConns?: boolean; // 코드디테일에만 코드연결 입력칸을 보여 준다
  onSave: (code: string, name: string, conns: string[]) => Promise<CodeActionResult>;
  onClose: () => void;
}

export default function CodeFormModal({ title, codeLabel, nameLabel, row, hasConns, onSave, onClose }: CodeFormModalProps) {
  const [code, setCode] = useState(row?.code ?? "");
  const [name, setName] = useState(row?.name ?? "");
  const [conns, setConns] = useState(() => CONN_LABELS.map((_, i) => row?.conns?.[i] ?? ""));
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const result = await onSave(code, name, conns);
      if (result.status) onClose();
      else setError(result.error);
    });
  };

  return (
    <Modal isOpen onClose={onClose} className="m-4 max-w-[500px] p-6">
      <form onSubmit={handleSubmit} className="max-h-[85svh] space-y-4 overflow-y-auto">
        <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          {title} {row ? "수정" : "추가"}
        </h4>
        <div className="pt-6">
          <Label htmlFor="code">{codeLabel}</Label>
          <Input id="code" value={code} disabled={!!row} onChange={(e) => setCode(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="name">{nameLabel}</Label>
          <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        {hasConns && CONN_LABELS.map((label, i) => (
          <div key={label}>
            <Label htmlFor={`conn${i}`}>{label}</Label>
            <Input id={`conn${i}`} value={conns[i]} onChange={(e) => setConns((prev) => prev.map((v, n) => (n === i ? e.target.value : v)))} />
          </div>
        ))}
        {error && <p className="text-sm text-error-500">{error}</p>}
        <div className="flex justify-end gap-2">
          <Button size="sm" variant="outline" buttonType="button" onClick={onClose}>취소</Button>
          <Button size="sm" buttonType="submit" disabled={isPending}>저장</Button>
        </div>
      </form>
    </Modal>
  );
}
