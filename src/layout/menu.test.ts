// 왼쪽 메뉴 구성 테스트
import { existsSync } from "fs";
import { describe, expect, it } from "vitest";
import { mainMenu } from "@/layout/menu";

describe("mainMenu", () => {
  it("정해진 순서와 연결 경로를 가진다", () => {
    expect(mainMenu.map((m) => [m.name, m.path])).toEqual([
      ["출석체크", "/attend"],
      ["학생관리", "/student"],
      ["새친구관리", "/newcomer"],
      ["달란트관리", "/point"],
      ["출석쿠폰", "/coupon"],
      ["출석통계", "/attend-status"],
      ["행사일정", "/event"],
      ["선생님관리", "/teacher"],
    ]);
  });

  it("선생님관리는 관리자에게만 보인다", () => {
    expect(mainMenu.filter((m) => m.adminOnly).map((m) => m.path)).toEqual(["/teacher"]);
  });

  it("모든 경로에 페이지가 있다", () => {
    for (const { path } of mainMenu) {
      expect(existsSync(`src/app/(admin)/(others-pages)${path}/page.tsx`), path).toBe(true);
    }
  });
});
