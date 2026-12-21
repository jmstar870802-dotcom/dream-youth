// 출석일자 달력. 출석관리와 출결현황이 함께 쓴다.
"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import DatePicker from "@/components/form/date-picker";

interface AttendDatePickerProps {
  date: string;
  onSelect: (next: string) => boolean | void; // false를 돌려주면 원래 날짜로 되돌린다.
  left?: React.ReactNode; // 달력 왼쪽에 둘 내용
  label?: string; // 달력 이름표. 없으면 "출석일자"
}

export default function AttendDatePicker({ date, onSelect, left, label = "출석일자" }: AttendDatePickerProps) {
  const [pickerKey, setPickerKey] = useState(0);
  // 달력은 onChange가 바뀔 때마다 다시 만들어지므로, 고정된 함수에서 최신 동작을 호출한다.
  const select = useRef<(next: string) => void>(() => {});
  useEffect(() => {
    select.current = (next) => {
      // 이동을 취소하면 달력을 다시 만들어 원래 날짜로 되돌린다.
      if (next && next !== date && onSelect(next) === false) setPickerKey((k) => k + 1);
    };
  });
  const handleChange = useCallback((_: Date[], next: string) => select.current(next), []);

  return (
    <div className="flex flex-wrap items-center justify-end gap-3 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]">
      {left && <div className="mr-auto lg:hidden">{left}</div>}
      <label htmlFor="attendDate" className={`text-sm font-medium text-gray-700 dark:text-gray-400 ${left ? "max-sm:sr-only" : ""}`}>{label}</label>
      <div className={left ? "w-36 sm:w-48" : "w-48"}>
        <DatePicker key={pickerKey} id="attendDate" defaultDate={date} onChange={handleChange} placeholder="날짜를 선택하세요." />
      </div>
    </div>
  );
}
