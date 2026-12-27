// 반코드관리 페이지. 반정보 목록을 서버에서 조회한다.
import { Metadata } from "next";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ClassManager from "@/components/class/ClassManager";
import { loadError } from "@/lib/api";
import { authOptions } from "@/lib/auth";
import { isAdmin } from "@/lib/member";
import { listClasses } from "@/server/class";
import { ClassInfo } from "@/types/types";

export const metadata: Metadata = { title: "반코드관리" };
export const dynamic = "force-dynamic";

export default async function ClassPage() {
  // 기본정보는 관리자만 볼 수 있다.
  const session = await getServerSession(authOptions);
  if (!session) redirect("/signin");
  if (!isAdmin(session.user.mngrSe)) redirect("/");

  let classes: ClassInfo[] = [];
  let error = "";

  try {
    classes = await listClasses();
  } catch (err) {
    error = loadError("반정보를 불러오지 못했습니다.", err);
  }

  return (
    <div>
      <PageBreadcrumb pageTitle="반코드관리" />
      {error && (
        <p className="mb-4 rounded-lg border border-error-500 px-4 py-3 text-sm text-error-500">
          {error}
        </p>
      )}
      <ClassManager classes={classes} />
    </div>
  );
}
