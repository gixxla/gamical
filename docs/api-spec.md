# Gamical(게이미컬) · API Spec

v0.9 · 2026-12-30 · 작성 gixxla

## 인증

| 등급       | 대상           | 방식                                                                  |
|------------|----------------|-----------------------------------------------------------------------|
| **Public** | 일정 정적 파일 | CloudFront, 인증 없음                                                 |
| **IAM**    | 사용자 API     | Cognito Identity Pool 자격 증명으로 SigV4 서명 → API Gateway IAM 인증 |

### 흐름

1.  **v0 익명:** 첫 실행 → Identity Pool에서 비인증 ID 발급 → 임시 자격 증명 → 요청에 서명.
2.  **v1 로그인(선택):** 구글·애플 로그인 → User Pool 토큰 → Identity Pool에 토큰 전달 → 기존 익명 ID가 계정에 연결돼 같은 ID 유지 → 인증 자격 증명으로 서명.
3.  **사용자 식별:** 서버는 `requestContext.identity.cognitoIdentityId`만 신뢰. 앱이 보내는 ID는 사용하지 않음.
4.  **로그아웃(v1):** 기기의 설정과 캐시된 사용자 데이터 삭제 후 새 익명 ID로 재시작(같은 기기를 다른 사람이 써도 설정이 섞이지 않음). 일정 데이터 캐시는 유지. 예약된 로컬 알림 전부 취소 후 온보딩으로 복귀. 서버의 설정은 유지되어 같은 계정으로 다시 로그인하면 복원.
5.  **계정 삭제(v1):** 앱에서 로그인을 제공하므로 앱 안 계정 삭제 필수(App Store 정책). `DELETE /me`가 DynamoDB 항목, User Pool 사용자, Identity Pool의 ID 삭제. Apple로 로그인한 계정은 애플 토큰도 해지(Sign in with Apple REST API의 revoke, 애플 요구사항). 이후 앱은 로그아웃과 같이 기기 설정과 예약 알림을 비우고 새 익명 ID로 온보딩부터 시작.
6.  **애플 로그인:** iOS에 구글 로그인을 넣으므로 함께 제공. 이메일 로그인은 미제공(요청이 생기면 추가).

## 엔드포인트

### 일정 데이터 (CloudFront)

| 엔드포인트                       | 인증   | 설명                                                                                                                                                                                                                           | 버전 |
|----------------------------------|--------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------|
| GET `/data/manifest.json`        | Public | 데이터 형식 버전(dataSchemaVersion), 생성 시각, 게임별·공휴일 파일 이름(해시 포함). CloudFront 캐시를 짧게(약 1분) 두어 새 배포를 바로 반영. 앱이 처리할 수 없는 형식 버전이면 기존 캐시를 계속 쓰고 앱 업데이트 안내 | v0   |
| GET `/data/games.json`           | Public | 게임 목록(id, 이름, 기본 별명 nickname, 리셋 시각 resetTime, isGlobalSync)                                                                                                                                                     | v0   |
| GET `/data/{gameId}.{hash}.json` | Public | 그 게임의 ScheduleType, PickupTargetType, Attribute, PickupTarget, Schedule 묶음. 파일 이름에 내용 해시가 붙어 있어 장기 캐시 가능(manifest가 현재 이름을 알려줌)                                                          | v0   |
| GET `/data/holiday.{hash}.json`  | Public | 공휴일. 파일 이름에 내용 해시가 붙어 있어 장기 캐시 가능(manifest가 현재 이름을 알려줌)                                                                                                                                       | v0   |

- 캐시(객체의 Cache-Control): 해시가 붙은 파일 `public, max-age=31536000, immutable`(이름이 내용을 따라 바뀜), manifest.json·games.json `public, max-age=60`(고정 주소라 새 배포를 바로 반영)
- 업로드 순서: 해시 파일 → games.json → manifest.json(manifest가 가리키는 파일이 먼저 존재)
- 이전 해시 파일: 이번 배포에 없고 7일이 지난 파일만 삭제(직전 manifest를 받은 기기가 예전 이름으로 요청할 수 있음)

### 사용자 (API Gateway)

| 엔드포인트                  | 인증 | 설명                                                   | 버전 |
|-----------------------------|------|--------------------------------------------------------|------|
| GET `/me`                   | IAM  | profile + games 전부(접근 패턴 1)                      | v0   |
| PATCH `/me/profile`         | IAM  | 알림 설정(당일·3일 전 켜짐과 시각), 카드에 주기 콘텐츠 표시 변경 | v0   |
| PUT `/me/games/{gameId}`    | IAM  | 게임 추가 또는 색·별명 변경(없으면 만들고 있으면 바꿈) | v0   |
| DELETE `/me/games/{gameId}` | IAM  | 게임 삭제                                              | v0   |
| PUT `/me/games/order`       | IAM  | 우선순위(레인 순서) 한 번에 바꾸기                     | v0   |
| POST `/me/feedback`         | IAM  | 문의 보내기(일정 오류 제보·게임 추가 건의·기타 문의)   | v0   |
| DELETE `/me`                | IAM  | 계정과 사용자 데이터 전부 삭제                         | v1   |

