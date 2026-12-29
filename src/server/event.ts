// 행사일정 조회와 저장
import "server-only";
import type { EventInput, EventItem } from "@/lib/event";
import { db } from "@/server/db";

export const listEvents = (): Promise<EventItem[]> =>
  db.eventSchedule.findMany({
    select: { id: true, title: true, startDate: true, endDate: true, color: true },
    orderBy: [{ startDate: "asc" }, { id: "asc" }],
  });

export const createEvent = (data: EventInput, userId: string) =>
  db.eventSchedule.create({ data: { ...data, insertId: userId, insertDate: new Date().toISOString() } });

export const updateEvent = (id: number, data: EventInput, userId: string) =>
  db.eventSchedule.update({ where: { id }, data: { ...data, updateId: userId, updateDate: new Date().toISOString() } });

export const deleteEvent = (id: number) => db.eventSchedule.delete({ where: { id } });
