// 코드관리(마스터/디테일) 저장·삭제 server action
"use server";
import { ActionResult, fail, runAdminAction, validate } from "@/lib/api";
import {
  createCode,
  createCodeDetail,
  deleteCode,
  deleteCodeDetail,
  updateCode,
  updateCodeDetail,
} from "@/server/code";

export type CodeActionResult = ActionResult;

const run = runAdminAction.bind(null, "/code");

export async function saveCodeMasterAction(input: {
  isNew: boolean;
  cdField: string;
  nmField: string;
}) {
  // 기존 키는 서버에 저장된 값 그대로 써야 하므로 신규 등록일 때만 공백을 제거한다.
  const cdField = input.isNew ? input.cdField.trim() : input.cdField;
  const nmField = input.nmField.trim();
  const error = validate(cdField, nmField);
  if (error) return fail(error);

  return run((userId) =>
    input.isNew
      ? createCode({ cdField, nmField, insertId: userId })
      : updateCode(cdField, { nmField, updateId: userId }),
  );
}

export async function saveCodeDetailAction(input: {
  isNew: boolean;
  cdField: string;
  cdSysDef: string;
  nmSysDef: string;
  cdConn1?: string;
  cdConn2?: string;
  cdConn3?: string;
}) {
  const { cdField } = input;
  const cdSysDef = input.isNew ? input.cdSysDef.trim() : input.cdSysDef;
  const nmSysDef = input.nmSysDef.trim();
  const error = validate(cdSysDef, nmSysDef);
  if (error) return fail(error);

  // 연결값은 선택 항목이라 비우면 null로 저장한다.
  const optional = (value?: string) => value?.trim() || null;
  const conns = {
    cdConn1: optional(input.cdConn1),
    cdConn2: optional(input.cdConn2),
    cdConn3: optional(input.cdConn3),
  };

  return run((userId) =>
    input.isNew
      ? createCodeDetail(cdField, { cdSysDef, nmSysDef, ...conns, insertId: userId })
      : updateCodeDetail(cdField, cdSysDef, { nmSysDef, ...conns, updateId: userId }),
  );
}

export async function deleteCodeMasterAction(cdField: string) {
  return run(() => deleteCode(cdField));
}

export async function deleteCodeDetailAction(cdField: string, cdSysDef: string) {
  return run(() => deleteCodeDetail(cdField, cdSysDef));
}
