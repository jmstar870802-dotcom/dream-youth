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

// 코드 목록(코드값 순). 코드가 등록되어 있지 않으면 빈 목록을 돌려준다.
export const getCodeOptions = (cdField: string): Promise<{ value: string; label: string }[]> =>
  getCode(cdField).then(
    (c) => c.codeDetail.map((d) => ({ value: d.cdSysDef, label: d.nmSysDef })),
    () => [],
  );

// 코드값 → 코드명 표. 코드가 등록되어 있지 않으면 빈 표를 돌려주어 화면에는 코드값이 그대로 보인다.
export const getCodeNames = (cdField: string): Promise<Record<string, string>> =>
  getCode(cdField).then(
    (c) => Object.fromEntries(c.codeDetail.map((d) => [d.cdSysDef, d.nmSysDef])),
    () => ({}),
  );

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
