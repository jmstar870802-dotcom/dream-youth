// 공통코드(마스터/디테일) 조회와 저장
import "server-only";
import { db } from "@/server/db";
import { withIsoDates } from "@/server/dates";
import { CodeDetail, CodeMaster } from "@/types/types";

export async function listCodes(): Promise<CodeMaster[]> {
  return (await db.codeMaster.findMany()).map(withIsoDates);
}

export async function getCode(cdField: string): Promise<CodeMaster & { codeDetail: CodeDetail[] }> {
  const code = await db.codeMaster.findUnique({
    where: { cdField },
    include: { codeDetail: { orderBy: { cdSysDef: "asc" } } },
  });
  if (!code) throw new Error(`${cdField} 코드가 존재하지 않습니다.`);
  return { ...withIsoDates(code), codeDetail: code.codeDetail.map(withIsoDates) };
}

type CodeConns = { cdConn1?: string | null; cdConn2?: string | null; cdConn3?: string | null };

export const createCode = (data: { cdField: string; nmField: string; insertId: string }) =>
  db.codeMaster.create({ data });

export const updateCode = (cdField: string, data: { nmField: string; updateId: string }) =>
  db.codeMaster.update({ where: { cdField }, data });

export const deleteCode = (cdField: string) => db.codeMaster.delete({ where: { cdField } });

export const createCodeDetail = (
  cdField: string,
  data: CodeConns & { cdSysDef: string; nmSysDef: string; insertId: string },
) => db.codeDetail.create({ data: { ...data, cdField } });

export const updateCodeDetail = (
  cdField: string,
  cdSysDef: string,
  data: CodeConns & { nmSysDef: string; updateId: string },
) => db.codeDetail.update({ where: { cdField_cdSysDef: { cdField, cdSysDef } }, data });

export const deleteCodeDetail = (cdField: string, cdSysDef: string) =>
  db.codeDetail.delete({ where: { cdField_cdSysDef: { cdField, cdSysDef } } });
