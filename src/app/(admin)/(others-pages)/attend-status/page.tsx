// 출결현황 페이지. 선택한 날짜의 출석 학생과 미출석 학생을 서버에서 조회한다.
import { Metadata } from "next";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import AttendStatus from "@/components/attend/AttendStatus";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { loadError } from "@/lib/api";
import { CodeNames, splitAttendance, StatusRow } from "@/lib/attend";
import { authOptions } from "@/lib/auth";
import { lastSunday } from "@/lib/dashboard";
import { listAttends } from "@/server/attend";
import { listClasses } from "@/server/class";
import { getCodeNames } from "@/server/code";
import { listMembers } from "@/server/member";

export const metadata: Metadata = { title: "출결현황" };

export default async function AttendStatusPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  // 학생 정보가 보이는 화면이므로 로그인한 사용자만 볼 수 있다.
  if (!(await getServerSession(authOptions))) redirect("/signin");

  const params = await searchParams;
  const date = /^\d{4}-\d{2}-\d{2}$/.test(params.date ?? "") ? params.date! : lastSunday();
  let status: { present: StatusRow[]; absent: StatusRow[] } = { present: [], absent: [] };
  let error = "";

  try {
    const [members, classes, records, schools, grades] = await Promise.all([
      listMembers(),
      listClasses(),
      listAttends(date),
      getCodeNames("A001"),
      getCodeNames("A002"),
    ]);
    const names: CodeNames = { schools, grades };
    status = splitAttendance(date, members, classes, records, names);
  } catch (err) {
    error = loadError("출결 정보를 불러오지 못했습니다.", err);
  }

  return (
    <div>
      <PageBreadcrumb pageTitle="출결현황" />
      {error && (
        <p className="mb-4 rounded-lg border border-error-500 px-4 py-3 text-sm text-error-500">
          {error}
        </p>
      )}
      <AttendStatus date={date} present={status.present} absent={status.absent} />
    </div>
  );
}
