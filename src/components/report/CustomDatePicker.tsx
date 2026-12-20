'use client'; // 이 지시어가 핵심입니다!

import { useState } from 'react';
import DatePicker from "@/components/form/date-picker";

export default function MyDatePicker({ compId , name , value}: { compId: string , name : string, value? : string, onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void; }) {
  const [date, setDate] = useState(new Date());
  
  return (
     <DatePicker
        id={compId}
        name ={name}
        value={value}
        placeholder="날짜를 선택하세요."
        onChange={(dates, currentDateString) => {
            // Handle your logic
            console.log({ dates, currentDateString });
        }}
    />
  );
}