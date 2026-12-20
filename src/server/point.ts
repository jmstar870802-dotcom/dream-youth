// 포인트 조회와 저장
import "server-only";
import { db } from "@/server/db";
import { PointRecord } from "@/lib/point";

type PointInput = Omit<PointRecord, "id">;

export const listPoints = (from: string, to: string) =>
  db.pointMgt.findMany({
    where: { pointDate: { gte: from, lte: to } },
    orderBy: [{ pointDate: "desc" }, { id: "desc" }],
  });

export const getPoint = (id: number) => db.pointMgt.findUnique({ where: { id } });

export const createPoint = (data: PointInput, userId: string) =>
  db.pointMgt.create({ data: { ...data, insertId: userId, insertDate: new Date().toISOString() } });

export const updatePoint = (id: number, data: PointInput, userId: string) =>
  db.pointMgt.update({ where: { id }, data: { ...data, updateId: userId, updateDate: new Date().toISOString() } });

export const deletePoint = (id: number) => db.pointMgt.delete({ where: { id } });

// 학생 id별 전체 기간 포인트 합계
export async function sumPoints(): Promise<Record<number, number>> {
  const sums = await db.pointMgt.groupBy({ by: ["userId"], _sum: { point: true } });
  return Object.fromEntries(sums.map((s) => [s.userId, s._sum.point ?? 0]));
}
