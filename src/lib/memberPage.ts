// 선생님관리·학생관리 페이지가 함께 쓰는 서버 조회 함수
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { loadError } from "@/lib/api";
import { listClasses } from "@/server/class";
import { getCode } from "@/server/code";
import { listMembers } from "@/server/member";
import { sumPoints } from "@/server/point";
import { teacherClassId } from "@/lib/attend";
import { authOptions } from "@/lib/auth";
import { GENDER_OPTIONS, Member, MemberFieldKey, MemberRole, Option, USE_OPTIONS } from "@/lib/member";

const SCHOOL_CODE = "A001";
const GRADE_CODE = "A002";

export async function loadMemberPage(role: MemberRole) {
  // 개인정보 화면이므로 로그인한 사용자만 볼 수 있다.
  const session = await getServerSession(authOptions);
  if (!session) redirect("/signin");

  let members: Member[] = [];
  let options: Partial<Record<MemberFieldKey, Option[]>> = {};
  let points: Record<number, number> = {};
  let error = "";

  const getCodes = async (cdField: string) => {
    const master = await getCode(cdField);
    return master.codeDetail.map((d) => ({ value: d.cdSysDef, label: d.nmSysDef }));
  };

  try {
    const [all, classes, schools, grades, sums] = await Promise.all([
      listMembers(),
      listClasses(),
      role === "S" ? getCodes(SCHOOL_CODE) : [],
      role === "S" ? getCodes(GRADE_CODE) : [],
      role === "S" ? sumPoints() : {},
    ]);
    const safe: Member[] = all;
    safe.sort((a, b) => a.userName.localeCompare(b.userName, "ko"));
    // 선생님이 학생관리를 열면 담당 반의 학생만 보여 준다. 담당 반이 없으면 아무도 보이지 않는다.
    const fixedClassId = role === "S" ? teacherClassId(session.user, all) : null;
    members = safe.filter((m) => m.mngrSe === role && (fixedClassId === null || (fixedClassId !== "" && m.class === fixedClassId)));
    points = sums;
    options = {
      class: classes.map((c) => ({ value: c.classId, label: c.className })),
      school: schools,
      grade: grades,
      teacher: safe
        .filter((m) => m.mngrSe === "T" && m.useYn === "Y")
        .map((m) => ({ value: String(m.id), label: m.userName, classId: m.class })),
      useYn: USE_OPTIONS,
      gender: GENDER_OPTIONS,
    };
  } catch (err) {
    error = loadError("정보를 불러오지 못했습니다.", err);
  }

  return { members, options, points, error };
}
