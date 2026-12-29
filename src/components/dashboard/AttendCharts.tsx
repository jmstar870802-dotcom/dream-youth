// 대시보드의 주간 출석 막대 차트와 중등부·고등부 출석현황(학년별 보기)
"use client";
import { ApexOptions } from "apexcharts";
import dynamic from "next/dynamic";
import { useState } from "react";
import Button from "@/components/ui/button/Button";
import type { DashboardData } from "@/lib/dashboard";
import { GradeBars } from "./GradeAttend";

const ReactApexChart = dynamic(() => import("react-apexcharts"), { ssr: false });

const boxClass = "h-full overflow-hidden rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] sm:p-6";
const titleClass = "text-lg font-semibold text-gray-800 dark:text-white/90";
const axisColor = "#98a2b3"; // 라이트·다크 모두에서 읽히는 회색
const DEPARTMENTS = [["중등부", "중학교"], ["고등부", "고등학교"]] as const; // 버튼 이름, 출석 인원 항목 이름

export function WeeklyAttendChart({ weeks }: { weeks: { label: string; count: number }[] }) {
  const options: ApexOptions = {
    colors: ["#465fff"],
    chart: { fontFamily: "Outfit, sans-serif", type: "bar", toolbar: { show: false } },
    plotOptions: { bar: { columnWidth: "39%", borderRadius: 5, borderRadiusApplication: "end" } },
    dataLabels: { enabled: false },
    xaxis: {
      categories: weeks.map((w) => w.label),
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { style: { colors: axisColor } },
    },
    yaxis: { labels: { style: { colors: axisColor } } },
    grid: { borderColor: "rgba(152,162,179,0.2)" },
    tooltip: { y: { formatter: (value) => `${value}명` } },
  };

  return (
    <div className={boxClass}>
      <h3 className={titleClass}>주간 출석 현황</h3>
      <ReactApexChart options={options} series={[{ name: "출석", data: weeks.map((w) => w.count) }]} type="bar" height={260} />
    </div>
  );
}

export function AttendRateChart({ rates }: { rates: DashboardData["rates"] }) {
  const [opened, setOpened] = useState<string | null>("중학교"); // 학년별로 펼친 부서. 처음에는 중등부이고, 다시 누르면 닫는다.
  const grades = rates.find((r) => r.label === opened)?.grades;
  return (
    <div className={boxClass}>
      <h3 className={titleClass}>이번 주 출석현황</h3>
      <div className="mt-4 flex flex-wrap gap-2">
        {DEPARTMENTS.map(([name, label]) => {
          const { present = 0, total = 0 } = rates.find((r) => r.label === label) ?? {};
          return (
            <Button key={name} className="flex-1 whitespace-nowrap !text-[15.5pt]" size="sm" buttonType="button" variant={opened === label ? "primary" : "outline"} onClick={() => setOpened(opened === label ? null : label)}>
              {name} {present}/{total}
            </Button>
          );
        })}
      </div>
      {grades && (grades.length > 0 ? <GradeBars grades={grades} /> : <p className="py-6 text-center text-sm text-gray-500 dark:text-gray-400">학년별 출석 정보가 없습니다.</p>)}
    </div>
  );
}
