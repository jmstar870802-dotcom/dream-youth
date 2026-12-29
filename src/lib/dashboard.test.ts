// 대시보드 통계 계산 테스트
import { describe, expect, it } from "vitest";
import { buildDashboard, lastSunday } from "@/lib/dashboard";
import type { AttendMaster, ClassInfo } from "@/types/types";
import type { Member } from "@/lib/member";

const member = (id: number, registrDate: string | null, extra: Partial<Member> = {}): Member => ({
  id, userId: "", userName: `학생${id}`, birthday: "", phone: null, mngrSe: "S", gender: null, school: null,
  grade: null, class: "A", parentsPhone: null, address: null, leader: null, teacher: null, registrDate,
  useYn: "Y", insertId: null, insertDate: null, updateId: null, updateDate: null, ...extra,
});
const classes = [{ classId: "A", className: "1반" }] as ClassInfo[];
const record = (attendDate: string, ...details: [number, "Y" | "N"][]) =>
  ({ id: 1, classId: "A", attendDate, attendDetail: details.map(([memberId, attendYn]) => ({ memberId, attendYn, classId: "A" })) }) as unknown as AttendMaster;

describe("lastSunday", () => {
  it("일요일이면 그날, 아니면 직전 일요일이다", () => {
    expect(lastSunday(new Date("2026-12-20T03:00:00Z"))).toBe("2026-12-20");
    expect(lastSunday(new Date("2026-12-22T03:00:00Z"))).toBe("2026-12-20");
  });
});

describe("buildDashboard", () => {
  const base = "2026-12-20";
  const members = [member(1, "2026-01-01"), member(2, "2026-01-01"), member(3, "2026-12-01"), member(4, "2026-01-01", { mngrSe: "T" })];
  const records = [record("2026-12-20", [1, "Y"], [2, "N"], [3, "Y"]), record("2026-12-13", [1, "Y"])];

  it("기준 일요일의 등록·출석·새친구·출석률을 센다", () => {
    const d = buildDashboard(base, members, classes, records);
    expect(d).toMatchObject({ date: base, registered: 3, present: 2, newcomers: 3 });
  });

  it("새친구는 기준일과 같은 해에 등록한 학생만 기준일까지 센다", () => {
    // 1은 작년, 2는 올해 첫날, 3은 기준일 이후 등록
    const list = [member(1, "2025-12-28"), member(2, "2026-01-01"), member(3, "2026-12-27")];
    expect(buildDashboard(base, list, classes, []).newcomers).toBe(1);
  });

  it("최근 8주의 출석 인원을 오래된 주부터 돌려준다", () => {
    const { weeks } = buildDashboard(base, members, classes, records);
    expect(weeks).toHaveLength(8);
    expect(weeks[0].label).toBe("11/01");
    expect(weeks.slice(-2)).toEqual([{ label: "12/13", count: 1 }, { label: "12/20", count: 2 }]);
  });

  it("주간 출석의 기준 주는 이번 주 출석과 같은 대상(등록일이 지난 학생)만 센다", () => {
    // 4는 선생님, 9는 학생 목록에 없는 ID, 5는 기준일 이후 등록
    const list = [...members, member(5, "2026-12-27")];
    const d = buildDashboard(base, list, classes, [record(base, [1, "Y"], [4, "Y"], [5, "Y"], [9, "Y"])]);
    expect(d.present).toBe(1);
    expect(d.weeks.at(-1)?.count).toBe(d.present);
  });

  it("학교 코드의 M/H로 중·고 학년을 나누고, 예비중(N)과 해당없음(Z)을 따로 센다", () => {
    const schools = [{ cdSysDef: "001", cdConn1: "M" }, { cdSysDef: "017", cdConn1: "H" }, { cdSysDef: "900", cdConn1: "N" }, { cdSysDef: "999", cdConn1: "Z" }];
    const s = (id: number, school: string | null, grade: string | null) => member(id, "2026-01-01", { school, grade });
    const list = [s(1, "001", "1"), s(2, "017", "1"), s(3, "900", "0"), s(4, "999", "2"), s(5, "001", "9"), s(6, null, null), s(7, "001", "1")];
    const { grades } = buildDashboard(base, list, classes, records, schools);
    expect(grades).toEqual([
      { label: "중학교 1학년", present: 1, total: 2 },
      { label: "고등학교 1학년", present: 0, total: 1 },
      { label: "예비중", present: 1, total: 1 },
      { label: "해당없음", present: 0, total: 3 },
    ]);
  });

  it("출석률은 고등학교와 중학교(예비중 포함)로 나누고 해당없음은 뺀다", () => {
    const schools = [{ cdSysDef: "001", cdConn1: "M" }, { cdSysDef: "017", cdConn1: "H" }, { cdSysDef: "900", cdConn1: "N" }];
    const s = (id: number, school: string | null, grade: string | null) => member(id, "2026-01-01", { school, grade });
    // 1·3은 출석, 2는 결석. 4(학교 없음)와 5(학년 오류)는 해당없음
    const list = [s(1, "001", "1"), s(2, "017", "1"), s(3, "900", "0"), s(4, null, null), s(5, "017", "9")];
    expect(buildDashboard(base, list, classes, records, schools).rates).toEqual([
      { label: "고등학교", present: 0, total: 1, rate: 0, grades: [{ label: "고등학교 1학년", present: 0, total: 1 }] },
      { label: "중학교", present: 2, total: 2, rate: 100, grades: [{ label: "중학교 1학년", present: 1, total: 1 }, { label: "예비중", present: 1, total: 1 }] },
    ]);
  });

  it("학생이 없으면 출석률은 0이다", () => {
    expect(buildDashboard(base, [], classes, []).rates.map((r) => r.rate)).toEqual([0, 0]);
  });
});
