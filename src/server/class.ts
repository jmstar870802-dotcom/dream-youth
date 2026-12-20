// 반정보 조회와 저장
import "server-only";
import { db } from "@/server/db";
import { withIsoDates } from "@/server/dates";
import { ClassInfo } from "@/types/types";

export async function listClasses(): Promise<ClassInfo[]> {
  return (await db.classInfo.findMany({ orderBy: { classId: "asc" } })).map(withIsoDates);
}

export const createClass = (data: { classId: string; className: string; insertId: string }) =>
  db.classInfo.create({ data });

export const updateClass = (classId: string, data: { className: string; updateId: string }) =>
  db.classInfo.update({ where: { classId }, data });

export const deleteClass = (classId: string) => db.classInfo.delete({ where: { classId } });
