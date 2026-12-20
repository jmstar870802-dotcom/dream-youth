// 코드 목록 한 개(마스터 또는 디테일)를 표로 보여주는 패널
import Button from "@/components/ui/button/Button";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";

export interface CodeRow {
  code: string;
  name: string;
  conns?: string[]; // 코드디테일의 코드연결1~3
}

export const CONN_LABELS = ["코드연결1", "코드연결2", "코드연결3"];

interface CodePanelProps {
  title: string;
  codeLabel: string;
  nameLabel: string;
  rows: CodeRow[];
  emptyText: string;
  selected?: string;
  showConns?: boolean;
  onSelect?: (row: CodeRow) => void;
  onAdd?: () => void;
  onEdit: (row: CodeRow) => void;
  onDelete: (row: CodeRow) => void;
}

const headClass = "bg-gray-200 px-4 py-3 text-center text-theme-sm font-medium text-gray-500 dark:bg-white/[0.03] dark:text-gray-400";
const cellClass = "px-4 py-3 text-theme-sm text-gray-700 dark:text-gray-300";
const actionClass = "rounded-lg px-3 py-1 text-theme-sm font-medium text-white transition";

export default function CodePanel({
  title, codeLabel, nameLabel, rows, emptyText, selected, showConns, onSelect, onAdd, onEdit, onDelete,
}: CodePanelProps) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">{title}</h3>
        <Button size="sm" buttonType="button" onClick={onAdd} disabled={!onAdd}>
          추가
        </Button>
      </div>
      <div className="max-h-[65svh] overflow-auto rounded-xl border border-gray-200 dark:border-gray-800">
        <Table>
          <TableHeader>
            <TableRow>
              <TableCell isHeader className={`${headClass} whitespace-nowrap`}>{codeLabel}</TableCell>
              <TableCell isHeader className={`${headClass} whitespace-nowrap`}>{nameLabel}</TableCell>
              {showConns && CONN_LABELS.map((label) => (
                <TableCell key={label} isHeader className={`${headClass} whitespace-nowrap`}>{label}</TableCell>
              ))}
              <TableCell isHeader className={`${headClass} w-32`}>관리</TableCell>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
            {rows.map((row) => (
              <TableRow
                key={row.code}
                className={row.code === selected ? "bg-brand-50 dark:bg-brand-500/15" : ""}
              >
                <TableCell className={`${cellClass} whitespace-nowrap`}>
                  {onSelect ? (
                    <button type="button" className="font-medium text-brand-500 underline-offset-2 hover:underline" onClick={() => onSelect(row)}>
                      {row.code}
                    </button>
                  ) : row.code}
                </TableCell>
                <TableCell className={`${cellClass} ${onSelect ? "cursor-pointer" : ""} ${showConns ? "whitespace-nowrap" : ""}`}>
                  {onSelect ? (
                    <button type="button" className="w-full text-left" onClick={() => onSelect(row)}>
                      {row.name}
                    </button>
                  ) : row.name}
                </TableCell>
                {showConns && CONN_LABELS.map((label, i) => (
                  <TableCell key={label} className={cellClass}>{row.conns?.[i]}</TableCell>
                ))}
                <TableCell className={`${cellClass} whitespace-nowrap text-center`}>
                  <button type="button" className={`${actionClass} bg-brand-500 hover:bg-brand-600`} onClick={() => onEdit(row)}>수정</button>
                  <button type="button" className={`${actionClass} ml-1 bg-error-500 hover:bg-error-600`} onClick={() => onDelete(row)}>삭제</button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {rows.length === 0 && (
          <p className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">{emptyText}</p>
        )}
      </div>
    </section>
  );
}
