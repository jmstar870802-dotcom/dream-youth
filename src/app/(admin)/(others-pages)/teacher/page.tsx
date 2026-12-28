// 선생님관리 페이지. 선생님 목록과 선택 항목을 서버에서 조회한다.
import { Metadata } from "next";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import MemberManager from "@/components/member/MemberManager";
import { authOptions } from "@/lib/auth";
import { isAdmin } from "@/lib/member";
import { loadMemberPage } from "@/lib/memberPage";

export const metadata: Metadata = { title: "선생님관리" };

export default async function TeacherPage() {
  // 선생님관리는 관리자만 볼 수 있다.
  const session = await getServerSession(authOptions);
  if (!session) redirect("/signin");
  if (!isAdmin(session.user.mngrSe)) redirect("/");

  const { members, options, error } = await loadMemberPage("T");

  return (
    <div>
      <PageBreadcrumb pageTitle="선생님관리" />
      {error && (
        <p className="mb-4 rounded-lg border border-error-500 px-4 py-3 text-sm text-error-500">
          {error}
        </p>
      )}
      <MemberManager role="T" title="선생님" members={members} options={options} />
    </div>
  );
}
