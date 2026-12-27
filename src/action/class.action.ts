// 반코드관리 저장·삭제 server action
"use server";
import { fail, runAdminAction, validate } from "@/lib/api";
import { createClass, deleteClass, updateClass } from "@/server/class";

export async function saveClassAction(input: {
  isNew: boolean;
  classId: string;
  className: string;
}) {
  // 기존 키는 서버에 저장된 값 그대로 써야 하므로 신규 등록일 때만 공백을 제거한다.
  const classId = input.isNew ? input.classId.trim() : input.classId;
  const className = input.className.trim();
  const error = validate(classId, className);
  if (error) return fail(error);

  return runAdminAction("/class", (userId) =>
    input.isNew
      ? createClass({ classId, className, insertId: userId })
      : updateClass(classId, { className, updateId: userId }),
  );
}

export async function deleteClassAction(classId: string) {
  return runAdminAction("/class", () => deleteClass(classId));
}
