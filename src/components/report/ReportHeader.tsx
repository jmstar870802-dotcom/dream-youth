"use client";

import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import Button from "@/components/ui/button/Button";
import { CellReportMasterData } from "@/types/types";
import { useActionState, useState } from "react";
import DatePicker from "../form/date-picker";
import { useSession } from "next-auth/react";
import { createCellReportAction } from "@/action/createCellReport.action";

export default function CellReportHeaderEdit({ cellReportMaster, weeks}: { cellReportMaster: CellReportMasterData , weeks:Number }) {

    const { data: session, status } = useSession();
    const strWeeks = String(weeks);

    // 1. 초기값을 객체 형태로 관리
    const [formData, setFormData] = useState({
        writeDt: cellReportMaster?.writeDt || '',
        meetingPlace: cellReportMaster?.meetingPlace || '', 
        reportNo : cellReportMaster?.reportNo || 0,
    });
    
    // 2. 통합 이벤트 핸들러
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        
        setFormData((prev) => ({
            ...prev,         
            [name]: value,  
        }));
    };   

    // 3. 공통 핸들러 DatePickter
    const handleDateChange = (selectedDates: Date[], name: string) => {
        
        if (selectedDates.length > 0) {
            const date = selectedDates[0];

            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            const dateString = `${year}-${month}-${day}`;    

            setFormData((prev) => ({
                ...prev,       
                [name]: dateString,   
            }));
        }
    }; 

    const [state, formAction, isPending] = useActionState(
        createCellReportAction,
        null
    );

    return(
        <div>
            <form action={formAction}>
                <div className="flex flex-col gap-1 p-4 lg:flex-row lg:items-center">     
                    <input name="reportNo" type="text" value={cellReportMaster?.reportNo || 0} readOnly hidden/>
                    <input name="id" type="text" value={session?.user.id || 0} readOnly hidden/>
                    <input name="weeks" type="text" value={strWeeks} readOnly hidden/>

                    {/* 작성일 섹션 */}
                    <div className="flex flex-col lg:flex-row lg:items-center lg:max-w-[225px] lg:min-w-[225px] flex-1">
                        <Label className="whitespace-nowrap min-w-[50px] text-sm dark:text-slate-300">
                            작성일
                        </Label>     
                        <div className="w-full lg:w-auto gap-1">                       
                            <DatePicker
                                id="writeDt"
                                name="writeDt"
                                defaultValue={cellReportMaster?.writeDt ?? ''}
                                placeholder="날짜를 선택하세요."
                                onChange={(selectedDates) => handleDateChange(selectedDates, 'writeDt')}
                            />
                        </div>  
                    </div>

                    {/* 셀모임장소 섹션 */}
                    <div className="flex items-center">
                        <div className="flex flex-col py-1 lg:flex-row lg:items-center lg:max-w-[450px] lg:min-w-[450px] flex-1 lg:ml-2">
                            <Label className="whitespace-nowrap min-w-[75px] text-sm dark:text-slate-300">
                                셀모임장소
                            </Label>         

                            <div className="flex flex-col gap-1 flex-row lg:items-center flex-1">
                                <div className="w-full lg:w-auto">      
                                    <Input disabled={isPending} type="text" id="meetingPlace" name="meetingPlace"  defaultValue={cellReportMaster?.meetingPlace || ''} onChange={handleChange} />   
                                </div>
                                <div className="lg:ml-1">
                                    <Button className="w-28 lg:w-28" size="sm" buttonType="submit" disabled={isPending}>
                                        {isPending ? "..." : "저장"}
                                    </Button>
                                </div>    
                            </div>                      
                        </div>
                    </div>    
                </div>
            </form>  
        </div>
    )
}