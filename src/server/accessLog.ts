// 접속로그(로그인 이력) 저장과 조회
import "server-only";
import { db } from "@/server/db";

export const ACCESS_LOG_LIMIT = 500;

export async function recordLogin(data: { userName: string; mngrSe: string | null; successYn: "Y" | "N"; userAgent: string | null }) {
  await db.accessLog.create({ data: { ...data, loginDate: new Date().toISOString() }, select: { id: true } });
}

// 최신순. 제한을 넘었는지 알 수 있도록 한 건을 더 읽는다.
export const listAccessLogs = (from: string, to: string, name: string) =>
  db.accessLog.findMany({
    where: { loginDate: { gte: from, lte: to }, ...(name && { userName: { contains: name } }) },
    orderBy: [{ loginDate: "desc" }, { id: "desc" }],
    take: ACCESS_LOG_LIMIT + 1,
  });
