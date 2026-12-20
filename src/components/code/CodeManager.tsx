// 코드관리 화면. 마스터-디테일 패널과 추가·수정·삭제 동작을 관리한다.
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CodeActionResult,
  deleteCodeDetailAction,
  deleteCodeMasterAction,
  saveCodeDetailAction,
  saveCodeMasterAction,
} from "@/action/code.action";
import { CodeDetail, CodeMaster } from "@/types/types";
import CodeFormModal from "./CodeFormModal";
import CodePanel, { CodeRow } from "./CodePanel";

interface CodeManagerProps {
  masters: CodeMaster[];
  details: CodeDetail[];
  selected?: string;
}

export default function CodeManager({ masters, details, selected }: CodeManagerProps) {
  const router = useRouter();
  const [form, setForm] = useState<{ isMaster: boolean; row?: CodeRow } | null>(null);

  const select = (cdField?: string) =>
    router.push(cdField ? `/code?cdField=${encodeURIComponent(cdField)}` : "/code", { scroll: false });

  const save = async (code: string, name: string, [cdConn1, cdConn2, cdConn3]: string[]) => {
    const isNew = !form?.row;
    if (!form?.isMaster) {
      return saveCodeDetailAction({ isNew, cdField: selected!, cdSysDef: code, nmSysDef: name, cdConn1, cdConn2, cdConn3 });
    }
    const result = await saveCodeMasterAction({ isNew, cdField: code, nmField: name });
    if (result.status && isNew) select(code.trim());
    return result;
  };

  const remove = async (message: string, action: () => Promise<CodeActionResult>, after?: () => void) => {
    if (!window.confirm(message)) return;
    const result = await action();
    if (result.status) after?.();
    else window.alert(result.error);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[2fr_3fr] lg:items-start">
      <CodePanel
        title="코드마스터"
        codeLabel="코드"
        nameLabel="코드이름"
        rows={masters.map((m) => ({ code: m.cdField, name: m.nmField }))}
        emptyText="등록된 코드가 없습니다."
        selected={selected}
        onSelect={(row) => select(row.code)}
        onAdd={() => setForm({ isMaster: true })}
        onEdit={(row) => setForm({ isMaster: true, row })}
        onDelete={(row) =>
          remove(
            `[${row.code}] ${row.name} 코드를 삭제할까요?\n하위 코드도 모두 삭제됩니다.`,
            () => deleteCodeMasterAction(row.code),
            row.code === selected ? () => select() : undefined,
          )
        }
      />
      <CodePanel
        title={selected ? `코드디테일 (${selected})` : "코드디테일"}
        codeLabel="코드"
        nameLabel="코드명"
        rows={details.map((d) => ({
          code: d.cdSysDef,
          name: d.nmSysDef,
          conns: [d.cdConn1 ?? "", d.cdConn2 ?? "", d.cdConn3 ?? ""],
        }))}
        showConns
        emptyText={selected ? "등록된 하위 코드가 없습니다." : "왼쪽에서 코드마스터를 선택하세요."}
        onAdd={selected ? () => setForm({ isMaster: false }) : undefined}
        onEdit={(row) => setForm({ isMaster: false, row })}
        onDelete={(row) =>
          remove(`[${row.code}] ${row.name} 코드를 삭제할까요?`, () => deleteCodeDetailAction(selected!, row.code))
        }
      />
      {form && (
        <CodeFormModal
          title={form.isMaster ? "코드마스터" : "코드디테일"}
          codeLabel="코드"
          nameLabel={form.isMaster ? "코드이름" : "코드명"}
          row={form.row}
          hasConns={!form.isMaster}
          onSave={save}
          onClose={() => setForm(null)}
        />
      )}
    </div>
  );
}
