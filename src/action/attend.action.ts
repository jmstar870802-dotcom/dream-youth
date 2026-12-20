// 출석(attend) 저장 server action
"use server";
import { getServerSession } from "next-auth";
import { fail, runAction } from "@/lib/api";
import { AttendEntry, teacherClassId } from "@/lib/attend";
import { authOptions } from "@/lib/auth";
import { saveAttend } from "@/server/attend";
import { listMembers } from "@/server/member";

export async function saveAttendAction(
  classId: string,
  attendDate: string,
  entries: AttendEntry[],
) {
  if (typeof classId !== "string" || !classId || !/^\d{4}-\d{2}-\d{2}$/.test(attendDate)) return fail("출석일자와 반을 선택하세요.");
  if (entries.length === 0) return fail("저장할 학생이 없습니다.");
  // action은 누구나 임의의 값으로 호출할 수 있어 저장 전에 형식을 확인한다.
  const valid = entries.every(
    ({ memberId, attendYn, bigo }) =>
      Number.isInteger(memberId) && (attendYn === "Y" || attendYn === "N") && typeof bigo === "string",
  );
  if (!valid) return fail("저장할 값이 올바르지 않습니다.");
  const attendDetail = entries.map(({ memberId, attendYn, bigo }) => ({ memberId, attendYn, bigo: bigo.trim() }));

  const user = (await getServerSession(authOptions))?.user;
  if (user?.mngrSe === "T") {
    try {
      if (teacherClassId(user, await listMembers()) !== classId) return fail("담당 반의 출석만 저장할 수 있습니다.");
    } catch (err) {
      console.error(err);
      return fail("담당 반을 확인하지 못했습니다.");
    }
  }

  let pointMissing = false;
  const result = await runAction("/attend", async (userId) => {
    pointMissing = !!(await saveAttend(classId, attendDate, attendDetail, userId))?.pointMissing;
  });
  if (!result.status || !pointMissing) return result;
  return { status: true, error: "출석은 저장했습니다. 코드관리 A003의 출석(A1) 코드연결1에 점수가 없어 포인트는 넣지 않았습니다." };
}
