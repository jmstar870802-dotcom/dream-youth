// 접속로그 조회 기간과 표시 값 테스트
import { describe, expect, it } from "vitest";
import { browserLabel, kstDateTime, kstRange } from "@/lib/accessLog";

describe("accessLog", () => {
  it("한국 시간 날짜 범위를 저장 값(UTC) 범위로 바꾼다", () => {
    expect(kstRange("2026-12-01", "2026-12-28")).toEqual({ from: "2026-11-30T15:00:00.000Z", to: "2026-12-28T14:59:59.999Z" });
  });

  it("저장 값을 한국 시간으로 보여 준다", () => {
    expect(kstDateTime("2026-12-27T15:12:03.000Z")).toBe("2026-12-28 00:12:03");
  });

  it("접속 환경을 기기와 브라우저로 줄여 보여 준다", () => {
    expect(browserLabel("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1")).toBe("모바일 · Safari");
    expect(browserLabel("Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/140.0 Safari/537.36 Edg/140.0")).toBe("PC · Edge");
    expect(browserLabel("Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/140.0 Mobile Safari/537.36 KAKAOTALK 11.0")).toBe("모바일 · 카카오톡");
    expect(browserLabel(null)).toBe("-");
  });
});
