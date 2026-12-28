// 선생님·학생(Member) 저장·삭제 server action
"use server";
import { randomUUID } from "crypto";
import { getServerSession } from "next-auth";
import { fail, runAction } from "@/lib/api";
import { authOptions } from "@/lib/auth";
import { isAdmin, isValidDate, MEMBER_FIELDS, MemberRole, ROLE_PATH } from "@/lib/member";
import { createMember, deleteMember, listMembers, updateMember } from "@/server/member";

// 관리자가 아니면 학생만 만들고 고치고 지울 수 있다. action은 임의의 값으로 호출할 수 있어 대상의 구분을 DB에서 확인한다.
async function denyNonStudent(role: MemberRole, id?: number) {
  const user = (await getServerSession(authOptions))?.user;
  if (!user || isAdmin(user.mngrSe)) return null; // 로그인 여부는 runAction이 확인한다.
  const denied = fail("관리자만 사용할 수 있습니다.");
  if (role !== "S") return denied;
  if (id === undefined) return null;
  try {
    const target = (await listMembers()).find((m) => m.id === Number(id));
    return target && target.mngrSe !== "S" ? denied : null;
  } catch (err) {
    console.error(err);
    return fail("대상 회원을 확인하지 못했습니다.");
  }
}

export async function saveMemberAction(
  role: MemberRole,
  id: number | undefined,
  values: Record<string, string>,
) {
  // 화면에 있는 항목만 보낸다.
  const data: Record<string, string> = {};
  for (const { key } of MEMBER_FIELDS[role]) {
    data[key] = (values[key] ?? "").trim();
  }
  if (!data.userName) return fail("성명을 입력하세요.");
  for (const { key, label, type } of MEMBER_FIELDS[role]) {
    if (type === "dateText" && !isValidDate(data[key])) return fail(`${label}을(를) 올바른 날짜(YYYY-MM-DD)로 입력하세요.`);
  }

  const denied = await denyNonStudent(role, id);
  if (denied) return denied;

  const path = ROLE_PATH[role];
  if (id !== undefined) {
    return runAction(path, (updateId) => updateMember(Number(id), { ...data, updateId }));
  }

  // 로그인 아이디는 성명, 암호는 생년월일 8자리. 생년월일이 없으면 로그인할 수 없는 임의의 암호를 넣는다.
  return runAction(path, (insertId) =>
    createMember({
      birthday: "",
      ...data,
      userName: data.userName,
      mngrSe: role,
      userId: data.userName,
      password: data.birthday?.replace(/\D/g, "") || randomUUID(),
      insertId,
    }),
  );
}

export async function deleteMemberAction(role: MemberRole, id: number) {
  return (await denyNonStudent(role, id)) ?? runAction(ROLE_PATH[role], () => deleteMember(Number(id)));
}
