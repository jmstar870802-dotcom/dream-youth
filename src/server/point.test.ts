// 포인트 서버 함수 테스트
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createPoint, deletePoint, listPoints, sumPoints, updatePoint } from "@/server/point";

const db = vi.hoisted(() => ({
  pointMgt: { findMany: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn(), groupBy: vi.fn() },
}));
vi.mock("@/server/db", () => ({ db }));

const data = { userId: 1, pointDate: "2026-12-20", pointSe: "A1", point: 10 };
beforeEach(() => vi.resetAllMocks());

describe("point", () => {
  it("기간으로 조회하고 최근 날짜부터 보여 준다", async () => {
    await listPoints("2026-09-20", "2026-12-20");
    expect(db.pointMgt.findMany).toHaveBeenCalledWith({
      where: { pointDate: { gte: "2026-09-20", lte: "2026-12-20" } },
      orderBy: [{ pointDate: "desc" }, { id: "desc" }],
    });
  });

  it("학생별 합계를 돌려준다", async () => {
    db.pointMgt.groupBy.mockResolvedValue([{ userId: 1, _sum: { point: 15 } }, { userId: 2, _sum: { point: null } }]);
    expect(await sumPoints()).toEqual({ 1: 15, 2: 0 });
    expect(db.pointMgt.groupBy).toHaveBeenCalledWith({ by: ["userId"], _sum: { point: true } });
  });

  it("입력·수정 ID와 시간을 넣어 저장하고 삭제한다", async () => {
    await createPoint(data, "u1");
    await updatePoint(5, data, "u2");
    await deletePoint(5);
    const created = db.pointMgt.create.mock.calls[0][0].data;
    expect(created).toMatchObject({ ...data, insertId: "u1" });
    expect(created.insertDate).toBe(new Date(created.insertDate).toISOString());
    const updated = db.pointMgt.update.mock.calls[0][0];
    expect(updated.where).toEqual({ id: 5 });
    expect(updated.data).toMatchObject({ ...data, updateId: "u2" });
    expect(updated.data).not.toHaveProperty("insertId");
    expect(db.pointMgt.delete).toHaveBeenCalledWith({ where: { id: 5 } });
  });
});
