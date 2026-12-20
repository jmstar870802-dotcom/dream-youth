// 회원 서버 함수 테스트
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as member from "@/server/member";

const db = vi.hoisted(() => ({
  member: { findFirst: vi.fn(), findMany: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() },
}));
vi.mock("@/server/db", () => ({ db }));

const omit = { password: true };
const data = { userId: "a", password: "1", userName: "a", birthday: "", mngrSe: "S" };

beforeEach(() => vi.resetAllMocks());

describe("member", () => {
  it.each([["", "pw"], ["id", ""], [undefined, undefined]])("빈 값(%s, %s)은 조회하지 않는다", async (u, p) => {
    expect(await member.login(u as string, p as string)).toBeNull();
    expect(db.member.findFirst).not.toHaveBeenCalled();
  });

  it("로그인과 목록은 암호를 제외한다", async () => {
    await member.login("a", "1");
    await member.listMembers();
    expect(db.member.findFirst).toHaveBeenCalledWith({ where: { userId: "a", password: "1" }, omit });
    expect(db.member.findMany).toHaveBeenCalledWith({ omit });
  });

  it("등록·수정 날짜를 ISO 문자열로 넣는다", async () => {
    await member.createMember(data);
    await member.updateMember(3, { userName: "b" });
    const created = db.member.create.mock.calls[0][0].data;
    expect(created.insertDate).toBe(new Date(created.insertDate).toISOString());
    expect(created.updateDate).toBe(created.insertDate);
    const updated = db.member.update.mock.calls[0][0];
    expect(updated.where).toEqual({ id: 3 });
    expect(Object.keys(updated.data).sort()).toEqual(["updateDate", "userName"]);
  });

  it("삭제한다", async () => {
    await member.deleteMember(3);
    expect(db.member.delete).toHaveBeenCalledWith({ where: { id: 3 }, select: { id: true } });
  });
});
