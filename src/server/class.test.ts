// 반정보 서버 함수 테스트
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as classes from "@/server/class";

const db = vi.hoisted(() => ({
  classInfo: { findMany: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() },
}));
vi.mock("@/server/db", () => ({ db }));

beforeEach(() => vi.resetAllMocks());

describe("class", () => {
  it("classId 순으로 조회하고 날짜를 문자열로 바꾼다", async () => {
    const date = new Date("2026-01-02T03:04:05Z");
    db.classInfo.findMany.mockResolvedValue([{ classId: "1", insertDate: date, updateDate: date }]);
    expect((await classes.listClasses())[0].insertDate).toBe("2026-01-02T03:04:05.000Z");
    expect(db.classInfo.findMany).toHaveBeenCalledWith({ orderBy: { classId: "asc" } });
  });

  it("저장하고 삭제한다", async () => {
    await classes.createClass({ classId: "1", className: "a", insertId: "u" });
    await classes.updateClass("1", { className: "b", updateId: "u" });
    await classes.deleteClass("1");
    expect(db.classInfo.create).toHaveBeenCalledWith({ data: { classId: "1", className: "a", insertId: "u" } });
    expect(db.classInfo.update).toHaveBeenCalledWith({ where: { classId: "1" }, data: { className: "b", updateId: "u" } });
    expect(db.classInfo.delete).toHaveBeenCalledWith({ where: { classId: "1" } });
  });
});
