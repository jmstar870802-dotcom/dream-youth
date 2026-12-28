// 선생님·학생(Member) 저장·삭제 server action
"use server";
import { randomUUID } from "crypto";
import { fail, runAction, runAdminAction } from "@/lib/api";
import { isValidDate, MEMBER_FIELDS, MemberRole, ROLE_PATH } from "@/lib/member";
import { createMember, deleteMember, updateMember } from "@/server/member";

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

  const path = ROLE_PATH[role];
  const run = role === "T" ? runAdminAction : runAction;
  if (id !== undefined) {
    return run(path, (updateId) => updateMember(Number(id), { ...data, updateId }));
  }

  // 로그인 아이디는 성명, 암호는 생년월일 8자리. 생년월일이 없으면 로그인할 수 없는 임의의 암호를 넣는다.
  return run(path, (insertId) =>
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
  const run = role === "T" ? runAdminAction : runAction;
  return run(ROLE_PATH[role], () => deleteMember(Number(id)));
}
