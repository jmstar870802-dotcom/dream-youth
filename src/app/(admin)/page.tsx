// 첫 화면. 로그인한 사용자에게 주일 예배 현황을 보여 준다.
import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import AttendSummary from "@/components/dashboard/AttendSummary";
import { authOptions } from "@/lib/auth";

export const metadata: Metadata = { title: "DREAM YOUTH" };

export default async function HomePage() {
  // 서버에서 세션 확인 후 즉시 이동
  if (!(await getServerSession(authOptions))) redirect("/signin");

  return <AttendSummary />;
}
