// 출석현황의 학년별 출석 막대. 학년마다 출석/등록 인원을 막대로 보여 준다.
import type { GradeCount } from "@/lib/dashboard";

// 학년마다 출석/등록 인원을 막대로 그린다.
export function GradeBars({ grades }: { grades: GradeCount[] }) {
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
