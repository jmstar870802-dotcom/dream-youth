# dream-youth 풀스택 전환 설계

## 의도
지금은 화면(dream-youth)과 API 서버(dream-sheet-server)를 따로 띄운다. dream-youth가 쓰는 서버 기능을 Next.js 안으로 옮겨, dream-youth 하나로 개발·실행·배포한다.

## 목표
- dream-youth의 로그인, 코드관리, 반코드관리, 선생님관리, 학생관리, 출석관리, 출결현황이 API 서버 없이 지금과 똑같이 동작한다.
- 화면 코드는 Prisma로 DB를 직접 조회·저장한다.
- `NEXT_PUBLIC_API_SERVER_URL` 없이 위 기능이 동작한다.

## 비목표
- 악보(`/sheet`)와 콘티(`/conti`)는 옮기지 않는다. 기존 서버에 그대로 두고 `dream-sheet`가 계속 사용한다.
- `dream-sheet-server`, `dream-sheet` 폴더는 수정하지 않는다.
- DB 구조를 바꾸지 않는다. 데이터 이전도 없다.
- 암호 해시, 권한(관리자 구분)별 제어 추가, 셀보고 기능 구현, 템플릿 예제 페이지 정리.

## 실패로 보는 경우
- 운영 DB의 구조나 데이터가 전환 작업 때문에 바뀐다.
- 응답에 암호가 섞여 브라우저로 내려간다.
- DB 접속 정보가 git에 올라갈 수 있는 파일이나 클라이언트 번들에 들어간다.
- 로그인하지 않은 요청이 저장·삭제를 할 수 있다.

## 제약
- Next.js 16.4, Node 24. 서버는 Prisma 7 + `@prisma/adapter-pg`, DB는 Supabase PostgreSQL이다.
- DB는 `dream-sheet-server`와 함께 쓴다. **schema의 주인은 `dream-sheet-server`다.** dream-youth에서는 `prisma generate`만 실행하고 `db push`, `migrate`는 실행하지 않는다. 서버의 마이그레이션 폴더는 현재 schema보다 뒤처져 있어, `migrate`는 데이터를 지울 수 있다.
- 서버의 출석·반·코드 기능은 아직 커밋되지 않은 작업본에 있다. 작업본 파일을 기준으로 옮긴다.
- dream-youth의 git 저장소 루트는 `D:/VSCode`이고 커밋이 없다. 이전 결정대로 커밋하지 않고, 작업 전에 dream-youth를 백업한다(`node_modules`, `.next` 제외).

## 접근 방식
1. **화면에서 DB 함수를 직접 호출한다. 채택.** server component와 server action이 `src/server/`의 함수를 부른다. HTTP 계층이 없어지고, 인증 없는 회원 API를 밖에 열지 않아도 된다.
2. Next.js Route Handler(`/api/...`)로 NestJS API를 똑같이 만든다. 화면 수정은 적지만 자기 서버를 HTTP로 다시 부르게 되고, 인증 없는 API가 그대로 노출된다.
3. 두 앱을 한 폴더에 두고 함께 실행한다. 빠르지만 여전히 두 프로세스다. 사용자가 1안(Next.js 하나)을 골라 제외.

## 구조
| 파일 | 역할 |
|---|---|
| `prisma/schema.prisma` | 서버의 현재 schema 복사본(악보·콘티 모델 포함, 수정 금지) |
| `prisma.config.ts` | `prisma generate` 설정 |
| `src/generated/prisma/` | 생성 결과. git 제외 |
| `src/server/db.ts` | PrismaClient 하나를 만들어 재사용(개발 중 hot reload에서도 하나) |
| `src/server/member.ts` | 로그인, 회원 조회·등록·수정·삭제 |
| `src/server/code.ts` | 공통코드 마스터·디테일 |
| `src/server/class.ts` | 반정보 |
| `src/server/attend.ts` | 출석부 |

`src/server/`는 서버 전용이다(`server-only`). server action 파일로 만들지 않는다. `"use server"`로 내보내면 누구나 호출할 수 있기 때문이다.

