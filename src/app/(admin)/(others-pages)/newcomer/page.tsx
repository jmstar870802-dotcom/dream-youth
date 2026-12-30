// 새친구관리 페이지. 기준년에 등록한 학생의 주차별 출석을 서버에서 조회한다.
import { Metadata } from "next";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import NewcomerBoard from "@/components/newcomer/NewcomerBoard";
import { loadError } from "@/lib/api";
import { authOptions } from "@/lib/auth";
import { Option } from "@/lib/member";
import { buildNewcomers, NewcomerRow, yearRange } from "@/lib/newcomer";
import { listAttendsBetween } from "@/server/attend";
import { listClasses } from "@/server/class";
import { getCode } from "@/server/code";
import { listMembers } from "@/server/member";

export const metadata: Metadata = { title: "새친구관리" };

const SCHOOL_CODE = "A001";

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date());

export default async function NewcomerPage({ searchParams }: { searchParams: Promise<{ year?: string }> }) {
  // 학생 정보가 보이는 화면이므로 로그인한 사용자만 볼 수 있다.
  if (!(await getServerSession(authOptions))) redirect("/signin");

  const params = await searchParams;
  const now = today();
  let range = yearRange(params.year, now, []);
  let table: { dates: string[]; rows: NewcomerRow[] } = { dates: [], rows: [] };
  let options: { school: Option[]; class: Option[] } = { school: [], class: [] };
  let error = "";

  try {
    const [members, classes, schools] = await Promise.all([listMembers(), listClasses(), getCode(SCHOOL_CODE)]);
    // 연도 목록이 학생의 등록일에서 나오므로 학생을 먼저 읽고 출석을 조회한다.
    range = yearRange(params.year, now, members);
    const records = await listAttendsBetween(range.from, range.to);
    table = buildNewcomers(range.to, members, classes, records, range.from, now);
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
      <NewcomerBoard year={range.year} years={range.years} dates={table.dates} rows={table.rows} options={options} />
    </div>
  );
}
