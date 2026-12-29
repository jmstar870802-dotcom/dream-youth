// 행사일정 저장·삭제 server action. 관리자만 실행할 수 있다.
"use server";
import { fail, runAdminAction } from "@/lib/api";
import { EventInput, validateEvent } from "@/lib/event";
import { createEvent, deleteEvent, updateEvent } from "@/server/event";

export async function saveEventAction({ id, title, startDate, endDate, color }: EventInput & { id?: number }) {
  const data = { title: title.trim(), startDate, endDate, color };
  const error = validateEvent(data);
  if (error) return fail(error);

  return runAdminAction("/event", (userId) => (id ? updateEvent(id, data, userId) : createEvent(data, userId)));
}

export async function deleteEventAction(id: number) {
  return runAdminAction("/event", () => deleteEvent(id));
}
