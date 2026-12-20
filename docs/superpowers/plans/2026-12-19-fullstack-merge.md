# dream-youth 풀스택 전환 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** dream-youth가 API 서버 없이 Prisma로 DB를 직접 사용하게 한다.

**Architecture:** `dream-sheet-server`의 회원·코드·반·출석 로직을 `src/server/`의 서버 전용 함수로 옮긴다. server component, server action, NextAuth `authorize`가 그 함수를 직접 부른다.

**Tech Stack:** Next.js 16.4, Node 24, Prisma 7.8.0 (`prisma`, `@prisma/client`, `@prisma/adapter-pg`), `pg` ^8.20.0, `server-only`, `vitest`

**Spec:** `docs/superpowers/specs/2026-12-18-fullstack-merge-design.md`

## Global Constraints

- `db push`, `migrate`, `db execute`를 실행하지 않는다. Prisma 명령은 `prisma generate`만 쓴다.
- `dream-sheet-server`, `dream-sheet` 폴더는 읽기만 한다.
- 커밋하지 않는다(저장소 루트가 `D:/VSCode`이고 커밋이 없다). 각 Task의 끝은 테스트 통과로 확인한다.
- DB 접속 정보는 `.env.local`에만 둔다. 터미널에 값을 출력하지 않는다.
- 회원 조회·로그인 결과에 `password`를 넣지 않는다.
- 화면에 DB 오류 원문을 내보내지 않는다. `console.error`로만 남긴다.
- 새 소스 파일 첫 줄은 역할을 설명하는 한국어 주석 한 줄이다. 한국어 문장은 콜론으로 끝내지 않는다.
- 작업 전부터 있던 타입 오류 1건(`ReportForm1.tsx`)과 lint 오류 4건은 남긴다.

## Review Focus

- 아이디나 암호가 빈 값인 로그인 요청. 첫 번째 회원으로 로그인되면 안 된다. (Task 3)
- DB에 접속할 수 없을 때. 화면에 접속 주소 없이 안내 문구만 보여야 한다. (Task 4)
- 세션 없이 부른 저장·삭제 action. DB를 건드리지 않아야 한다. (Task 4)
- 조작된 출석 저장 값(`attendYn`이 `"X"`, `memberId`가 문자열). 저장하지 않아야 한다. (Task 4)
- 출석을 다시 저장할 때 `insertId`, `insertDate`가 유지되어야 한다. (Task 2)

---

### Task 1: 백업, Prisma, 테스트 도구

**Files:**
- Create: `prisma/schema.prisma`, `prisma.config.ts`, `src/server/db.ts`, `vitest.config.ts`, `test/server-only.ts`, `.env.local`
- Modify: `package.json`, `.gitignore`, `eslint.config.mjs`, `checklist.md`, `context-notes.md`

**Interfaces:**
- Produces: `import { db } from "@/server/db"` (`db: PrismaClient`), `npm test`

- [ ] **Step 1: 백업**

Run (PowerShell): `robocopy D:\VSCode\dream-youth D:\VSCode\dream-youth_backup_20261219 /E /XD node_modules .next`
Expected: 종료 코드 8 미만. 대상 폴더에 `src/lib/api.ts`가 있다.

- [ ] **Step 2: `checklist.md`에 Task 1~5를 체크 항목으로 추가하고, `context-notes.md`에 "풀스택 전환" 항목을 추가**

설계의 결정(schema 주인, `.env.local`, 커밋 안 함, 악보·콘티 제외)을 적는다. 이후 Task에서 결정이 생길 때마다 덧붙인다.

- [ ] **Step 3: 패키지 설치**

Run: `npm install @prisma/client@7.8.0 @prisma/adapter-pg@7.8.0 pg@^8.20.0 server-only` 와 `npm install -D prisma@7.8.0 vitest`

`package.json` scripts에 `"postinstall": "prisma generate"`, `"test": "vitest run"`을 추가한다.

- [ ] **Step 4: Prisma 설정**

`prisma/schema.prisma`는 `../dream-sheet-server/prisma/schema.prisma`(작업본)를 복사하고 `generator` 블록만 `provider = "prisma-client"`, `output = "../src/generated/prisma"`로 바꾼다. `prisma.config.ts`에는 `schema`만 지정한다. `datasource.url`이 없으면 `db push`, `migrate`가 실행되지 않는다.

