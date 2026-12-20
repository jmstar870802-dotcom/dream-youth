
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import Button from "@/components/ui/button/Button";
import DatePicker from "../form/date-picker";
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
import ButtonCheckBox from "./ButtonCheckBox";
import { cellMember } from "@/types/types";

const memberData: cellMember[] = [
  {
    id: 1,
    memberId: 1001,
    memberNm: "김민준",
    birthday: "1990-03-15",
    mobile: "010-1234-5678",
    bigo: "셀 리더",
  },
  {
    id: 2,
    memberId: 1002,
    memberNm: "이서연",
    birthday: "1993-07-22",
    mobile: "010-2345-6789",
    bigo: "",
  },
  {
    id: 3,
    memberId: 1003,
    memberNm: "박지훈",
    birthday: "1988-11-05",
    mobile: "010-3456-7890",
    bigo: "새가족",
  },
  {
    id: 4,
    memberId: 1004,
    memberNm: "최수아",
    birthday: "1995-01-30",
    mobile: "010-4567-8901",
    bigo: "",
  },
  {
    id: 5,
    memberId: 1005,
    memberNm: "정현우",
    birthday: "1992-09-18",
    mobile: "010-5678-9012",
    bigo: "예배팀",
  },
];

export default function ReportForm() {

    return (
        <div>
            <div className="flex flex-col gap-1 p-4 lg:flex-row lg:items-center">     
                <input name="reportNo" type="text" readOnly hidden/>
                <input name="id" type="text" readOnly hidden/>
                <input name="weeks" type="text" readOnly hidden/>

                {/* 작성일 섹션 */}
                <div className="flex flex-col lg:flex-row lg:items-center lg:max-w-[225px] lg:min-w-[225px] flex-1">
                    <Label className="whitespace-nowrap min-w-[50px] text-sm dark:text-slate-300">
                        작성일
                    </Label>     
                    <div className="w-full lg:w-auto gap-1">                       
                        <DatePicker
                            id="writeDt"
                            name="writeDt"
                            placeholder="날짜를 선택하세요."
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
                                <Input type="text" id="meetingPlace" name="meetingPlace"/>   
                            </div>
                            <div className="lg:ml-1">
                                <Button className="w-28 lg:w-28" size="sm" buttonType="submit">
                                    저장
                                </Button>
                            </div>    
                        </div>                      
                    </div>
                </div>    
            </div>     
            <div className="p-4 border-t border-gray-100 dark:border-gray-800 sm:p-6">
                <div className="space-y-6">
                    <div>
                        <div className="overflow-y-auto h-[70svh] grid gap-4 md:hidden">
                            {memberData.map((item) => (
                                <Card key={`${item.id}_${item.memberId}`} variant={"default"} size={"sm"}>
                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1">
                                    <CardTitle className="text-lg font-bold">[{item.memberId}]:  {item.memberNm}</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="w-full p-1">
                                            <div className="flex flex-wrap gap-2.5"> 
                                                <ButtonCheckBox label="삼일밤" id="wesDay"/>
                                                <ButtonCheckBox label='주일낮' id="sundayAf"/>
                                                <ButtonCheckBox label='주일밤' id="sundayNt"/>
                                                <ButtonCheckBox label='셀모임' id="cellMeeting"/>
                                            </div>
                                        </div>
                                        <div>
                                            <Label className="text-md">
                                                사유
                                            </Label>
                                            <Input type="text" defaultValue={item.bigo} />
                                        </div>
                                    </CardContent>
                                </Card>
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
                </div>
            </div>   
        </div>
    );
}
