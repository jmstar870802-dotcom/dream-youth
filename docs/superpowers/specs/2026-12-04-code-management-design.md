# 코드관리 화면 설계

## 의도
공통코드(`CodeMaster`, `CodeDetail`)를 화면에서 조회·등록·수정·삭제할 수 있게 한다.

## 목표와 비목표
- 목표. `src/types/types.ts`에 타입 추가, 셀출석보고 위에 "코드관리" 메뉴(`/code`) 추가, 마스터-디테일 화면 구현.
- 비목표. 서버(`dream-sheet-server`) 수정, DB 테이블 생성·마이그레이션, 검색·페이지네이션, 권한 제어.

## 제약
- 서버 API는 이미 있다. `GET/POST /code`, `GET/PATCH/DELETE /code/:cdField`, `POST /code/:cdField/detail`, `PATCH/DELETE /code/:cdField/detail/:cdSysDef`.
- `GET /code`는 마스터만, `GET /code/:cdField`는 디테일(`codeDetail`)까지 반환한다.
- 생성 시 `insertId`, 수정 시 `updateId`가 필수다.

## 접근 방식
1. 한 화면에 마스터(왼쪽)와 디테일(오른쪽)을 배치한다. **채택.** 마스터를 바꿔 가며 디테일을 바로 확인할 수 있다.
2. 마스터 목록 페이지와 디테일 페이지를 분리한다. 오갈 때마다 화면이 바뀌어 불편하므로 제외.

## 화면
- 넓은 화면은 좌우, 좁은 화면은 위아래 배치.
- 선택한 마스터 행을 강조한다. 선택 전 디테일 영역에는 안내 문구를 보여 준다.
- 추가·수정은 팝업. 키(`cdField`, `cdSysDef`)는 수정할 수 없다.
- 삭제 전에 확인을 받는다. 마스터 삭제 시 디테일도 삭제된다.
- `insertId`, `updateId`는 로그인한 사용자의 ID로 기록한다.

## 구현자 재량
컴포넌트 분리 방식, 서버 호출 방식(기존 server action 패턴 우선).
