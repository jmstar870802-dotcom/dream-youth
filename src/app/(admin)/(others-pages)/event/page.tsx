// 행사일정 페이지. 로그인한 사용자는 일정과 생일을 보고, 관리자는 일정을 등록·수정·삭제한다.
import { Metadata } from "next";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import EventCalendar from "@/components/event/EventCalendar";
import { loadError } from "@/lib/api";
import { authOptions } from "@/lib/auth";
import { Birthday, EventItem, listBirthdays } from "@/lib/event";
import { isAdmin } from "@/lib/member";
import { listEvents } from "@/server/event";
import { listMembers } from "@/server/member";

export const metadata: Metadata = { title: "행사일정" };

export default async function EventPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/signin");

  let events: EventItem[] = [];
  let birthdays: Birthday[] = [];
  let error = "";
  try {
    const [list, members] = await Promise.all([listEvents(), listMembers()]);
    events = list;
    birthdays = listBirthdays(members);
  } catch (err) {
    error = loadError("행사일정을 불러오지 못했습니다.", err);
  }

  return (
    <div>
      <PageBreadcrumb pageTitle="행사일정" />
      {error && <p className="mb-4 rounded-lg border border-error-500 px-4 py-3 text-sm text-error-500">{error}</p>}
      <EventCalendar events={events} birthdays={birthdays} canEdit={isAdmin(session.user.mngrSe)} />
    </div>
  );
}