`.gitignore`에 `/src/generated/`, eslint `globalIgnores`에 `'src/generated/**'`를 추가한다.

`src/server/db.ts`는 `import "server-only"` 후 `PrismaPg({ connectionString: process.env.DATABASE_URL })` 어댑터로 만든 `PrismaClient`를 `globalThis`에 보관해 재사용한다.

- [ ] **Step 5: `.env.local` 생성**

Run (Bash): `grep '^DATABASE_URL=' ../dream-sheet-server/.env > .env.local`
Expected: `grep -c '^DATABASE_URL=' .env.local` 이 `1`. `git check-ignore -v .env.local`이 규칙을 출력한다.

- [ ] **Step 6: vitest 설정**

`vitest.config.ts`의 alias는 `@` → `./src`, `server-only` → `./test/server-only.ts`(빈 모듈). 테스트 파일은 대상 옆의 `*.test.ts`다.

- [ ] **Step 7: 확인**

Run: `npx prisma generate` 와 `npx tsc --noEmit`
Expected: client가 `src/generated/prisma`에 생기고, 타입 오류는 `ReportForm1.tsx` 1건뿐이다.

---

### Task 2: 코드·반·출석 서버 함수

**Files:**
- Create: `src/server/code.ts`, `src/server/class.ts`, `src/server/attend.ts`
- Test: `src/server/code.test.ts`, `src/server/class.test.ts`, `src/server/attend.test.ts`
- 참고(읽기만): `../dream-sheet-server/src/{code,class,attend}/*.service.ts`

**Interfaces:**
- Consumes: `db`
- Produces (타입은 `@/types/types`, `AttendEntry`는 `@/lib/attend`):
  - `listCodes(): Promise<CodeMaster[]>`
  - `getCode(cdField: string): Promise<CodeMaster & { codeDetail: CodeDetail[] }>` (없으면 throw)
  - `createCode(data: { cdField; nmField; insertId })`, `updateCode(cdField, data: { nmField; updateId })`, `deleteCode(cdField)`
  - `createCodeDetail(cdField, data: { cdSysDef; nmSysDef; insertId })`, `updateCodeDetail(cdField, cdSysDef, data: { nmSysDef; updateId })`, `deleteCodeDetail(cdField, cdSysDef)`
  - `listClasses(): Promise<ClassInfo[]>`, `createClass(data: { classId; className; insertId })`, `updateClass(classId, data: { className; updateId })`, `deleteClass(classId)`
  - `listAttends(attendDate: string): Promise<AttendMaster[]>`
  - `saveAttend(classId: string, attendDate: string, entries: AttendEntry[], userId: string): Promise<void>`
  - 인자 타입의 필드는 모두 `string`. 저장·삭제 함수의 반환값은 쓰지 않는다.

- [ ] **Step 1: 실패하는 테스트 작성**

`vi.mock("@/server/db", ...)`로 Prisma 모델 메서드를 `vi.fn()`으로 흉내 낸다. `$transaction`은 콜백에 같은 객체를 넘긴다.

```ts
// code.test.ts
it("날짜를 ISO 문자열로 돌려준다", async () => {
  db.codeMaster.findMany.mockResolvedValue([{ cdField: "A001", insertDate: new Date("2026-01-02T03:04:05Z"), updateDate: new Date("2026-01-02T03:04:05Z") }]);
  expect((await listCodes())[0].insertDate).toBe("2026-01-02T03:04:05.000Z");
});
it("디테일은 cdSysDef 순으로 조회한다", ...) // findUnique 인자 include.codeDetail.orderBy = { cdSysDef: "asc" }
it("없는 코드는 오류다", ...) // findUnique → null, getCode("X") rejects "X 코드가 존재하지 않습니다."

// class.test.ts
it("classId 순으로 조회하고 날짜를 문자열로 바꾼다", ...)

// attend.test.ts
it("출석부가 없으면 디테일과 함께 만든다", ...)
// attendMaster.create 인자 data: classId, attendDate, insertId "u1", insertDate(ISO),
// attendDetail.create[0]: { memberId: 1, attendYn: "Y", bigo: "", classId, insertId: "u1", insertDate }
it("있으면 memberId 기준 upsert하고 입력 이력은 유지한다", async () => {
  // findFirst → { id: 7 }
  expect(db.attendMaster.create).not.toHaveBeenCalled();
  const { where, update } = db.attendDetail.upsert.mock.calls[0][0];
  expect(where).toEqual({ id_memberId: { id: 7, memberId: 1 } });
  expect(update).toMatchObject({ attendYn: "Y", bigo: "", updateId: "u1" });
  expect(update).not.toHaveProperty("insertId");
  expect(update).not.toHaveProperty("insertDate");
});
it("목록은 날짜 내림차순·반 순, 디테일은 memberId 순이다", ...)
```

