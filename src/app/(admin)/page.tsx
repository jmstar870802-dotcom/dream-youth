// 첫 화면. 로그인한 사용자에게 가장 최근 주일의 예배 현황을 DB에서 조회해 보여 준다.
import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import AttendSummary from "@/components/dashboard/AttendSummary";
import { loadError } from "@/lib/api";
import { authOptions } from "@/lib/auth";
import { buildDashboard, DashboardData, lastSunday } from "@/lib/dashboard";
import { Birthday, EventItem, listBirthdays } from "@/lib/event";
import { listAttendsBetween } from "@/server/attend";
import { listClasses } from "@/server/class";
import { getCode } from "@/server/code";
import { listEvents } from "@/server/event";
import { listMembers } from "@/server/member";

export const metadata: Metadata = { title: "DREAM YOUTH" };

export default async function HomePage() {
  // 서버에서 세션 확인 후 즉시 이동
  if (!(await getServerSession(authOptions))) redirect("/signin");

  const base = lastSunday();
  let data: DashboardData = buildDashboard(base, [], [], []);
  let events: EventItem[] = [];
  let birthdays: Birthday[] = [];
  let error = "";

  try {
    const [members, classes, records, schools, eventList] = await Promise.all([
      listMembers(),
      listClasses(),
      listAttendsBetween(base, base),
      getCode("A001").then((c) => c.codeDetail, () => []),
      listEvents(),
    ]);
    data = buildDashboard(base, members, classes, records, schools);
    events = eventList;
    birthdays = listBirthdays(members);
  } catch (err) {
    error = loadError("통계를 불러오지 못했습니다.", err);
  }

  return (
    <div>
      {error && (
        <p className="mb-4 rounded-lg border border-error-500 px-4 py-3 text-sm text-error-500">
          {error}
        </p>
      )}
      <AttendSummary data={data} today={new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date())} events={events} birthdays={birthdays} />
    </div>
  );
}
