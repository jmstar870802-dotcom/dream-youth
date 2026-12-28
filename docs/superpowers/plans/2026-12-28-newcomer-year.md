# 새친구관리 기준년 조회 Implementation Plan

**Goal:** 새친구관리를 기준일자 대신 기준년으로 조회한다.
**Spec:** docs/superpowers/specs/2026-12-28-newcomer-year-design.md

## Global Constraints
- 주소 값은 `?year=`, 기본값은 올해(한국 시간). 대시보드의 6개월 기준은 바꾸지 않는다.

## Review Focus
- 목록에 없는 `?year=` 값(글자, 미래) → 올해
- 첫 일요일 전인 1월 초 → 일요일 열 없이 화면이 깨지지 않음
- 등록일에 `-`가 없는 학생 → 연도 목록과 대상에 똑같이 포함

## Task 1: 계산
- `src/lib/newcomer.ts`: `buildNewcomers(base, members, classes, records, start = monthsBefore(base, 6))`
- `yearRange(param: string | undefined, today: string, members: Member[]): { year: number; years: number[]; from: string; to: string }`
- 테스트를 `src/lib/newcomer.test.ts`에 먼저 추가한다.

## Task 2: 화면
- `newcomer/page.tsx`: `?year=`로 조회. `NewcomerBoard`: `year`, `years` 를 받아 선택 상자를 보여 준다.
- 검증: `npm test`, `npx tsc --noEmit`, lint, build
