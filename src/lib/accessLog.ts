// 접속로그의 조회 기간과 화면 표시 값을 만드는 함수
const day = (date: string, time: string) => new Date(`${date}T${time}+09:00`).toISOString();

// 화면의 날짜(한국 시간)를 저장 값(UTC ISO)의 범위로 바꾼다.
export const kstRange = (from: string, to: string) => ({ from: day(from, "00:00:00.000"), to: day(to, "23:59:59.999") });

export const kstDateTime = (iso: string) =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul", dateStyle: "short", timeStyle: "medium" }).format(new Date(iso));

// 앞에서부터 먼저 맞는 것을 쓴다. 대부분의 브라우저가 Chrome·Safari 문자열도 함께 보낸다.
const BROWSERS = [
  ["KAKAOTALK", "카카오톡"],
  ["SamsungBrowser", "삼성 인터넷"],
  ["Edg", "Edge"],
  ["Whale", "Whale"],
  ["Firefox|FxiOS", "Firefox"],
  ["Chrome|CriOS", "Chrome"],
  ["Safari", "Safari"],
];

export function browserLabel(userAgent: string | null) {
  if (!userAgent) return "-";
  const device = /Mobile|Android|iPhone|iPad/.test(userAgent) ? "모바일" : "PC";
  const browser = BROWSERS.find(([pattern]) => new RegExp(pattern).test(userAgent))?.[1] ?? "기타";
  return `${device} · ${browser}`;
}