v1 로그인 연결은 Cognito SDK가 처리하므로 별도 엔드포인트가 없습니다.

### 투두 [V2]

| 엔드포인트                     | 인증 | 설명                    | 버전 |
|--------------------------------|------|-------------------------|------|
| GET `/me/todos?limit=&cursor=` | IAM  | 투두 목록(페이지네이션) | V2   |
| POST `/me/todos`               | IAM  | 투두 추가               | V2   |
| PATCH `/me/todos/{todoId}`     | IAM  | 투두 수정·완료          | V2   |
| DELETE `/me/todos/{todoId}`    | IAM  | 투두 삭제               | V2   |

## 요청 · 응답 바디

### GET /data/manifest.json 응답

```json
{ "dataSchemaVersion": 1, "generatedAt": "2026-12-21T07:00:00.000Z",
  "games": { "hsr": "hsr.a1b2c3d4.json", "nikki": "nikki.e5f6a7b8.json" },
  "holiday": "holiday.c9d0e1f2.json" }
```

- games: gameId → 그 게임의 묶음 파일 이름. 해시는 내용 sha256의 앞 8자
- holiday: 공휴일 파일 이름
- games.json은 고정 주소라 manifest에 미포함

### GET /me 응답

```json
{ "profile": { "schemaVersion": 1,
               "notify": { "dDay": { "isOn": true, "time": "09:00" }, "d3": { "isOn": false, "time": "09:00" } },
               "isCycleOnCard": true,
               "updatedAt": "…" },
  "games": [ { "gameId": "hsr", "priority": 1, "color": "#7094C4",
               "nickname": "스타레일", "updatedAt": "…" } ] }
```

### PUT /me/games/{gameId}

```json
{ "color": "#7094C4", "nickname": "스타레일" }
```

- 새 게임이면 priority는 맨 뒤. 온보딩에서는 별명을 묻지 않으므로 앱이 games.json의 기본 별명(nickname) 전송.
- color는 10개 견본 중 하나, 다른 게임과 중복 불가(COLOR_IN_USE).
- nickname은 1~4자.
- games.json에 있는 gameId만 허용(UNKNOWN_GAME). Lambda가 S3의 games.json을 읽어 메모리에 두고 5분마다 갱신. 이 요청에서만 필요하고, 게임이 추가돼도 API 재배포 불필요.
- 저장: PROFILE 읽기 → 5개 제한·색 중복·gameId 검사 → updatedAt 조건부 쓰기(ERD 쓰기 방식). 동시 요청과 겹치면 서버가 다시 읽어 재시도.

### PUT /me/games/order

```json
{ "order": ["hsr", "efd", "nikki", "ark"] }
```

- 사용자가 추가한 게임과 정확히 같은 집합만 허용(ORDER_MISMATCH).
- 서버는 PROFILE의 games 맵에서 priority를 한 번에 변경.

### PATCH /me/profile

PROFILE 항목이 없으면 새로 만듭니다(첫 저장). GET /me는 PROFILE이 없으면 기본값(당일 켜짐 09:00, 3일 전 꺼짐 09:00, 카드에 주기 콘텐츠 표시 켜짐)을 돌려줍니다. 보낸 항목만 바꿉니다(예: d3만 보내면 dDay와 isCycleOnCard는 그대로).

```json
{ "notify": { "dDay": { "isOn": true, "time": "HH:MM" }, "d3": { "isOn": false, "time": "HH:MM" } },
  "isCycleOnCard": true }
```

### POST /me/feedback

```json
{ "type": "scheduleError" | "gameRequest" | "other",
  "gameId": "hsr", "scheduleId": "hsr.p.2026-11-05.acheron",
  "text": "…", "sourceUrl": "https://…",
  "gameName": "…", "email": "…", "consent": true,
  "appVersion": "0.1.0", "device": "iOS 18.1 · iPhone 15" }
```

- 종류별 필드
    - `scheduleError`: gameId(필수), scheduleId(필수, "목록에 없는 일정"이면 null), text(필수, 300자), sourceUrl(선택).
    - `gameRequest`: gameName(필수).
    - `other`: email(필수, 형식 검사), text(필수, 300자), consent(필수, true).
- appVersion·device는 앱이 자동 입력. Guest ID는 서버가 Cognito ID로 첨부(앱이 보내지 않음).
- 서버는 `gamical-feedback`에 이슈를 만들고 종류와 게임을 라벨로 부착. 성공 시 202.
- 사용자당 전송 횟수 제한(값은 구현 때 결정). 초과 시 RATE_LIMITED.
- 앱은 "목록에 없는 일정"을 고르지 않는 한 진행 중·예정 일정만 선택지로 표시.

