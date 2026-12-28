// 저장 action의 입력 검사와 서버 함수 호출 테스트
import { beforeEach, describe, expect, it, vi } from "vitest";
import { saveAttendAction } from "@/action/attend.action";
import { saveClassAction } from "@/action/class.action";
import { saveCodeDetailAction } from "@/action/code.action";
import { deleteMemberAction, saveMemberAction } from "@/action/member.action";

const server = vi.hoisted(() => ({
  saveAttend: vi.fn(),
  createMember: vi.fn(),
  updateMember: vi.fn(),
  deleteMember: vi.fn(),
  updateClass: vi.fn(),
  createCodeDetail: vi.fn(),
  updateCodeDetail: vi.fn(),
  listMembers: vi.fn(),
}));
const user = vi.hoisted(() => ({ current: {} as Record<string, unknown> }));
vi.mock("next-auth", () => ({ getServerSession: async () => ({ user: user.current }) }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/auth", () => ({ authOptions: {} }));
vi.mock("@/server/attend", () => server);
vi.mock("@/server/member", () => server);
vi.mock("@/server/class", () => server);
vi.mock("@/server/code", () => server);

beforeEach(() => {
  vi.resetAllMocks();
  user.current = { userId: "u1", mngrSe: "ADMIN" };
});

describe("action", () => {
  it.each([
    [{ memberId: 1, attendYn: "X", bigo: "" }],
    [{ memberId: "1", attendYn: "Y", bigo: "" }],
    [{ memberId: 1, attendYn: "Y", bigo: 3 }],
  ])("잘못된 출석 값 %o 은 저장하지 않는다", async (entry) => {
    const result = await saveAttendAction("1", "2026-12-20", [entry as never]);
    expect(result).toEqual({ status: false, error: "저장할 값이 올바르지 않습니다." });
    expect(server.saveAttend).not.toHaveBeenCalled();
  });

  it("관리자가 아니면 반·코드 저장을 막는다", async () => {
    user.current = { userId: "u1", mngrSe: "T" };
    expect(await saveClassAction({ isNew: false, classId: "1", className: "b" })).toEqual({ status: false, error: "관리자만 사용할 수 있습니다." });
    expect((await saveCodeDetailAction({ isNew: true, cdField: "A", cdSysDef: "1", nmSysDef: "n" })).status).toBe(false);
    expect(server.updateClass).not.toHaveBeenCalled();
    expect(server.createCodeDetail).not.toHaveBeenCalled();
  });

  it("관리자가 아니면 선생님 저장·삭제를 막고 학생 저장은 허용한다", async () => {
    user.current = { userId: "u1", mngrSe: "T" };
    const blocked = { status: false, error: "관리자만 사용할 수 있습니다." };
    server.listMembers.mockResolvedValue([{ id: 3, mngrSe: "S" }]);
    expect(await saveMemberAction("T", 3, { userName: "a" })).toEqual(blocked);
    expect(await deleteMemberAction("T", 3)).toEqual(blocked);
    expect(server.updateMember).not.toHaveBeenCalled();
    expect(server.deleteMember).not.toHaveBeenCalled();
    expect((await saveMemberAction("S", 3, { userName: "a" })).status).toBe(true);
  });

  it("관리자가 아니면 학생 저장·삭제에 선생님·관리자 번호를 넣어도 막는다", async () => {
    user.current = { userId: "u1", mngrSe: "T" };
    server.listMembers.mockResolvedValue([{ id: 7, mngrSe: "T" }, { id: 8, mngrSe: "ADMIN" }, { id: 9, mngrSe: "S" }]);
    for (const id of [7, 8]) {
      expect((await saveMemberAction("S", id, { userName: "a" })).status).toBe(false);
      expect((await deleteMemberAction("S", id)).status).toBe(false);
    }
    expect((await deleteMemberAction("X" as "S", 7)).status).toBe(false);
    expect(server.updateMember).not.toHaveBeenCalled();
    expect(server.deleteMember).not.toHaveBeenCalled();
    expect((await deleteMemberAction("S", 9)).status).toBe(true);
  });

  it("출석은 비고 공백을 지워 저장한다", async () => {
    await saveAttendAction("1", "2026-12-20", [{ memberId: 1, attendYn: "Y", bigo: " a " }]);
    expect(server.saveAttend).toHaveBeenCalledWith("1", "2026-12-20", [{ memberId: 1, attendYn: "Y", bigo: "a" }], "u1");
  });

  it("선생님은 담당 반의 출석만 저장한다", async () => {
    user.current = { userId: "u1", id: 1, mngrSe: "T" };
    server.listMembers.mockResolvedValue([{ id: 1, class: "2" }]);
    const entries = [{ memberId: 5, attendYn: "Y" as const, bigo: "" }];
    expect(await saveAttendAction("1", "2026-12-20", entries)).toEqual({ status: false, error: "담당 반의 출석만 저장할 수 있습니다." });
    expect(server.saveAttend).not.toHaveBeenCalled();
    expect((await saveAttendAction("2", "2026-12-20", entries)).status).toBe(true);
  });

  it("선생님은 담당 반을 확인할 수 없으면 저장하지 않는다", async () => {
    user.current = { userId: "u1", id: 1, mngrSe: "T" };
    server.listMembers.mockRejectedValue(new Error("db.host"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const result = await saveAttendAction("1", "2026-12-20", [{ memberId: 5, attendYn: "Y", bigo: "" }]);
    expect(result).toEqual({ status: false, error: "담당 반을 확인하지 못했습니다." });
    expect(server.saveAttend).not.toHaveBeenCalled();
  });

  it("코드 연결값은 공백을 지우고 빈 값은 null로 저장한다", async () => {
    await saveCodeDetailAction({ isNew: false, cdField: "A", cdSysDef: "1", nmSysDef: "n", cdConn1: " x ", cdConn2: "", cdConn3: "z" });
    expect(server.updateCodeDetail).toHaveBeenCalledWith("A", "1", { nmSysDef: "n", cdConn1: "x", cdConn2: null, cdConn3: "z", updateId: "u1" });
  });

  it("출석 점수가 없으면 저장 후 알려 준다", async () => {
    server.saveAttend.mockResolvedValue({ pointMissing: true });
    const result = await saveAttendAction("1", "2026-12-20", [{ memberId: 1, attendYn: "Y", bigo: "" }]);
    expect(result.status).toBe(true);
    expect(result.error).toContain("포인트는 넣지 않았습니다");
  });

  it("선생님 등록은 화면 항목만 넘긴다", async () => {
    await saveMemberAction("T", undefined, { userName: "홍길동", birthday: "1990-01-02", password: "x", mngrSe: "A" });
    const data = server.createMember.mock.calls[0][0];
    expect(data).toMatchObject({ mngrSe: "T", userId: "홍길동", password: "19900102", insertId: "u1" });
  });

  it("없는 날짜의 생년월일은 저장하지 않는다", async () => {
    const result = await saveMemberAction("T", 3, { userName: "a", birthday: "1990-02-31" });
    expect(result.status).toBe(false);
    expect(server.updateMember).not.toHaveBeenCalled();
  });

  it("회원 수정은 암호를 바꾸지 않는다", async () => {
    await saveMemberAction("S", 3, { userName: "a", password: "x" });
    const [id, data] = server.updateMember.mock.calls[0];
    expect(id).toBe(3);
    expect(data.updateId).toBe("u1");
    expect(data).not.toHaveProperty("password");
  });

  it("반 수정과 코드 디테일 등록을 서버 함수로 넘긴다", async () => {
    await saveClassAction({ isNew: false, classId: "1 반", className: " b " });
    await saveCodeDetailAction({ isNew: true, cdField: "A/1", cdSysDef: " 1 ", nmSysDef: "n" });
    expect(server.updateClass).toHaveBeenCalledWith("1 반", { className: "b", updateId: "u1" });
    expect(server.createCodeDetail).toHaveBeenCalledWith("A/1", { cdSysDef: "1", nmSysDef: "n", cdConn1: null, cdConn2: null, cdConn3: null, insertId: "u1" });
  });
});
