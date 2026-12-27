// 코드관리 페이지. 마스터 목록과 선택한 마스터의 디테일을 서버에서 조회한다.
import { Metadata } from "next";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import CodeManager from "@/components/code/CodeManager";
import { loadError } from "@/lib/api";
import { authOptions } from "@/lib/auth";
import { isAdmin } from "@/lib/member";
import { getCode, listCodes } from "@/server/code";
import { CodeDetail, CodeMaster } from "@/types/types";

export const metadata: Metadata = { title: "코드관리" };

export const dynamic = "force-dynamic";

export default async function CodePage({
  searchParams,
}: {
  searchParams: Promise<{ cdField?: string }>;
}) {
  // 기본정보는 관리자만 볼 수 있다.
  const session = await getServerSession(authOptions);
  if (!session) redirect("/signin");
  if (!isAdmin(session.user.mngrSe)) redirect("/");

  const { cdField } = await searchParams;
  let masters: CodeMaster[] = [];
  let details: CodeDetail[] = [];
  let selected: string | undefined;
  let error = "";

  try {
    masters = await listCodes();
    masters.sort((a, b) => a.cdField.localeCompare(b.cdField));
    selected = masters.find((m) => m.cdField === cdField)?.cdField;
    if (selected) {
      details = (await getCode(selected)).codeDetail;
    }
  } catch (err) {
    error = loadError("코드를 불러오지 못했습니다.", err);
  }

  return (
    <div>
      <PageBreadcrumb pageTitle="코드관리" />
      {error && (
        <p className="mb-4 rounded-lg border border-error-500 px-4 py-3 text-sm text-error-500">
          {error}
        </p>
      )}
      <CodeManager masters={masters} details={details} selected={selected} />
    </div>
  );
}
