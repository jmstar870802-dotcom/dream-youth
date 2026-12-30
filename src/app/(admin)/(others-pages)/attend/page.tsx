// 출석관리 페이지. 선택한 날짜와 반의 학생 출석을 서버에서 조회한다.
import { Metadata } from "next";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import AttendManager from "@/components/attend/AttendManager";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { loadError } from "@/lib/api";
import { AttendStudent, isRegistered, studentLabel, teacherClassId } from "@/lib/attend";
import { authOptions } from "@/lib/auth";
import { lastSunday } from "@/lib/dashboard";
import { classTeachers } from "@/lib/member";
import { listAttends } from "@/server/attend";
import { listClasses } from "@/server/class";
import { getCodeNames } from "@/server/code";
import { listMembers } from "@/server/member";
import { Member } from "@/lib/member";

export const metadata: Metadata = { title: "출석체크" };

export default async function AttendPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; classId?: string }>;
}) {
  // 학생 정보가 보이는 화면이므로 로그인한 사용자만 볼 수 있다.
  const session = await getServerSession(authOptions);
  if (!session) redirect("/signin");
  const isTeacher = session.user.mngrSe === "T";

  const params = await searchParams;
  const date = /^\d{4}-\d{2}-\d{2}$/.test(params.date ?? "") ? params.date! : lastSunday();

  let classes: { classId: string; className: string; teachers: string }[] = [];
  let students: AttendStudent[] = [];
  let selected: string | undefined;
  let savedAt = "";
  let error = "";

  try {
    const [classList, members, records, schools, grades] = await Promise.all([
      listClasses(),
      listMembers(),
      listAttends(date),
      getCodeNames("A001"),
      getCodeNames("A002"),
    ]);
    const teachers = members
      .filter((m) => m.mngrSe === "T" && m.useYn === "Y")
      .sort((a, b) => a.userName.localeCompare(b.userName, "ko"))
      .map((m) => ({ value: String(m.id), label: m.userName, classId: m.class }));
    classes = classList
      .map(({ classId, className }) => ({
        classId,
        className,
        teachers: classTeachers(teachers, classId).names,
      }))
      .sort((a, b) => a.className.localeCompare(b.className, "ko", { numeric: true }));
    // 선생님은 담당 반만 남겨 주소로 다른 반을 지정해도 열리지 않게 한다.
    const fixedClassId = teacherClassId(session.user, members);
    if (fixedClassId !== null) classes = classes.filter((c) => c.classId === fixedClassId);
    // 고른 반이 없으면 명단이 바로 보이도록 그 날짜에 출석이 있는 반, 학생이 있는 반 순으로 고른다.
    const isMember = (m: Member, classId: string) => m.mngrSe === "S" && m.useYn === "Y" && m.class === classId;
    const hasStudents = (classId: string) => members.some((m) => isMember(m, classId) && isRegistered(m.registrDate, date));
    selected = (
      classes.find((c) => c.classId === params.classId) ??
      classes.find((c) => records.some((r) => r.classId === c.classId)) ??
      classes.find((c) => hasStudents(c.classId)) ??
      classes[0]
    )?.classId;

    if (selected) {
      const record = records.find((r) => r.classId === selected);
      const saved = new Map(record?.attendDetail.map((d) => [d.memberId, d]));
      savedAt = record ? (record.updateDate ?? record.insertDate) : "";
      // 이미 기록된 학생은 반을 옮겼거나 미사용이 되었어도 보여준다.
      students = members
        .filter((m) => isRegistered(m.registrDate, date) && (saved.has(m.id) || isMember(m, selected!)))
        .sort((a, b) => a.userName.localeCompare(b.userName, "ko"))
        .map((m) => ({
          memberId: m.id,
          name: studentLabel(m, { schools, grades }),
          attendYn: saved.get(m.id)?.attendYn === "Y" ? "Y" : "N",
          bigo: saved.get(m.id)?.bigo ?? "",
        }));
    }
  } catch (err) {
    error = loadError("출석 정보를 불러오지 못했습니다.", err);
  }

  return (
    <div className="max-md:-mx-2.5">
      <PageBreadcrumb pageTitle="출석체크" />
      {error && (
        <p className="mb-4 rounded-lg border border-error-500 px-4 py-3 text-sm text-error-500">
          {error}
        </p>
      )}
      <AttendManager date={date} classes={classes} selected={error ? undefined : selected} students={students} savedAt={savedAt} isClassFixed={isTeacher} />
    </div>
  );
}
