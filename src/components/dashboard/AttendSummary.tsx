// 첫 화면의 주일 예배 현황 대시보드. 기준 일요일의 실제 출석 통계를 보여 준다.
import { LucideIcon, UserCheck, UserPlus } from "lucide-react";
import type { DashboardData } from "@/lib/dashboard";
import type { Birthday, EventItem } from "@/lib/event";
import { AttendRateChart } from "./AttendCharts";
import TwoWeekSchedule from "./TwoWeekSchedule";

export default function AttendSummary({ data, today, events, birthdays }: { data: DashboardData; today: string; events: EventItem[]; birthdays: Birthday[] }) {
  const stats: { label: string; value: string; icon: LucideIcon; color: string }[] = [
    { label: "이번 주 출석", value: `${data.present}/${data.registered}`, icon: UserCheck, color: "bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-500" },
    { label: "새친구", value: `${data.newcomers}명`, icon: UserPlus, color: "bg-warning-50 text-warning-600 dark:bg-warning-500/15 dark:text-orange-400" },
  ];

  return (
    <div className="grid grid-cols-12 gap-4 md:gap-6">
      <div className="col-span-12 grid grid-cols-2 gap-4 md:gap-6">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
            <div className="flex items-center gap-2 md:gap-3">
              <div className={`flex size-10 shrink-0 md:size-12 items-center justify-center rounded-xl ${color}`}>
                <Icon className="size-6" />
              </div>
              <p className="whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{label}</p>
            </div>
            <p className="mt-3 text-title-sm font-bold text-gray-800 dark:text-white/90">{value}</p>
          </div>
        ))}
      </div>
      <div className="col-span-12 md:col-span-6">
        <TwoWeekSchedule today={today} events={events} birthdays={birthdays} />
      </div>
      <div className="col-span-12 md:col-span-6">
        <AttendRateChart rates={data.rates} />
      </div>
    </div>
  );
}
