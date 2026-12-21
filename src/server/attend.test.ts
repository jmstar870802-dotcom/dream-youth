// 출석부 서버 함수 테스트
import { beforeEach, describe, expect, it, vi } from "vitest";
import { listAttends, listAttendsBetween, saveAttend } from "@/server/attend";

const db = vi.hoisted(() => ({
  attendMaster: { findMany: vi.fn(), findFirst: vi.fn(), create: vi.fn(), update: vi.fn() },
  attendDetail: { upsert: vi.fn() },
  codeDetail: { findUnique: vi.fn() },
  pointMgt: { findMany: vi.fn(), createMany: vi.fn(), deleteMany: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock("@/server/db", () => ({ db }));

const entries = [{ memberId: 1, attendYn: "Y" as const, bigo: "" }];

beforeEach(() => {
  vi.resetAllMocks();
  db.$transaction.mockImplementation((task: (tx: unknown) => unknown) => task(db));
  db.pointMgt.findMany.mockResolvedValue([]);
});

describe("attend", () => {
  it("목록은 날짜 내림차순·반 순, 디테일은 memberId 순이다", async () => {
    db.attendMaster.findMany.mockResolvedValue([]);
    await listAttends("2026-12-20");
    expect(db.attendMaster.findMany).toHaveBeenCalledWith({
      where: { attendDate: "2026-12-20" },
      orderBy: [{ attendDate: "desc" }, { classId: "asc" }],
      include: { attendDetail: { orderBy: { memberId: "asc" } } },
    });
  });

  it("기간 조회는 시작일과 끝일을 포함한다", async () => {
    db.attendMaster.findMany.mockResolvedValue([]);
    await listAttendsBetween("2026-06-21", "2026-12-21");
    expect(db.attendMaster.findMany).toHaveBeenCalledWith({
      where: { attendDate: { gte: "2026-06-21", lte: "2026-12-21" } },
      orderBy: [{ attendDate: "desc" }, { classId: "asc" }],
      include: { attendDetail: { orderBy: { memberId: "asc" } } },
    });
  });

  it("출석부가 없으면 디테일과 함께 만든다", async () => {
    db.attendMaster.findFirst.mockResolvedValue(null);
    await saveAttend("1", "2026-12-20", entries, "u1");
    const { data } = db.attendMaster.create.mock.calls[0][0];
    expect(data).toMatchObject({ classId: "1", attendDate: "2026-12-20", insertId: "u1" });
    expect(data.insertDate).toBe(new Date(data.insertDate).toISOString());
    expect(data.attendDetail.create).toEqual([
      { memberId: 1, attendYn: "Y", bigo: "", classId: "1", insertId: "u1", insertDate: data.insertDate },
    ]);
  });

  it("있으면 memberId 기준 upsert하고 입력 이력은 유지한다", async () => {
    db.attendMaster.findFirst.mockResolvedValue({ id: 7 });
    await saveAttend("1", "2026-12-20", entries, "u1");
    expect(db.attendMaster.findFirst).toHaveBeenCalledWith({ where: { classId: "1", attendDate: "2026-12-20" } });
    expect(db.attendMaster.create).not.toHaveBeenCalled();
    expect(Object.keys(db.attendMaster.update.mock.calls[0][0].data).sort()).toEqual(["updateDate", "updateId"]);
    const { where, create, update } = db.attendDetail.upsert.mock.calls[0][0];
    expect(where).toEqual({ id_memberId: { id: 7, memberId: 1 } });
    expect(create).toMatchObject({ id: 7, memberId: 1, classId: "1", insertId: "u1" });
    expect(update).toMatchObject({ attendYn: "Y", bigo: "", classId: "1", updateId: "u1" });
    expect(update).not.toHaveProperty("insertId");
    expect(update).not.toHaveProperty("insertDate");
  });
});

describe("출석 포인트", () => {
  const many = [
    { memberId: 1, attendYn: "Y" as const, bigo: "" },
    { memberId: 2, attendYn: "Y" as const, bigo: "" },
    { memberId: 3, attendYn: "N" as const, bigo: "" },
  ];
  const where = { pointDate: "2026-12-20", pointSe: "A1" };

  it("Y인 학생 중 아직 없는 학생에게만 넣고 N인 학생의 것은 지운다", async () => {
    db.codeDetail.findUnique.mockResolvedValue({ cdConn1: "10" });
    db.pointMgt.findMany.mockResolvedValue([{ userId: 2 }]);
    expect(await saveAttend("1", "2026-12-20", many, "u1")).toEqual({ pointMissing: false });
    expect(db.codeDetail.findUnique).toHaveBeenCalledWith({ where: { cdField_cdSysDef: { cdField: "A003", cdSysDef: "A1" } } });
    expect(db.pointMgt.deleteMany).toHaveBeenCalledWith({ where: { ...where, userId: { in: [3] } } });
    const { data } = db.pointMgt.createMany.mock.calls[0][0];
    expect(data).toEqual([{ ...where, userId: 1, point: 10, insertId: "u1", insertDate: data[0].insertDate }]);
    expect(data[0].insertDate).toBe(new Date(data[0].insertDate).toISOString());
  });

  it("점수가 정해지지 않았으면 넣지 않고 알려 준다", async () => {
    db.codeDetail.findUnique.mockResolvedValue({ cdConn1: null });
    expect(await saveAttend("1", "2026-12-20", many, "u1")).toEqual({ pointMissing: true });
    expect(db.pointMgt.createMany).not.toHaveBeenCalled();
    expect(db.pointMgt.deleteMany).toHaveBeenCalled();
  });
});
