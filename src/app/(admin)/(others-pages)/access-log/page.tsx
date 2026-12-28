// 접속로그 페이지. 기간과 성명으로 로그인 이력을 서버에서 조회한다. 관리자만 볼 수 있다.
import { Metadata } from "next";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { browserLabel, kstDateTime, kstRange } from "@/lib/accessLog";
import { loadError } from "@/lib/api";
import { authOptions } from "@/lib/auth";
import { isAdmin } from "@/lib/member";
import { monthsBefore, todayKst } from "@/lib/point";
import { ACCESS_LOG_LIMIT, listAccessLogs } from "@/server/accessLog";

export const metadata: Metadata = { title: "접속로그" };

const ROLE_NAMES: Record<string, string> = { ADMIN: "관리자", T: "선생님", S: "학생" };
const headClass = "whitespace-nowrap bg-gray-200 px-4 py-3 text-center text-theme-sm font-medium text-gray-500 dark:bg-gray-800 dark:text-gray-400";
const cellClass = "whitespace-nowrap px-4 py-3 text-center text-theme-sm text-gray-700 dark:text-gray-300";
const inputClass = "h-11 rounded-lg border border-gray-300 bg-transparent px-3 text-sm text-gray-800 dark:border-gray-700 dark:text-white/90 dark:scheme-dark";

const isDate = (value?: string) => /^\d{4}-\d{2}-\d{2}$/.test(value ?? "") && !Number.isNaN(Date.parse(value!));

export default async function AccessLogPage({ searchParams }: { searchParams: Promise<{ from?: string; to?: string; name?: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/signin");
  if (!isAdmin(session.user.mngrSe)) redirect("/");

  const params = await searchParams;
  const today = todayKst();
  const from = isDate(params.from) ? params.from! : monthsBefore(today, 1);
  const to = isDate(params.to) ? params.to! : today;
  const name = typeof params.name === "string" ? params.name.trim() : "";

  let logs: Awaited<ReturnType<typeof listAccessLogs>> = [];
  let error = "";
  try {
    const range = kstRange(from, to);
    logs = await listAccessLogs(range.from, range.to, name);
  } catch (err) {
    error = loadError("접속로그를 불러오지 못했습니다.", err);
  }
  const shown = logs.slice(0, ACCESS_LOG_LIMIT);

  return (
    <div>
      <PageBreadcrumb pageTitle="접속로그" />
      {error && <p className="mb-4 rounded-lg border border-error-500 px-4 py-3 text-sm text-error-500">{error}</p>}
      <section className="space-y-3 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]">
        <form className="flex flex-wrap items-center gap-2 text-sm text-gray-700 dark:text-gray-400">
          <input type="date" name="from" defaultValue={from} aria-label="시작일" className={inputClass} />
          <span>~</span>
          <input type="date" name="to" defaultValue={to} aria-label="종료일" className={inputClass} />
          <input name="name" defaultValue={name} placeholder="성명" aria-label="성명" className={`${inputClass} w-32`} />
          <button type="submit" className="h-11 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white hover:bg-brand-600">조회</button>
        </form>
        {logs.length > ACCESS_LOG_LIMIT && (
          <p className="text-sm text-warning-600">최신 {ACCESS_LOG_LIMIT}건만 보여 줍니다. 기간이나 성명으로 좁혀 주세요.</p>
        )}
        <div className="max-h-[65svh] overflow-auto rounded-xl border border-gray-200 dark:border-gray-800">
          <Table>
            <TableHeader className="sticky top-0">
              <TableRow>
                {["접속일시", "성명", "구분", "결과", "접속 환경"].map((label) => (
                  <TableCell key={label} isHeader className={headClass}>{label}</TableCell>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
              {shown.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className={cellClass}>{kstDateTime(log.loginDate)}</TableCell>
                  <TableCell className={cellClass}>{log.userName}</TableCell>
                  <TableCell className={cellClass}>{log.mngrSe ? (ROLE_NAMES[log.mngrSe] ?? log.mngrSe) : "-"}</TableCell>
                  <TableCell className={`${cellClass} ${log.successYn === "Y" ? "" : "!text-error-500"}`}>{log.successYn === "Y" ? "성공" : "실패"}</TableCell>
                  <TableCell className={cellClass}>{browserLabel(log.userAgent)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {shown.length === 0 && <p className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">접속 기록이 없습니다.</p>}
        </div>
      </section>
    </div>
  );
}
