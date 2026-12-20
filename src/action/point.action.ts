// 포인트 저장·삭제 server action
"use server";
import { getServerSession } from "next-auth";
import { ActionResult, fail, runAction } from "@/lib/api";
import { teacherClassId } from "@/lib/attend";
import { authOptions } from "@/lib/auth";
import { listMembers } from "@/server/member";
import { createPoint, deletePoint, getPoint, updatePoint } from "@/server/point";

// 선생님은 담당 반 학생의 기록만 다룰 수 있다. 문제가 있으면 안내 문구를 돌려준다.
async function check(studentId: number | undefined, recordId: number | undefined): Promise<ActionResult | null> {
  const user = (await getServerSession(authOptions))?.user;
  if (!user?.userId) return fail("로그인 정보가 없습니다. 다시 로그인해 주세요.");

  try {
    const members = await listMembers();
    const students = new Map(members.filter((m) => m.mngrSe === "S").map((m) => [m.id, m]));
    if (studentId !== undefined && !students.has(studentId)) return fail("학생을 선택하세요.");

    const classId = teacherClassId(user, members);
    if (classId === null) return null;
    const ids = studentId === undefined ? [] : [studentId];
    if (recordId !== undefined) ids.push((await getPoint(recordId))?.userId ?? 0);
    const allowed = classId !== "" && ids.every((id) => students.get(id)?.class === classId);
    return allowed ? null : fail("담당 반 학생의 포인트만 처리할 수 있습니다.");
  } catch (err) {
    console.error(err);
    return fail("담당 반을 확인하지 못했습니다.");
  }
}

export async function savePointAction(input: {
  id?: number;
  userId: number;
  pointDate: string;
  pointSe: string;
  point: number;
}) {
  const { id, userId, pointDate, pointSe, point } = input;
  if (!Number.isInteger(userId) || userId <= 0) return fail("학생을 선택하세요.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(pointDate)) return fail("포인트 일자를 입력하세요.");
  if (typeof pointSe !== "string" || !pointSe) return fail("포인트 구분을 선택하세요.");
  if (!Number.isInteger(point) || point === 0 || Math.abs(point) > 1_000_000) {
    return fail("포인트는 0이 아닌 정수로 입력하세요.");
  }
  if (id !== undefined && !Number.isInteger(id)) return fail("저장할 값이 올바르지 않습니다.");

  const denied = await check(userId, id);
  if (denied) return denied;

  const data = { userId, pointDate, pointSe, point };
  return runAction("/point", (writer) =>
    id === undefined ? createPoint(data, writer) : updatePoint(id, data, writer),
  );
}

export async function deletePointAction(id: number) {
  const denied = await check(undefined, Number(id));
  if (denied) return denied;
  return runAction("/point", () => deletePoint(Number(id)));
}
