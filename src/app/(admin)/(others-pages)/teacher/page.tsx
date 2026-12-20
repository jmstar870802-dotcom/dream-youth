// 선생님관리 페이지. 선생님 목록과 선택 항목을 서버에서 조회한다.
import { Metadata } from "next";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import MemberManager from "@/components/member/MemberManager";
import { loadMemberPage } from "@/lib/memberPage";

export const metadata: Metadata = { title: "선생님관리" };

export default async function TeacherPage() {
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
