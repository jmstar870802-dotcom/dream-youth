// 첫 화면의 주일 예배 현황 대시보드. 기준 일요일의 실제 출석 통계를 보여 준다.
import { LucideIcon, UserCheck, UserPlus, Users, UserX } from "lucide-react";
import type { DashboardData } from "@/lib/dashboard";
import { AttendRateChart, WeeklyAttendChart } from "./AttendCharts";
import GradeAttend from "./GradeAttend";

export default function AttendSummary({ data }: { data: DashboardData }) {
  const stats: { label: string; count: number; icon: LucideIcon; color: string }[] = [
    { label: "등록 학생", count: data.registered, icon: Users, color: "bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-400" },
    { label: "이번 주 출석", count: data.present, icon: UserCheck, color: "bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-500" },
    { label: "결석", count: data.absent, icon: UserX, color: "bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500" },
    { label: "새친구", count: data.newcomers, icon: UserPlus, color: "bg-warning-50 text-warning-600 dark:bg-warning-500/15 dark:text-orange-400" },
  ];

  return (
    <div className="grid grid-cols-12 gap-4 md:gap-6">
      <div className="col-span-12 grid grid-cols-2 gap-4 md:gap-6 xl:grid-cols-4">
        {stats.map(({ label, count, icon: Icon, color }) => (
          <div key={label} className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
            <div className="flex items-center gap-2 md:gap-3">
              <div className={`flex size-10 shrink-0 md:size-12 items-center justify-center rounded-xl ${color}`}>
                <Icon className="size-6" />
              </div>
              <p className="whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{label}</p>
            </div>
            <p className="mt-3 text-title-sm font-bold text-gray-800 dark:text-white/90">{count}명</p>
          </div>
        ))}
      </div>
      <div className="col-span-12 xl:col-span-8">
        <WeeklyAttendChart weeks={data.weeks} />
      </div>
      <div className="col-span-12 xl:col-span-4">
        <AttendRateChart rate={data.rate} registered={data.registered} present={data.present} />
      </div>
      <div className="col-span-12">
        <GradeAttend grades={data.grades} />
      </div>
    </div>
  );
}
