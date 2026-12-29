// 대시보드의 주간 출석 막대 차트와 출석률 게이지(중등부·고등부 학년별 보기)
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
const DEPARTMENTS = [["중등부", "중학교"], ["고등부", "고등학교"]] as const; // 버튼 이름, 출석률 항목 이름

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
  const [opened, setOpened] = useState<string | null>(null); // 학년별로 펼친 부서. 다시 누르면 닫는다.
  const grades = rates.find((r) => r.label === opened)?.grades;
  const options: ApexOptions = {
    colors: ["#465fff"],
    chart: { fontFamily: "Outfit, sans-serif", type: "radialBar", sparkline: { enabled: true } },
    plotOptions: {
      radialBar: {
        startAngle: -90,
        endAngle: 90,
        hollow: { size: "75%" },
        track: { background: "rgba(152,162,179,0.25)" },
        dataLabels: {
          name: { show: false },
          value: { fontSize: "36px", fontWeight: "600", offsetY: -10, color: "#465fff", formatter: (value) => `${value}%` },
        },
      },
    },
    stroke: { lineCap: "round" },
  };

  return (
    <div className={boxClass}>
      <h3 className={titleClass}>이번 주 출석현황</h3>
      <div className="mt-4 grid grid-cols-1 gap-2 xl:grid-cols-2">
        {rates.map(({ label, present, total, rate }) => (
          <div key={label} className="text-center">
            <p className="text-gray-800 dark:text-white/90">{label}</p>
            <ReactApexChart options={options} series={[rate]} type="radialBar" height={300} />
            <p className="text-sm text-gray-500 dark:text-gray-400">{present}/{total}명</p>
          </div>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        {DEPARTMENTS.map(([name, label]) => (
          <Button key={name} size="sm" buttonType="button" variant={opened === label ? "primary" : "outline"} onClick={() => setOpened(opened === label ? null : label)}>
            {name}
          </Button>
        ))}
      </div>
      {grades && (grades.length > 0 ? <GradeBars grades={grades} /> : <p className="py-6 text-center text-sm text-gray-500 dark:text-gray-400">학년별 출석 정보가 없습니다.</p>)}
    </div>
  );
}
