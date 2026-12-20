// 회원 로그인·조회·저장. 암호는 어떤 결과에도 담지 않는다.
import "server-only";
import { db } from "@/server/db";
import { Prisma } from "@/generated/prisma/client";
import { Member } from "@/lib/member";

const omit = { password: true } as const;

export async function login(userId: string, password: string): Promise<Member | null> {
  // 값이 비면 Prisma가 조건을 빼고 조회해 아무 회원이나 로그인되므로 먼저 거른다.
  if (typeof userId !== "string" || typeof password !== "string" || !userId || !password) return null;
  return db.member.findFirst({ where: { userId, password }, omit });
}

export async function listMembers(): Promise<Member[]> {
  return db.member.findMany({ omit });
}

export async function createMember(data: Omit<Prisma.MemberCreateInput, "insertDate" | "updateDate">) {
  const now = new Date().toISOString();
  await db.member.create({ data: { ...data, insertDate: now, updateDate: now }, select: { id: true } });
}

export async function updateMember(id: number, data: Prisma.MemberUpdateInput) {
  await db.member.update({
    where: { id },
    data: { ...data, updateDate: new Date().toISOString() },
    select: { id: true },
  });
}

export async function deleteMember(id: number) {
  await db.member.delete({ where: { id }, select: { id: true } });
}
