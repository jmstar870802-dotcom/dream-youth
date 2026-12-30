// 포인트 등록·수정 팝업
"use client";
import React, { useState, useTransition } from "react";
import { savePointAction } from "@/action/point.action";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import SearchSelect from "@/components/member/SearchSelect";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { Option } from "@/lib/member";
import { autoPoint, PointKind, PointRow } from "@/lib/point";

interface PointFormModalProps {
  students: Option[];
  kinds: PointKind[];
  today: string;
  row?: PointRow; // 없으면 신규 등록
  onClose: () => void;
  onDelete?: () => void; // 수정 팝업에서만 삭제 버튼을 보여준다.
}

const selectClass = "h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 text-sm text-gray-800 shadow-theme-xs focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90";

export default function PointFormModal({ students, kinds, today, row, onClose, onDelete }: PointFormModalProps) {
  const [userId, setUserId] = useState(row ? String(row.userId) : "");
  const [pointDate, setPointDate] = useState(row?.pointDate ?? today);
  const [pointSe, setPointSe] = useState(row?.pointSe ?? "");
  const [point, setPoint] = useState(row ? String(row.point) : "");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const changeKind = (next: string) => {
    const conn = (value: string) => kinds.find((k) => k.value === value)?.conn;
    setPoint((current) => autoPoint(current, conn(pointSe), conn(next)));
    setPointSe(next);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const result = await savePointAction({ id: row?.id, userId: Number(userId), pointDate, pointSe, point: Number(point) });
      if (result.status) onClose();
      else setError(result.error);
    });
  };

  return (
    <Modal isOpen onClose={onClose} className="m-4 max-w-[480px] p-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">포인트 {row ? "수정" : "등록"}</h4>
        <div className="pt-4">
          <Label htmlFor="pointStudent">학생 (성명으로 검색)</Label>
          <SearchSelect id="pointStudent" value={userId} options={students} onChange={setUserId} />
        </div>
        <div>
          <Label htmlFor="pointDate">포인트 일자</Label>
          <Input id="pointDate" type="date" max="9999-12-31" value={pointDate} onChange={(e) => setPointDate(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="pointSe">포인트 구분</Label>
          <select id="pointSe" className={selectClass} value={pointSe} onChange={(e) => changeKind(e.target.value)}>
            <option value="">선택</option>
            {pointSe && !kinds.some((k) => k.value === pointSe) && <option value={pointSe}>{pointSe} (목록에 없음)</option>}
            {kinds.map((k) => (
              <option key={k.value} value={k.value}>{k.label}</option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="point">포인트 (차감은 음수)</Label>
          <Input id="point" type="number" step={1} value={point} onChange={(e) => setPoint(e.target.value)} />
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
