// 공통코드 서버 함수 테스트
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as code from "@/server/code";

const db = vi.hoisted(() => ({
  codeMaster: { findMany: vi.fn(), findUnique: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() },
  codeDetail: { create: vi.fn(), update: vi.fn(), delete: vi.fn() },
}));
vi.mock("@/server/db", () => ({ db }));

const date = new Date("2026-01-02T03:04:05Z");
const iso = "2026-01-02T03:04:05.000Z";

beforeEach(() => vi.resetAllMocks());

describe("code", () => {
  it("날짜를 ISO 문자열로 돌려준다", async () => {
    db.codeMaster.findMany.mockResolvedValue([{ cdField: "A001", insertDate: date, updateDate: date }]);
    expect(await code.listCodes()).toEqual([{ cdField: "A001", insertDate: iso, updateDate: iso }]);
  });

  it("디테일은 cdSysDef 순으로 조회하고 날짜를 문자열로 바꾼다", async () => {
    db.codeMaster.findUnique.mockResolvedValue({
      cdField: "A001", insertDate: date, updateDate: date,
      codeDetail: [{ cdSysDef: "1", insertDate: date, updateDate: date }],
    });
    const result = await code.getCode("A001");
    expect(result.codeDetail[0].updateDate).toBe(iso);
    expect(db.codeMaster.findUnique).toHaveBeenCalledWith({
      where: { cdField: "A001" },
      include: { codeDetail: { orderBy: { cdSysDef: "asc" } } },
    });
  });

  it("없는 코드는 오류다", async () => {
    db.codeMaster.findUnique.mockResolvedValue(null);
    await expect(code.getCode("X")).rejects.toThrow("X 코드가 존재하지 않습니다.");
  });

  it("마스터를 저장하고 삭제한다", async () => {
    await code.createCode({ cdField: "A", nmField: "n", insertId: "u" });
    await code.updateCode("A", { nmField: "m", updateId: "u" });
    await code.deleteCode("A");
    expect(db.codeMaster.create).toHaveBeenCalledWith({ data: { cdField: "A", nmField: "n", insertId: "u" } });
    expect(db.codeMaster.update).toHaveBeenCalledWith({ where: { cdField: "A" }, data: { nmField: "m", updateId: "u" } });
    expect(db.codeMaster.delete).toHaveBeenCalledWith({ where: { cdField: "A" } });
  });

  it("디테일은 복합키로 저장하고 삭제한다", async () => {
    const where = { cdField_cdSysDef: { cdField: "A", cdSysDef: "1" } };
    await code.createCodeDetail("A", { cdSysDef: "1", nmSysDef: "n", insertId: "u" });
    await code.updateCodeDetail("A", "1", { nmSysDef: "m", updateId: "u" });
    await code.deleteCodeDetail("A", "1");
    expect(db.codeDetail.create).toHaveBeenCalledWith({ data: { cdSysDef: "1", nmSysDef: "n", insertId: "u", cdField: "A" } });
    expect(db.codeDetail.update).toHaveBeenCalledWith({ where, data: { nmSysDef: "m", updateId: "u" } });
    expect(db.codeDetail.delete).toHaveBeenCalledWith({ where });
  });
});
