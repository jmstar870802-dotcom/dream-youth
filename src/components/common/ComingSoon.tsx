// 아직 만들지 않은 메뉴의 안내 화면
import PageBreadcrumb from "@/components/common/PageBreadCrumb";

export default function ComingSoon({ title }: { title: string }) {
  return (
    <div>
      <PageBreadcrumb pageTitle={title} />
      <div className="rounded-2xl border border-gray-200 bg-white px-5 py-16 text-center text-gray-500 dark:border-gray-800 dark:bg-white/[0.03] dark:text-gray-400">
        준비 중입니다.
      </div>
    </div>
  );
}
