// 코드관리 페이지. 마스터 목록과 선택한 마스터의 디테일을 서버에서 조회한다.
import { Metadata } from "next";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import CodeManager from "@/components/code/CodeManager";
import { loadError } from "@/lib/api";
import { getCode, listCodes } from "@/server/code";
import { CodeDetail, CodeMaster } from "@/types/types";

export const metadata: Metadata = { title: "코드관리" };

export const dynamic = "force-dynamic";

export default async function CodePage({
  searchParams,
}: {
  searchParams: Promise<{ cdField?: string }>;
}) {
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
