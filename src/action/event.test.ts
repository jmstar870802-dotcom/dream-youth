// 행사일정 저장·삭제 action의 권한과 입력 검사 테스트
import { beforeEach, describe, expect, it, vi } from "vitest";
import { deleteEventAction, saveEventAction } from "@/action/event.action";

const server = vi.hoisted(() => ({ createEvent: vi.fn(), updateEvent: vi.fn(), deleteEvent: vi.fn() }));
const user = vi.hoisted(() => ({ current: {} as Record<string, unknown> }));
vi.mock("next-auth", () => ({ getServerSession: async () => ({ user: user.current }) }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/auth", () => ({ authOptions: {} }));
vi.mock("@/server/event", () => server);

const input = { title: " 수련회 ", startDate: "2027-01-10", endDate: "2027-01-12", color: "primary" };

beforeEach(() => {
  vi.resetAllMocks();
  user.current = { userId: "u1", mngrSe: "ADMIN" };
});

describe("event action", () => {
  it("관리자가 아니면 저장·삭제를 막는다", async () => {
    user.current = { userId: "u1", mngrSe: "T" };
    expect((await saveEventAction(input)).status).toBe(false);
    expect((await deleteEventAction(1)).status).toBe(false);
    expect(server.createEvent).not.toHaveBeenCalled();
    expect(server.deleteEvent).not.toHaveBeenCalled();
  });

  it("id가 없으면 등록하고 있으면 수정한다. 제목의 앞뒤 공백은 지운다", async () => {
    const saved = { ...input, title: "수련회" };
    await saveEventAction(input);
    expect(server.createEvent).toHaveBeenCalledWith(saved, "u1");
    await saveEventAction({ ...input, id: 7 });
    expect(server.updateEvent).toHaveBeenCalledWith(7, saved, "u1");
  });

  it("잘못된 값은 저장하지 않는다", async () => {
    expect(await saveEventAction({ ...input, title: "  " })).toEqual({ status: false, error: "제목을 입력하세요." });
    expect(server.createEvent).not.toHaveBeenCalled();
  });
});
