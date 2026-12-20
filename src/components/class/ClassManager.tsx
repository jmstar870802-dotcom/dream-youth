// 반코드관리 화면. 반정보 목록과 추가·수정·삭제 동작을 관리한다.
"use client";
import { useState } from "react";
import { deleteClassAction, saveClassAction } from "@/action/class.action";
import CodeFormModal from "@/components/code/CodeFormModal";
import CodePanel, { CodeRow } from "@/components/code/CodePanel";
import { ClassInfo } from "@/types/types";

export default function ClassManager({ classes }: { classes: ClassInfo[] }) {
  const [form, setForm] = useState<{ row?: CodeRow } | null>(null);

  const remove = async (row: CodeRow) => {
    if (!window.confirm(`[${row.code}] ${row.name} 반을 삭제할까요?`)) return;
    const result = await deleteClassAction(row.code);
    if (!result.status) window.alert(result.error);
  };

  return (
    <div className="max-w-3xl">
      <CodePanel
        title="반정보"
        codeLabel="반ID"
        nameLabel="반명"
        rows={classes.map((c) => ({ code: c.classId, name: c.className }))}
        emptyText="등록된 반이 없습니다."
        onAdd={() => setForm({})}
        onEdit={(row) => setForm({ row })}
        onDelete={remove}
      />
      {form && (
        <CodeFormModal
          title="반정보"
          codeLabel="반ID"
          nameLabel="반명"
          row={form.row}
          onSave={(classId, className) => saveClassAction({ isNew: !form.row, classId, className })}
          onClose={() => setForm(null)}
        />
      )}
    </div>
  );
}
