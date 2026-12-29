// 대시보드의 학년별 출석 현황. 학년마다 출석/등록 인원을 막대로 보여 준다.
import type { DashboardData } from "@/lib/dashboard";

// 학년마다 출석/등록 인원을 막대로 그린다.
export function GradeBars({ grades }: { grades: DashboardData["grades"] }) {
  return (
    <ul className="mt-4 space-y-4">
      {grades.map(({ label, present, total }) => (
        <li key={label}>
          <div className="flex items-baseline justify-between text-gray-800 dark:text-white/90">
            <span>{label}</span>
            <span>{present}/{total}명</span>
          </div>
          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-gray-100 dark:bg-white/10">
            <div className="h-full rounded-full bg-brand-500" style={{ width: `${(present / total) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function GradeAttend({ grades }: { grades: DashboardData["grades"] }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] sm:p-6">
      <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">학년별 출석 현황</h3>
      {grades.length === 0 ? (
        <p className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">학년별 출석 정보가 없습니다.</p>
      ) : (
        <GradeBars grades={grades} />
      )}
    </div>
  );
}
