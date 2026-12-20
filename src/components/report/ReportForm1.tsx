"use client";
import React, { useEffect, useState } from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import CellMemberCheckBox from "./CellMemberCheckBox";
import { CellReportDetailData } from "@/types/types";
import { boolean } from "zod";

// 1. 데이터 타입 정의
interface  worship{
  id: string;
  label: string;
  isSelected : boolean;
}

function CellMembers({item , onChange}:{item:CellReportDetailData, onChange : (groupKey : number, selected: string, isSelected : boolean) => void}, ){

    let bWesDay = Boolean(item.wesDay);
    let bSundayAf= Boolean(item.sundayAf);
    let bSundayNt = Boolean(item.sundayNt);
    let bCellMeeting = Boolean(item.cellMeeting);

    const [checkData, setCheckData] = useState<worship[]>([
            { id: "wesDay", label: "삼일밤" , isSelected : bWesDay},
            { id: "sundayAf", label: "주일낮" , isSelected : bSundayAf},
            { id: "sundayNt", label: "주일밤" , isSelected : bSundayNt},
            { id: "cellMeeting", label: "셀모임" , isSelected : bCellMeeting},
    ]);

    return(
        <Card key={`${item.id}_${item.memberId}`} variant={"default"} size={"sm"}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1">
            <CardTitle className="text-lg font-bold">[{item.memberId}]:  {item.memberNm}</CardTitle>
            </CardHeader>
            <CardContent>
                <CellMemberCheckBox checkData={checkData} onChange={onChange} groupKey={item.memberId}  />
                <div>
                    <Label className="text-md">
                        사유
                    </Label>
                    <Input type="text" defaultValue={item.bigo} />
                </div>
            </CardContent>
        </Card>
    );
}

export default function ReportForm({detailData} : {detailData: CellReportDetailData[]}) {
    
    const [memberData, setMemberData] = useState<CellReportDetailData[]>(detailData);
    
    const useCheckBoxChange = (groupKey : number, selected: string, isSelected : boolean) => {

        const updateMebmerdData = (memberData.map(item => {
            if (item.memberId === groupKey) {
                return { ...item, [selected]: isSelected };
            } 
            return item;                      
        }));
        setMemberData(updateMebmerdData);
    } ;   

    useEffect(() => {
        console.log("memberData가 변경되었습니다:", memberData);
    }, [memberData]); // memberData가 바뀔 때마다 실행됨

    return (
        <div>
            <div className="overflow-y-auto h-[70svh] grid gap-4 md:hidden">
                {memberData.map((item) => (
                      <CellMembers key={`${item.id}_${item.memberId}`} item={item} onChange={useCheckBoxChange}/>  
                ))}
            </div>   
            <div>
                  <div className="hidden md:block rounded-2xl border  border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
                        <div className="max-w-full overflow-x-auto">
                            <div className="min-w-[1102px]">
                                <Table>
                                    {/* Table Header */}
                                    <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                                        <TableRow>
                                            <TableCell isHeader className="bg-gray-200 border-gray-400 dark:bg-white/[0.03] rounded-l-2xl border-r px-1 py-3 font-medium text-gray-500 text-center text-theme-sm dark:text-gray-400">
                                                번호
                                            </TableCell>
                                            <TableCell isHeader className="bg-gray-200 border-gray-400 dark:bg-white/[0.03] border-r px-4 py-3 font-medium text-gray-500 text-center text-theme-sm dark:text-gray-400">
                                                이름
                                            </TableCell>
                                            <TableCell isHeader className="bg-gray-200 border-gray-400 dark:bg-white/[0.03] border-r px-1 py-3 font-medium text-gray-500 text-center text-theme-sm dark:text-gray-400">
                                                삼일밤
                                            </TableCell>
                                            <TableCell isHeader className="bg-gray-200 border-gray-400 dark:bg-white/[0.03] border-r px-1 py-3 font-medium text-gray-500 text-center text-theme-sm dark:text-gray-400">
                                                주일낮
                                            </TableCell>
                                            <TableCell isHeader className="bg-gray-200 border-gray-400 dark:bg-white/[0.03] border-r px-1 py-3 font-medium text-gray-500 text-center text-theme-sm dark:text-gray-400">
                                                주일밤
                                            </TableCell>
                                            <TableCell isHeader className="bg-gray-200 border-gray-400 dark:bg-white/[0.03] border-r px-1 py-3 font-medium text-gray-500 text-center text-themesms dark:text-gray-400">
                                                셀모임
                                            </TableCell>      
                                            <TableCell isHeader className="bg-gray-200 border-gray-400 dark:bg-white/[0.03] rounded-r-2xl px-6 py-3 font-medium text-gray-500 text-center text-themesms dark:text-gray-400">
                                                사유
                                            </TableCell>                                                          
                                        </TableRow>
                                    </TableHeader>
                                </Table>
                            </div>
                        </div>
                    </div>  
            </div>
        </div>
    );
}