`src/lib/api.ts`의 `getJson`, `sendRequest`(HTTP 호출)는 없애고, 저장 공통 처리(세션에서 `userId` 읽기, 오류 문구, `revalidatePath`)만 남긴다.

## 동작 규칙 (서버와 동일하게 유지)
- 회원 조회·저장 결과에는 `password`를 넣지 않는다. 회원 등록·수정 시 날짜는 ISO 8601 문자열로 직접 넣는다.
- `CodeMaster`, `CodeDetail`, `ClassInfo`의 날짜는 DB가 `Date`로 돌려준다. 화면 타입(문자열)에 맞게 ISO 문자열로 바꿔 넘긴다.
- 코드 디테일은 `cdSysDef` 순, 반은 `classId` 순. 출석부는 날짜 내림차순·반 순, 디테일은 `memberId` 순.
- 출석부 생성 시 디테일의 `classId`, `insertId`, `insertDate`는 마스터 값이다. 수정은 `memberId` 기준 upsert이며 하나의 트랜잭션이다. `insertId`, `insertDate`는 유지하고, `bigo`가 빈 문자열이면 지운다.
- 중복 키는 "이미 등록된 코드입니다.", 대상이 없거나 그 밖의 DB 오류는 "처리에 실패했습니다 : ..." 문구를 보여 준다. 화면에 DB 접속 정보가 섞인 오류 원문은 내보내지 않고 서버 로그에 남긴다.
- 저장·삭제 action은 지금처럼 세션의 `userId`가 없으면 거절한다.
- 지금 서버의 `ValidationPipe`가 하던 검사는 action이 맡는다. 화면에서 온 값만 골라 저장하고, 출석 저장은 `memberId`가 정수인지, `attendYn`이 `Y`/`N`인지 확인한다.

## 로그인
`authorize`가 HTTP 대신 `src/server/member.ts`를 부른다. 아이디·암호가 모두 있어야 조회하고, 지금처럼 평문 비교를 한다(DB를 기존 서버와 함께 쓰므로). 기존 서버는 `useYn`을 확인하지 않으므로 그대로 둔다. 세션에 담는 항목은 지금과 같다.

## 환경 변수
- `DATABASE_URL`은 `dream-youth/.env.local`에 둔다. `.env`는 지금 git 제외 대상이 아니다. 값은 `dream-sheet-server/.env`에서 복사한다.
- `NEXT_PUBLIC_API_SERVER_URL`은 셀출석보고 action만 참조하게 된다. 그 action이 부르는 `/api/report/saveCellReport`는 서버에도 없어 지금도 동작하지 않고, 메뉴도 숨겨져 있다. 코드는 두고 값만 남겨 둔다.

## 검증
- 프런트에 테스트 도구가 없어 `vitest`를 개발 의존성으로 추가하고, `src/server/`와 server action을 Prisma를 흉내 낸 객체로 테스트한다(테스트 먼저).
- 타입 검사, lint, `next build`를 실행한다. 작업 전부터 있던 타입 오류 1건(`ReportForm1.tsx`)과 lint 오류 4건은 남긴다. 그 타입 오류로 `next build`가 실패하면 그 줄만 고치고 알린다.
- API 서버를 끈 상태에서 실제 DB를 읽기 전용으로 확인한다. 저장·삭제는 운영 데이터이므로 확인용 항목을 만들어 확인한 뒤 지울지 사용자에게 먼저 묻는다.

## 남는 점
- 회원 관련 코드가 당분간 두 곳에 있다.
- 기존 서버의 `/member`, `/code` 등은 계속 인증 없이 열려 있다. 이 전환으로 해결되지 않는다.
- 배포 환경에는 `DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`을 설정해야 한다. 배포 작업 자체는 범위 밖이다.

## 구현자 재량
`src/server/` 함수 이름과 시그니처, 테스트 파일 배치, 문서(`checklist.md`, `context-notes.md`) 갱신 방식.
