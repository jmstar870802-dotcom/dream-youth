// 포인트관리 페이지. 기간의 포인트 기록을 학생 정보와 합쳐 조회한다.
import { Metadata } from "next";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import PointManager from "@/components/point/PointManager";
import { loadError } from "@/lib/api";
import { teacherClassId } from "@/lib/attend";
import { authOptions } from "@/lib/auth";
import { Option } from "@/lib/member";
import { monthsBefore, POINT_CODE, PointRow, PointKind, pointRows, todayKst } from "@/lib/point";
import { listClasses } from "@/server/class";
import { getCode } from "@/server/code";
import { listMembers } from "@/server/member";
import { listPoints } from "@/server/point";

export const metadata: Metadata = { title: "포인트관리" };

const isDate = (value?: string) => /^\d{4}-\d{2}-\d{2}$/.test(value ?? "");

export default async function PointPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string; classId?: string; name?: string }>;
}) {
  // 학생 정보가 보이는 화면이므로 로그인한 사용자만 볼 수 있다.
  const session = await getServerSession(authOptions);
  if (!session) redirect("/signin");

  const params = await searchParams;
  const today = todayKst();
  const filter = {
    from: isDate(params.from) ? params.from! : monthsBefore(today, 3),
    to: isDate(params.to) ? params.to! : today,
    classId: typeof params.classId === "string" ? params.classId : "",
    name: typeof params.name === "string" ? params.name : "",
  };
  const isTeacher = session.user.mngrSe === "T";

  let rows: PointRow[] = [];
  let classes: Option[] = [];
  let students: Option[] = [];
  let kinds: PointKind[] = [];
  let error = "";

  // 코드가 등록되어 있지 않아도 화면은 열리고, 코드 값이 그대로 보인다.
  const codes = (cdField: string) =>
    getCode(cdField).then(
      (c) => c.codeDetail.map((d) => ({ value: d.cdSysDef, label: d.nmSysDef, conn: d.cdConn1 ?? "" })),
      () => [] as PointKind[],
    );
  const toNames = (options: Option[]) => Object.fromEntries(options.map((o) => [o.value, o.label]));

  try {
    const [points, members, classList, schools, grades, kindList] = await Promise.all([
      listPoints(filter.from, filter.to),
      listMembers(),
      listClasses(),
      codes("A001"),
      codes("A002"),
      codes(POINT_CODE),
    ]);
    const fixedClassId = teacherClassId(session.user, members);
    kinds = kindList;
    classes = classList.map((c) => ({ value: c.classId, label: c.className }));
    const names = { classes: toNames(classes), grades: toNames(grades), schools: toNames(schools), kinds: toNames(kinds) };
    const studentList = members.filter((m) => m.mngrSe === "S");
    rows = pointRows(points, studentList, names, { classId: filter.classId, name: filter.name, fixedClassId });

    // 입력 대상은 사용 중인 학생이고, 수정할 수 있도록 조회된 학생도 포함한다.
    const listed = new Set(rows.map((r) => r.userId));
    students = studentList
      .filter((m) => (m.useYn === "Y" || listed.has(m.id)) && (fixedClassId === null || (fixedClassId !== "" && m.class === fixedClassId)))
      .sort((a, b) => a.userName.localeCompare(b.userName, "ko"))
      .map((m) => {
        const detail = [names.classes[m.class ?? ""], names.grades[m.grade ?? ""]].filter(Boolean).join(" · ");
        return { value: String(m.id), label: detail ? `${m.userName} (${detail})` : m.userName };
      });
  } catch (err) {
    error = loadError("포인트 정보를 불러오지 못했습니다.", err);
  }

  return (
    <div className="max-md:-mx-2.5">
      <PageBreadcrumb pageTitle="포인트관리" />
      {error && (
        <p className="mb-4 rounded-lg border border-error-500 px-4 py-3 text-sm text-error-500">
          {error}
        </p>
      )}
      <PointManager
        key={JSON.stringify(filter)}
        filter={filter}
        today={today}
        rows={rows}
        classes={classes}
        students={students}
        kinds={kinds}
        isClassFixed={isTeacher}
      />
    </div>
  );
}
