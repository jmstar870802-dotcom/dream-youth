// 포인트 저장·삭제 action 테스트
import { beforeEach, describe, expect, it, vi } from "vitest";
import { deletePointAction, savePointAction } from "@/action/point.action";

const server = vi.hoisted(() => ({
  createPoint: vi.fn(), updatePoint: vi.fn(), deletePoint: vi.fn(), getPoint: vi.fn(), listMembers: vi.fn(),
}));
const user = vi.hoisted(() => ({ current: {} as Record<string, unknown> | null }));
vi.mock("next-auth", () => ({ getServerSession: async () => user.current && { user: user.current } }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/auth", () => ({ authOptions: {} }));
vi.mock("@/server/point", () => server);
vi.mock("@/server/member", () => server);

const input = { userId: 2, pointDate: "2026-12-20", pointSe: "A1", point: 10 };
const teacher = { userId: "t", id: 1, mngrSe: "T" };

beforeEach(() => {
  vi.resetAllMocks();
  user.current = { userId: "u1" };
  server.listMembers.mockResolvedValue([
    { id: 1, mngrSe: "T", class: "A" },
    { id: 2, mngrSe: "S", class: "A" },
    { id: 3, mngrSe: "S", class: "B" },
  ]);
});

describe("point action", () => {
  it("세션이 없으면 DB를 읽지도 않는다", async () => {
    user.current = null;
    expect((await savePointAction(input)).status).toBe(false);
    expect((await deletePointAction(5)).status).toBe(false);
    expect(server.listMembers).not.toHaveBeenCalled();
    expect(server.deletePoint).not.toHaveBeenCalled();
  });

  it.each([{ point: 0 }, { point: 1.5 }, { point: 10_000_000 }, { pointSe: "" }, { pointDate: "" }, { userId: 0 }, { userId: 1 }])(
    "잘못된 값 %o 은 저장하지 않는다",
    async (patch) => {
      expect((await savePointAction({ ...input, ...patch })).status).toBe(false);
      expect(server.createPoint).not.toHaveBeenCalled();
    },
  );

  it("등록과 수정, 삭제를 서버 함수로 넘긴다", async () => {
    await savePointAction(input);
    await savePointAction({ ...input, id: 5, point: -3 });
    await deletePointAction(5);
    expect(server.createPoint).toHaveBeenCalledWith(input, "u1");
    expect(server.updatePoint).toHaveBeenCalledWith(5, { ...input, point: -3 }, "u1");
    expect(server.deletePoint).toHaveBeenCalledWith(5);
  });

  it("선생님은 담당 반 학생의 포인트만 다룬다", async () => {
    user.current = teacher;
    server.getPoint.mockResolvedValue({ userId: 3 });
    const message = "담당 반 학생의 포인트만 처리할 수 있습니다.";
    expect((await savePointAction({ ...input, userId: 3 })).error).toBe(message);
    expect((await savePointAction({ ...input, id: 5 })).error).toBe(message);
    expect((await deletePointAction(5)).error).toBe(message);
    expect(server.createPoint).not.toHaveBeenCalled();
    expect(server.updatePoint).not.toHaveBeenCalled();
    expect(server.deletePoint).not.toHaveBeenCalled();
    expect((await savePointAction(input)).status).toBe(true);
  });
});
