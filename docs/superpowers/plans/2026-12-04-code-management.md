# 코드관리 화면 구현 계획

**Spec:** `docs/superpowers/specs/2026-12-04-code-management-design.md`
**실행 방식:** 현재 세션에서 직접 구현.

## 작업
1. 타입과 server action. `src/types/types.ts`에 `CodeMaster`, `CodeDetail` 추가. `src/action/code.action.ts`에 저장·삭제 action 4개.
2. 화면. `src/app/(admin)/(others-pages)/code/page.tsx`, `src/components/code/` (CodeManager, CodePanel, CodeFormModal).
3. 로그인 ID. `src/lib/auth.ts`, `src/types/next-auth.d.ts`에 `userId` 추가.
4. 메뉴. `src/layout/AppSidebar.tsx`의 셀출석보고 위에 "코드관리".

## 확인할 실패 상황
- 로그인하지 않았거나 세션에 `userId`가 없으면 저장을 거부한다.
- 코드·이름이 공백이면 저장을 거부한다. 코드가 `.`, `..`이면 거부한다.
- 중복 키(409)는 이해할 수 있는 문구로 알린다.
- 코드에 `/`, 공백, 한글이 있어도 수정·삭제가 된다.
- 서버가 꺼져 있거나 API가 없으면 화면이 깨지지 않고 오류를 보여 준다.