- [ ] **Step 2: 실패 확인**

Run: `npm test`
Expected: 세 파일이 모듈이 없어 FAIL.

- [ ] **Step 3: 위 Interfaces를 구현**

`saveAttend`는 조회(`findFirst`, `where: { classId, attendDate }`)와 저장을 한 `$transaction`에서 한다. 마스터 수정은 `updateId`, `updateDate`만 바꾼다. 파일마다 `import "server-only"`.

- [ ] **Step 4: 통과 확인**

Run: `npm test`
Expected: PASS

---

### Task 3: 회원 함수와 로그인

**Files:**
- Create: `src/server/member.ts`
- Modify: `src/lib/auth.ts` (`authorize`만)
- Test: `src/server/member.test.ts`, `src/lib/auth.test.ts`

**Interfaces:**
- Consumes: `db`, `Member` (`@/lib/member`, 암호 없는 회원)
- Produces:
  - `login(userId: string, password: string): Promise<Member | null>`
  - `listMembers(): Promise<Member[]>`
  - `createMember(data): Promise<void>` (`data`는 생성 입력에서 `insertDate`, `updateDate`를 뺀 타입)
  - `updateMember(id: number, data): Promise<void>`, `deleteMember(id: number): Promise<void>`

- [ ] **Step 1: 실패하는 테스트 작성**

```ts
it.each([["", "pw"], ["id", ""], [undefined, undefined]])("빈 값(%s, %s)은 조회하지 않는다", async (u, p) => {
  expect(await login(u as string, p as string)).toBeNull();
  expect(db.member.findFirst).not.toHaveBeenCalled();
});
it("로그인과 목록은 암호를 제외한다", ...) // findFirst, findMany 인자 omit: { password: true }
it("등록·수정 날짜를 ISO 문자열로 넣는다", ...) // create: insertDate === updateDate, update: updateDate만

// auth.test.ts — authorize는 authOptions.providers[0].options.authorize
it("회원이 없으면 '멤버가 존재하지 않습니다.' 오류", ...)
it("DB 오류 원문을 내보내지 않는다", ...) // login reject(new Error("db.host:6543")) → 메시지에 "db.host" 없음
```

- [ ] **Step 2: 실패 확인**

Run: `npm test`
Expected: 새 테스트 FAIL.

- [ ] **Step 3: 구현**

`authorize`는 `fetch`를 `login()`으로 바꾸고 결과 객체를 그대로 반환한다. `callbacks`, `session`, `cookies`는 건드리지 않는다. 평문 비교를 유지하고 `useYn`은 확인하지 않는다.

- [ ] **Step 4: 통과 확인**

Run: `npm test`
Expected: PASS

---

### Task 4: action과 페이지를 DB 함수로 전환

**Files:**
- Modify: `src/lib/api.ts`, `src/lib/attend.ts`, `src/lib/memberPage.ts`
- Modify: `src/action/{attend,class,code,member}.action.ts`
- Modify: `src/app/(admin)/(others-pages)/{attend,attend-status,class,code}/page.tsx`
- Modify: `src/components/member/MemberFormModal.tsx` (`import type { ActionResult }`)
- Test: `src/lib/api.test.ts`, `src/action/action.test.ts`

**Interfaces:**
- Consumes: Task 2, 3의 함수
- Produces (`src/lib/api.ts`. `ActionResult`, `fail`, `validate`는 유지, `getJson`, `sendRequest`는 삭제):
  - `runAction(pagePath: string, task: (userId: string) => Promise<unknown>): Promise<ActionResult>`
  - `loadError(message: string, err: unknown): string` (로그를 남기고 `message`만 돌려준다)

- [ ] **Step 1: 실패하는 테스트 작성**

`next-auth`의 `getServerSession`, `next/cache`의 `revalidatePath`, `@/server/*`를 mock 한다.

