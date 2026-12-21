// 새친구관리 페이지. 등록일이 기준일자 6개월 안인 학생의 주차별 출석을 서버에서 조회한다.
import { Metadata } from "next";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import NewcomerBoard from "@/components/newcomer/NewcomerBoard";
import { loadError } from "@/lib/api";
import { authOptions } from "@/lib/auth";
import { Option } from "@/lib/member";
import { buildNewcomers, monthsBefore, NewcomerRow } from "@/lib/newcomer";
import { listAttendsBetween } from "@/server/attend";
import { listClasses } from "@/server/class";
import { getCode } from "@/server/code";
import { listMembers } from "@/server/member";

export const metadata: Metadata = { title: "새친구관리" };

const SCHOOL_CODE = "A001";

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date());

export default async function NewcomerPage({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  // 학생 정보가 보이는 화면이므로 로그인한 사용자만 볼 수 있다.
  if (!(await getServerSession(authOptions))) redirect("/signin");

  const params = await searchParams;
  const date = /^\d{4}-\d{2}-\d{2}$/.test(params.date ?? "") ? params.date! : today();
  let table: { dates: string[]; rows: NewcomerRow[] } = { dates: [], rows: [] };
  let options: { school: Option[]; class: Option[] } = { school: [], class: [] };
  let error = "";

  try {
    const [members, classes, schools, records] = await Promise.all([
      listMembers(),
      listClasses(),
      getCode(SCHOOL_CODE),
      listAttendsBetween(monthsBefore(date, 6), date),
    ]);
    table = buildNewcomers(date, members, classes, records);
    options = {
      school: schools.codeDetail.map((d) => ({ value: d.cdSysDef, label: d.nmSysDef })),
      class: classes.map((c) => ({ value: c.classId, label: c.className })),
    };
  } catch (err) {
    error = loadError("새친구 정보를 불러오지 못했습니다.", err);
  }

  return (
    <div>
      <PageBreadcrumb pageTitle="새친구관리" />
      {error && (
        <p className="mb-4 rounded-lg border border-error-500 px-4 py-3 text-sm text-error-500">
          {error}
        </p>
      )}
      <NewcomerBoard date={date} dates={table.dates} rows={table.rows} options={options} />
    </div>
  );
}
