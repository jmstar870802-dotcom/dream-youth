// 로그인 authorize 테스트
import { beforeEach, describe, expect, it, vi } from "vitest";
import { authOptions } from "@/lib/auth";

const login = vi.hoisted(() => vi.fn());
vi.mock("@/server/member", () => ({ login }));
const recordLogin = vi.hoisted(() => vi.fn());
vi.mock("@/server/accessLog", () => ({ recordLogin }));

const authorize = (authOptions.providers[0] as unknown as {
  options: { authorize: (credentials: Record<string, string>, req?: { headers: Record<string, string> }) => Promise<unknown> };
}).options.authorize;

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("authorize", () => {
  it("회원을 그대로 돌려준다", async () => {
    login.mockResolvedValue({ id: 1, userId: "a" });
    expect(await authorize({ userId: "a", password: "1" })).toEqual({ id: 1, userId: "a" });
    expect(login).toHaveBeenCalledWith("a", "1");
  });

  it("회원이 없으면 오류다", async () => {
    login.mockResolvedValue(null);
    await expect(authorize({ userId: "a", password: "1" })).rejects.toThrow("멤버가 존재하지 않습니다.");
  });

  it("DB 오류 원문을 내보내지 않는다", async () => {
    login.mockRejectedValue(new Error("db.host:6543"));
    await expect(authorize({ userId: "a", password: "1" })).rejects.toThrow(/^로그인 처리 중 오류가 발생했습니다\.$/);
  });

  it("성공하면 성명과 구분을, 실패하면 입력한 아이디만 남기고 암호는 남기지 않는다", async () => {
    login.mockResolvedValueOnce({ id: 1, userId: "a", userName: "홍길동", mngrSe: "T" }).mockResolvedValueOnce(null);
    const req = { headers: { "user-agent": "UA" } };
    await authorize({ userId: "a", password: "1" }, req);
    await expect(authorize({ userId: "b", password: "2" }, req)).rejects.toThrow();
    expect(recordLogin.mock.calls).toEqual([
      [{ userName: "홍길동", mngrSe: "T", successYn: "Y", userAgent: "UA" }],
      [{ userName: "b", mngrSe: null, successYn: "N", userAgent: "UA" }],
    ]);
  });

  it("기록 저장에 실패해도 로그인된다", async () => {
    login.mockResolvedValue({ id: 1, userName: "a", mngrSe: "T" });
    recordLogin.mockRejectedValue(new Error("db"));
    expect(await authorize({ userId: "a", password: "1" })).toMatchObject({ id: 1 });
  });
});