```ts
it("세션이 없으면 작업을 실행하지 않는다", ...) // task 호출 0회, error "로그인 정보가 없습니다. 다시 로그인해 주세요."
it("성공하면 경로를 다시 검증한다", ...)
it("중복 키", ...) // task reject({ code: "P2002" }) → "이미 등록된 코드입니다."
it("대상 없음", ...) // { code: "P2025" } → "처리에 실패했습니다 : 대상을 찾을 수 없습니다."
it("그 밖의 오류는 원문을 숨긴다", ...) // Error("db.host:6543") → "처리에 실패했습니다 : 서버 오류가 발생했습니다."
it("loadError는 원문을 돌려주지 않는다", ...) // loadError("코드를 불러오지 못했습니다.", new Error("db.host")) === "코드를 불러오지 못했습니다."

// action.test.ts
it.each([
  [{ memberId: 1, attendYn: "X", bigo: "" }],
  [{ memberId: "1", attendYn: "Y", bigo: "" }],
])("잘못된 출석 값은 저장하지 않는다", ...) // status false, saveAttend 호출 0회
it("선생님 등록은 화면 항목만 넘긴다", ...) // values에 password "x", mngrSe "A" 추가해도 createMember에는 mngrSe "T", password는 생년월일 8자리
```

- [ ] **Step 2: 실패 확인**

Run: `npm test`
Expected: 새 테스트 FAIL.

- [ ] **Step 3: `src/lib/api.ts`와 action 4개 수정**

action의 입력 검사와 문구는 그대로 두고 HTTP 호출만 `runAction(경로, (userId) => 서버함수(...))`로 바꾼다. `saveAttendAction`은 `classId`가 문자열인지, `memberId`가 정수인지, `attendYn`이 `"Y"`/`"N"`인지, `bigo`가 문자열인지 확인하고, 틀리면 `fail("저장할 값이 올바르지 않습니다.")`. 기존의 조회 후 POST/PATCH 분기는 `saveAttend`가 대신한다.

- [ ] **Step 4: 페이지와 `memberPage.ts` 수정**

`getJson` 호출을 `listCodes`, `getCode`, `listClasses`, `listMembers`, `listAttends`로 바꾼다. catch의 `` `... : ${err}` ``는 `loadError("... .", err)`로 바꾼다. DB를 직접 읽으므로 `class`, `code` 페이지에는 `export const dynamic = "force-dynamic"`을 둔다. `lib/attend.ts`의 `attendQuery`는 삭제한다. 셀출석보고 action은 건드리지 않는다.

- [ ] **Step 5: 통과 확인**

Run: `npm test`, `npx tsc --noEmit`, `npx eslint .`
Expected: 테스트 PASS, 타입 오류 1건, lint 오류 4건(기존). `src/` 안에 `getJson`, `sendRequest`가 남지 않는다.

---

### Task 5: 빌드와 실제 DB 확인

**Files:**
- Modify: `checklist.md`, `context-notes.md`

- [ ] **Step 1: 빌드**

Run: `npm run build`
Expected: 성공. `ReportForm1.tsx` 타입 오류로 실패하면 그 줄만 고치고 사용자에게 알린다.

- [ ] **Step 2: 접속 정보 노출 확인**

Run: `.next/static`에서 `pooler.supabase.com`, `DATABASE_URL` 검색
Expected: 일치 없음.

- [ ] **Step 3: 읽기 전용 확인**

API 서버 없이(8000번 포트가 비었는지 확인. 사용자가 띄운 서버는 끄지 말고 `NEXT_PUBLIC_API_SERVER_URL`을 닿지 않는 주소로 바꿔) `npm run start`를 임시 포트로 띄운다. `/class`, `/code` 응답에 오류 문구가 없는지 확인하고, 로그인이 필요한 화면은 `/signin`으로 보내지는지 확인한다. 로그인 후 화면은 사용자에게 확인을 요청한다. 확인 뒤 띄운 프로세스를 종료한다.

- [ ] **Step 4: 저장·삭제 확인 여부를 사용자에게 묻는다**

운영 데이터이므로 승인 전에는 저장·삭제를 하지 않는다.

- [ ] **Step 5: 문서 갱신**

`checklist.md`를 체크하고, 남은 확인 항목과 배포 시 필요한 환경 변수(`DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`)를 `context-notes.md`에 적는다.
