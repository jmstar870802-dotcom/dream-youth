// 저장 공통 처리 테스트
import { beforeEach, describe, expect, it, vi } from "vitest";
import { loadError, runAction } from "@/lib/api";

const session = vi.hoisted(() => vi.fn());
const revalidatePath = vi.hoisted(() => vi.fn());
vi.mock("next-auth", () => ({ getServerSession: session }));
vi.mock("next/cache", () => ({ revalidatePath }));
vi.mock("@/lib/auth", () => ({ authOptions: {} }));

beforeEach(() => {
  vi.resetAllMocks();
  session.mockResolvedValue({ user: { userId: "u1" } });
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("runAction", () => {
  it("세션이 없으면 작업을 실행하지 않는다", async () => {
    session.mockResolvedValue(null);
    const task = vi.fn();
    expect(await runAction("/code", task)).toEqual({ status: false, error: "로그인 정보가 없습니다. 다시 로그인해 주세요." });
    expect(task).not.toHaveBeenCalled();
  });

  it("성공하면 경로를 다시 검증한다", async () => {
    const task = vi.fn();
    expect(await runAction("/code", task)).toEqual({ status: true, error: "" });
    expect(task).toHaveBeenCalledWith("u1");
    expect(revalidatePath).toHaveBeenCalledWith("/code");
  });

  it.each([
    [{ code: "P2002" }, "이미 등록된 코드입니다."],
    [{ code: "P2025" }, "처리에 실패했습니다 : 대상을 찾을 수 없습니다."],
    [new Error("db.host:6543"), "처리에 실패했습니다 : 서버 오류가 발생했습니다."],
  ])("오류 %o", async (error, message) => {
    expect(await runAction("/code", () => Promise.reject(error))).toEqual({ status: false, error: message });
    expect(console.error).toHaveBeenCalledWith(error);
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("loadError는 원문을 돌려주지 않는다", () => {
    expect(loadError("코드를 불러오지 못했습니다.", new Error("db.host"))).toBe("코드를 불러오지 못했습니다.");
    expect(console.error).toHaveBeenCalled();
  });
});