## 페이지네이션

- **v0·v1:** 없음. 사용자당 게임 설정이 몇 개뿐이라 GET /me 한 번에 전부 수신.
- **V2 투두:** 커서 방식. `limit` 기본 50·최대 100, `cursor`는 DynamoDB LastEvaluatedKey를 감싼 불투명 문자열. 응답에 `nextCursor`(없으면 끝).
- 일정 데이터는 게임별 파일 단위로 받으므로 페이지네이션 없음.

## 요청 보호

- 앱은 모든 요청에 설정 형식 버전을 헤더 `X-Gamical-Schema`로 전송.
- 모든 엔드포인트에서 요청 바디를 스키마로 검사(형식·길이·허용 값). 실패 시 VALIDATION_FAILED.
- 요청 바디 최대 4KB(V2 투두 제외). 초과 시 PAYLOAD_TOO_LARGE.
- 사용자당 게임 설정 최대 5개(packages/shared 상수). 초과 시 GAME_LIMIT_REACHED. 게임 설정이 PROFILE 한 항목에 있어 동시 요청에서도 5개 초과 불가.
- API Gateway 호출 제한(throttling). 초과 시 RATE_LIMITED.

## 공통 에러

```json
{ "error": { "code": "COLOR_IN_USE", "message": "다른 게임이 이미 쓰는 색이에요.",
             "details": { "field": "color" } } }
```

| 코드                       | HTTP    | 언제                                                                                         |
|----------------------------|---------|----------------------------------------------------------------------------------------------|
| VALIDATION_FAILED          | 400     | 필드 형식 오류(별명 1~4자 아님, 견본에 없는 색, 시각 형식 등). details에 필드별 이유     |
| PAYLOAD_TOO_LARGE          | 413     | 요청 바디 상한 초과                                                                      |
| UNKNOWN_GAME               | 400     | games.json에 없는 gameId                                                                     |
| GAME_NOT_ADDED             | 404     | 추가하지 않은 게임의 삭제·수정 시도                                                        |
| COLOR_IN_USE               | 409     | 다른 게임이 이미 쓰는 색                                                                     |
| GAME_LIMIT_REACHED         | 409     | 게임 5개 상태에서 새 게임 추가 시도                                                 |
| ORDER_MISMATCH             | 409     | order 배열과 사용자 게임 목록 불일치                                           |
| SCHEMA_VERSION_UNSUPPORTED | 409     | 앱이 헤더 `X-Gamical-Schema`로 보낸 설정 형식 버전을 서버가 처리 불가(앱 업데이트 필요) |
| UNAUTHORIZED               | 401/403 | 서명 없음 또는 잘못된 서명(API Gateway가 반환)                                                     |
| NOT_FOUND                  | 404     | 없는 리소스                                                                                  |
| RATE_LIMITED               | 429     | 요청 과다(API Gateway 스로틀)                                                         |
| INTERNAL                   | 500     | 서버 오류                                                                                    |

## 동기화 · 오프라인

오프라인 모드를 따로 두지 않습니다. 기기에 먼저 저장하는 구조라 오프라인에서도 그대로 동작합니다.

### 동기화 시점

| 무엇                  | 언제                                                                                                                                                       |
|-----------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------|
| 일정 데이터 확인      | 앱 시작, 앱이 다시 앞으로 나올 때. manifest만 먼저 받고, 사용자가 고른 게임(최대 5개) 중 해시가 바뀐 파일만 재수신. 고르지 않은 게임의 파일은 미수신 |
| 알림 예약 다시 맞추기 | 일정 데이터가 바뀌었을 때, 알림 설정을 바꿨을 때                                                                                                           |
| 백그라운드 확인       | OS가 허락하는 범위에서 주기적으로(보장 없음). 앱을 오래 열지 않아도 알림이 최신 일정을 반영하기 위함                                                            |
| 설정 올리기           | 변경 즉시. 오프라인이면 대기열에 넣고 온라인 전환 시 순서대로 재시도                                                                                      |
| 설정 내려받기         | 앱 시작 시 GET /me. 기기와 서버가 다르면 updatedAt이 늦은 쪽 우선(v1 여러 기기)                                                                          |

### 오프라인에서

| 기능                     | 오프라인                              |
|--------------------------|---------------------------------------|
| 달력·카드·상세 목록·검색 | 마지막으로 받은 데이터로 동작         |
| 카운트다운·알림          | 기기 시계와 기기 예약으로 동작        |
| 설정 변경                | 기기에 저장 후 온라인 시 업로드 |
| 새 일정 받기             | 온라인 전환 시 |
| 첫 실행                  | 불가(design-rules.md 첫 실행 오프라인) |
