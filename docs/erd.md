# Gamical(게이미컬) · Data Model (ERD)

v0.14 · 2026-12-30 · 작성 gixxla

## 개요

데이터는 두 곳에 나뉘어 저장됩니다.

| 구분                                                     | 저장 위치                       | 쓰는 쪽                    |
|----------------------------------------------------------|---------------------------------|----------------------------|
| 일정 데이터(게임·일정 유형·속성·픽업 대상·일정)와 공휴일 | Git 저장소 JSON → S3/CloudFront | 운영자가 쓰고, 앱은 읽기만 |
| 사용자 데이터(설정, v2 투두)                             | DynamoDB 단일 테이블            | 사용자 본인                |

- **PK 전략:** 일정 데이터는 사람이 읽는 문자열 ID. 이유: 번호를 매겨 줄 DB 없음, 사람·AI가 동시에 PR을 올려도 충돌 없음, PR에서 바로 읽힘. 사용자 데이터는 Cognito가 발급한 ID.
- **이름:** 엔티티는 단수형 PascalCase. 필드·JSON 키·DynamoDB 속성·API 바디는 camelCase. 대분류 필드는 모두 `kind`. `~At`은 날짜와 시각, `~Time`은 시각(HH:MM)만. 저장소 파일 이름은 소문자. FK와 ID 배열은 `{엔티티}Id` / `{엔티티}Ids` 규칙(예: pickupTargetId, pickupTargetIds), 연결 엔티티 이름은 뜻 기준(예: PickupFeature, TargetAttribute).
- **관계:** FK는 비식별 관계. 연결 엔티티(PickupFeature, TargetAttribute)만 두 FK를 묶은 복합 PK라 식별 관계.
- **과거 기록:** 픽업·이벤트 모두 최근 1년부터 입력, 그 전은 차차 추가.

### 엔티티 이름

| 엔티티           | 한글명         | 역할                                         |
|------------------|----------------|----------------------------------------------|
| Game             | 게임           |                                              |
| ScheduleType     | 일정 유형      | 게임별 일정 분류                             |
| Schedule         | 일정           |                                              |
| PickupTargetType | 픽업 대상 유형 | 게임별 픽업 대상 분류(캐릭터, 광추, 의상 등) |
| Attribute        | 속성           | 속성·직업군·무기 종류·의상 스타일              |
| PickupTarget     | 픽업 대상      | 픽업에 걸리는 캐릭터·무기·의상               |
| PickupFeature    | 픽업 구성      | 일정(픽업) ↔ 픽업 대상 연결                  |
| TargetAttribute  | 대상 속성      | 픽업 대상 ↔ 속성 연결                        |

## 논리 관계도

```mermaid
erDiagram
  Game ||--o{ ScheduleType : has
  Game ||--o{ Schedule : has
  Game ||--o{ PickupTargetType : has
  Game ||--o{ PickupTarget : has
  Game ||--o{ Attribute : has
  ScheduleType ||--o{ Schedule : classifies
  PickupTargetType ||--o{ PickupTarget : classifies
  Schedule ||--o{ PickupFeature : features
  PickupTarget ||--o{ PickupFeature : "featured in"
  PickupTarget ||--o{ TargetAttribute : has
  Attribute ||--o{ TargetAttribute : tags

  Game {
    string id PK
  }
  ScheduleType {
    string id PK
    string gameId FK
  }
  Attribute {
    string id PK
    string gameId FK
  }
  PickupTargetType {
    string id PK
    string gameId FK
  }
  PickupTarget {
    string id PK
    string gameId FK
    string pickupTargetTypeId FK
  }
  Schedule {
    string id PK
    string gameId FK
    string scheduleTypeId FK
  }
  PickupFeature {
    string scheduleId PK,FK
    string pickupTargetId PK,FK
  }
  TargetAttribute {
    string pickupTargetId PK,FK
    string attributeId PK,FK
  }
```

- 게임마다 일정 유형, 픽업 대상 유형, 속성, 픽업 대상, 일정 보유
- 일정과 픽업 대상은 같은 구조. 각각 유형(ScheduleType, PickupTargetType)에 속하고, 대분류(kind)와 게임별 이름·동작은 유형에서 결정
- 일정은 반드시 일정 유형 하나에 소속. 일정의 대분류와 띠 여부는 일정 유형에서 결정
- 픽업 하나에 픽업 대상 하나 이상(명방 한정 배너는 6성 2명). 메인 픽업만 입력(함께 나오는 낮은 등급은 제외)
- 픽업 대상 하나에 속성 여러 개 가능(스타레일 캐릭터: 속성 + 운명의 길). 광추와 캐릭터는 같은 운명의 길 속성을 함께 참조

## 엔티티

### Game · 게임

| 컬럼         | 타입   | 설명                                                                          |
|--------------|--------|-------------------------------------------------------------------------------|
| id **PK**    | string | 예: `hsr`, `nikki`, `efd`, `ark`                                              |
| name         | string | 공식 이름                                                                     |
| nickname     | string | 화면 표시용 기본 별명(1~4자). 사용자가 바꾼 값은 PROFILE.games의 nickname     |
| resetTime    | HH:MM  | 리셋 시각(KST)                                                                |
| isGlobalSync | bool   | 전 세계 서버가 같은 일정으로 진행되는지. false면 미래시가 있는 게임(명일방주) |

### ScheduleType · 일정 유형

| 컬럼        | 타입   | 설명                                                                       |
|-------------|--------|----------------------------------------------------------------------------|
| id **PK**   | string | 예: `hsr.type.limited`, `hsr.type.version`                                 |
| gameId *FK* | string | Game.id                                                                    |
| kind        | enum   | pickup \| event \| cycle \| version                                        |
| name        | string | 게임별 공식 용어(예: 캐릭터 이벤트 워프, 복각 헤드헌팅, 출석 체크, 이상 중재, 버전) |
| isBand      | bool   | 이 유형의 일정이 기준선(띠)을 이루는지                                     |

### Attribute · 속성

| 컬럼        | 타입   | 설명                                                                                  |
|-------------|--------|---------------------------------------------------------------------------------------|
| id **PK**   | string | 예: `hsr.element.lightning`, `hsr.class.nihility`                                     |
| gameId *FK* | string | Game.id                                                                               |
| kind        | enum   | element(속성) \| class(직업군·운명의 길) \| weaponType(무기 종류) \| style(의상 스타일) |
| name        | string | 화면 표기(예: 번개, 허무, 가드, 한손검)                                               |

### PickupTargetType · 픽업 대상 유형

| 컬럼           | 타입   | 설명                                                              |
|----------------|--------|-------------------------------------------------------------------|
| id **PK**      | string | 예: `hsr.target.character`, `hsr.target.lightcone`                |
| gameId *FK*    | string | Game.id                                                           |
| kind           | enum   | character \| weapon \| outfit                                     |
| name           | string | 게임별 공식 이름(예: 캐릭터, 광추, 오퍼레이터, 의상)              |
| attributeRules | object | 이 유형에 붙는 속성 kind와 개수(예: `{"element": 1, "class": 1}`) |

### PickupTarget · 픽업 대상

| 컬럼                    | 타입   | 설명                                                                                             |
|-------------------------|--------|--------------------------------------------------------------------------------------------------|
| id **PK**               | string | 예: `hsr.acheron`                                                                                |
| gameId *FK*             | string | Game.id                                                                                          |
| pickupTargetTypeId *FK* | string | PickupTargetType.id (필수). 대분류(character·weapon·outfit)는 PickupTargetType.kind에서 참조 |
| name                    | string | 이름                                                                                             |
| rarity                  | int    | 등급(1 이상 정수, 예: 5, 6)                                                                      |

### TargetAttribute · 대상 속성

| 컬럼                       | 타입   | 설명            |
|----------------------------|--------|-----------------|
| pickupTargetId **PK** *FK* | string | PickupTarget.id |
| attributeId **PK** *FK*    | string | Attribute.id    |

### Schedule · 일정

| 컬럼                | 타입     | 설명                                                                                          |
|---------------------|----------|-----------------------------------------------------------------------------------------------|
| id **PK**           | string   | 예: `hsr.p.2026-11-05.acheron`                                                                |
| gameId *FK*         | string   | Game.id                                                                                       |
| scheduleTypeId *FK* | string   | ScheduleType.id (필수). 일정의 대분류(픽업·이벤트·주기·버전)는 ScheduleType.kind에서 참조 |
| name                | string   | 이름(버전은 "3.7" 등)                                                                         |
| startAt             | ISO8601  | 시작 일시, `YYYY-MM-DDTHH:MM+09:00`(KST, 초 없음)                                             |
| endAt               | ISO8601 \| null | 종료 일시(필수 키). null이면 "다음 버전 전까지"(버전이 있는 게임만). (키 누락 실수와 구분) |
| round               | int      | 복각 회차(선택, 1 이상). 엔드필드 재구축 헤드헌팅·재구축 신청에서만 사용                      |
| isEstimated         | bool     | 추정 일정인지. isGlobalSync=false인 게임만 true 가능                                          |
| source              | url      | 출처(필수). 추정이면 추산 근거                                                                |

### PickupFeature · 픽업 구성

| 컬럼                       | 타입   | 설명                                   |
|----------------------------|--------|----------------------------------------|
| scheduleId **PK** *FK*     | string | Schedule.id (ScheduleType.kind=pickup) |
| pickupTargetId **PK** *FK* | string | PickupTarget.id                        |

### 픽업 대상 유형별 attributeRules

| 게임 · 픽업 대상 유형 | kind      | attributeRules     |
|-----------------------|-----------|--------------------|
| 스타레일 캐릭터       | character | element 1, class 1 |
| 스타레일 광추         | weapon    | class 1            |
| 엔드필드 오퍼레이터   | character | element 1, class 1 |
| 엔드필드 무기         | weapon    | weaponType 1       |
| 명일방주 오퍼레이터   | character | class 1            |
| 니키 의상             | outfit    | style 1         |

### 게임별 isGlobalSync · 버전 유형

| 게임               | isGlobalSync | 버전 유형                  |
|--------------------|--------------|----------------------------|
| 스타레일           | true         | 있음                       |
| 인피니티 니키      | true         | 있음                       |
| 명일방주: 엔드필드 | true         | 있음                       |
| 명일방주           | false        | 없음(스테이지 이벤트가 띠) |

### 파생 규칙

- 일정의 대분류(픽업·이벤트·주기·버전) = ScheduleType.kind
- 픽업 대상의 대분류(캐릭터·무기·의상) = PickupTargetType.kind, 붙는 속성 규칙 = PickupTargetType.attributeRules
- 기준선(띠)을 이루는지 = ScheduleType.isBand. 버전이 있는 게임은 버전 유형에, 명일방주는 스테이지가 있는 이벤트 유형에 설정
- endAt이 null이면(버전이 있는 게임만): 띠는 다음 버전 시작일까지, 공지 전이면 흐려지게 끝. 화면에는 카운트다운 미표시

### 기기에만 두는 값

- 첫 실행 도움말 표시 여부(자동 팝업을 한 번만 띄우기 위한 표시), 마지막으로 받은 manifest, 대기 중인 설정 변경(오프라인 대기열)은 기기(MMKV)에만 저장
- 광고 제거 구매 여부는 RevenueCat이 관리하므로 DB에 없음
- 10색 팔레트, 별명 규칙, 게임 최대 5개는 packages/shared 상수로 앱과 API가 공유

### 검색 대상

Schedule.name, 연결된 ScheduleType.name, PickupTarget.name·등급(예: 5성), 연결된 PickupTargetType.name(예: 광추)과 Attribute.name을 모두 검색합니다.

## 저장소 구조와 검사

```text
gamical-data/
  games.json                 ← Game
  holiday.json               ← 공휴일(정적 데이터)
  hsr/
    schedule-type.json       ← ScheduleType
    pickup-target-type.json  ← PickupTargetType (+ attributeRules)
    attribute.json           ← Attribute
    pickup-target.json       ← PickupTarget + attributeIds 배열
    schedule/2026/11.json    ← Schedule + pickupTargetIds 배열 (시작 월 기준)
  nikki/ efd/ ark/ …
```

gameId는 저장소 JSON에 적지 않습니다. 게임 폴더 이름(`hsr/`)이 gameId이고, 배포 묶음 파일을 만들 때 채웁니다.

연결 엔티티는 따로 파일을 두지 않고 배열로 씁니다. TargetAttribute는 픽업 대상의 `attributeIds`, PickupFeature는 픽업의 `pickupTargetIds`입니다. 연결 배열 이름도 FK 규칙({엔티티}Id)을 따라 복수형 `~Ids`로 씁니다. 저장소에서는 편집하기 쉽게 월별 파일(`schedule/연도/월.json`)로 쓰고, 배포할 때 게임별 파일 하나로 합칩니다. 일정은 startAt(KST)이 속한 달의 파일에 둡니다. 두 달에 걸친 일정도 시작 월 파일에 둡니다. 시작일은 종료일보다 잘 바뀌지 않고, 일정 ID의 날짜와도 일치하기 때문입니다.

- 모든 데이터 파일은 객체 배열. 아래 JSON 예시는 배열의 항목 하나
- 각 엔티티 표에 없는 키 금지(오타 방지)
- ID는 영문 소문자·숫자·하이픈으로 된 조각을 점(.)으로 연결
- 이름(name, nickname)은 앞뒤 공백 없음
- 게임 폴더의 파일은 데이터가 없으면 생략 가능
- 월 파일 이름은 두 자리(예: `schedule/2026/01.json`)
- holiday.json이 없으면 검사 실패

```json
// games.json (일부)
{ "id": "hsr", "name": "붕괴: 스타레일", "nickname": "스타레일", "resetTime": "05:00",
  "isGlobalSync": true }

// hsr/pickup-target-type.json
{ "id": "hsr.target.lightcone", "kind": "weapon", "name": "광추",
  "attributeRules": { "class": 1 } }

// hsr/pickup-target.json
{ "id": "hsr.acheron", "pickupTargetTypeId": "hsr.target.character", "name": "아케론", "rarity": 5,
  "attributeIds": ["hsr.element.lightning", "hsr.class.nihility"] }

// hsr/schedule/2026/11.json
{ "id": "hsr.p.2026-11-05.acheron", "scheduleTypeId": "hsr.type.limited",
  "name": "…", "startAt": "2026-11-05T12:00+09:00", "endAt": "2026-11-26T14:59+09:00",
  "pickupTargetIds": ["hsr.acheron"], "isEstimated": false, "source": "https://…" }
```

### 검사 규칙 (GitHub Actions)

1.  게임에 속한 데이터(ScheduleType, PickupTargetType, Attribute, PickupTarget, Schedule)의 ID는 그 게임 ID와 점(.)으로 시작(예: `hsr.acheron`), 전체에서 중복 불가. 그 게임 ID는 파일이 있는 폴더 이름과 일치
2.  모든 FK는 실제로 있는 같은 게임의 ID만 참조
3.  버전 유형(kind=version)은 버전이 있는 게임에만 허용. endAt=null은 버전 유형이 있는 게임의 일정만 허용
4.  endAt이 null이 아니면 startAt \< endAt
5.  일정은 startAt(KST)의 연·월 파일(`schedule/연도/월.json`)에 위치
6.  ScheduleType.kind=pickup인 일정은 pickupTargetIds 1개 이상, 그 밖의 일정은 pickupTargetIds 없음
7.  PickupTarget의 attributeIds는 그 PickupTargetType의 attributeRules(속성 kind와 개수) 준수
8.  isEstimated=true는 isGlobalSync=false인 게임(미래시가 있는 게임)의 일정에만 허용
9.  source는 모든 일정에서 필수
10. 시각은 `YYYY-MM-DDTHH:MM+09:00` 형식(KST, 초 없음). 기기의 시간대 설정과 상관없이 같은 순간으로 읽히기 위한 조건
11. 통과 시 게임별 묶음 파일(각 항목에 gameId를 채움)과 공휴일 파일을 내용 sha256의 앞 8자가 붙은 이름(예: `hsr.a1b2c3d4.json`, `holiday.e5f6a7b8.json`)으로 생성하고, manifest·games.json과 함께 S3에 업로드. manifest 모양은 api-spec.md 일정 데이터

### 공휴일 (정적 데이터)

관계가 없어 엔티티로 그리지 않습니다. GitHub Actions가 한국천문연구원 특일 정보 API에서 받아 holiday.json을 만들고, 임시공휴일은 직접 추가합니다. API 키는 CI에만 있고 앱에는 없습니다.

| 컬럼   | 타입   | 설명                                                |
|--------|--------|-----------------------------------------------------|
| date   | date   | 공휴일 날짜                                         |
| name   | string | 이름                                                |
| source | enum   | api(한국천문연구원 특일 정보) \| manual(임시공휴일) |

### 수집 원칙

- 공식 공지 기준으로 운영자가 확인 후 게시(v1부터 AI 초안을 PR로). 한국 서버 기준
- 게임별 공식 출처
  - 스타레일: HoYoLAB 공식 공지
  - 인피니티 니키: Steam 뉴스(한국어)
  - 명일방주: 엔드필드: 공식 사이트 뉴스(한국어)
  - 명일방주: 공식 X로 먼저 조사하고, 빠진 내용은 운영자가 공식 네이버 카페에서 직접 확인
- 픽업 이름(Schedule.name)은 배너의 고유 이름만 입력(유형과 대상은 날짜 상세 목록의 부제에 따로 표시되므로)
  - 예: 넘실대는 금빛 파도(부제 "캐릭터 이벤트 워프 · 5성 양자 환락 「어벤츄린•웨이브」")
  - 스타레일 광추 워프는 대상 광추 이름을 빼고 신규는 "세월의 응고", 복각은 "거슬러 올라가는 기억"
  - 엔드필드 재구축 헤드헌팅·재구축 신청의 복각 회차는 이름이 아니라 round에 입력. 배너마다 따로 셈(예: 붉은색의 진주는 로시의 첫 복각이라 1, 다시 복각되면 2)
- 이벤트 유형 이름(ScheduleType.name)은 새로 짓지 않고 공식 표현에서 따온 이름 사용
  - 엔드필드: 버전 공지에 적힌 종류 그대로(예: 스토리 이벤트, 도전 이벤트)
  - 스타레일: 아래 표 기준. 위에서부터 먼저 맞는 유형 사용

    | 유형                       | 대상                                                                                        |
    | -------------------------- | ------------------------------------------------------------------------------------------- |
    | 출석 체크 이벤트           | 매일 로그인 보상(예: 별의 선물)                                                             |
    | 기간 한정 2배 드랍 이벤트  | 차원 분열, 꽃 피는 정원, 기묘한 영역                                                        |
    | 캐릭터 증정 이벤트         | 로그인하면 5성 캐릭터 지급(예: 교차하는 선율)                                               |
    | 콜라보 이벤트              | 공지에 콜라보 이벤트로 적힌 이벤트(예: 「웅나」 낙원 교향곡!)                               |
    | 상시 회고록 이벤트         | 기간이 끝나도 상시 회고록에서 할 수 있는 이벤트. 버전 안내의 "상시 보상" 표시로 판단         |
    | 기간 한정 이벤트           | 끝나면 사라지는 나머지 이벤트(예: 출발 준비)                                                |
- 픽업이 아닌 일정 이름은 이름만 보고 어떤 일정인지 알 수 있게 입력
  - 공식 공지에 전체 이름이 있으면 그대로(예: 위기 협약 시즌 #5 「적묵 작전」)
  - 회차에 고유 이름이 있으면 콘텐츠 이름 뒤에 회차 이름을 「」로 감싸서(예: 이상 중재 「히든 스테이지」, 전쟁의 메아리 「경계의 회상」)
  - 회차를 구분하지 않는 콘텐츠는 콘텐츠 이름만(예: 기적의 왕관 챔피언십 대회)
  - 버전은 모든 게임에서 번호로(예: 4.7, 3.0, 1.7)
- 시작 시각이 같은 일정은 월 파일에 공지 순서대로 입력. 배포 파일도 이 순서를 유지하고, 앱은 순서가 같은 일정을 이 순서로 표시
- ID에 쓰는 영문 이름은 영어 서버 공식 공지의 이름 사용
- 공지에 "업데이트 후"로만 적힌 시작은 점검 종료 예정 시각으로 입력
- 추정 일정(isEstimated)은 미래시가 있는 게임(isGlobalSync=false, 현재 명일방주)에서만, 유저들이 정리한 추산 일정 입력. 공식 공지가 나오면 교체
- 일정이 바뀌어도 사용자에게 별도 알림 없음

### 게임별 메모

- 새 게임을 넣을 때는 resetTime, isGlobalSync, ScheduleType(버전이 있으면 버전 포함, isBand), PickupTargetType(attributeRules 포함), Attribute부터 결정

## DynamoDB 키 설계

테이블은 하나입니다. 한 사용자의 데이터는 같은 PK 아래 모입니다(Firestore의 `users/{uid}` 아래 하위 문서와 비슷한 구조).

| PK | SK | 속성 | 설명 |
|---|---|---|---|
| `USER#<id>` | `PROFILE` | schemaVersion, notify, isCycleOnCard, games, createdAt, updatedAt | 사용자 단위 값. schemaVersion은 설정 데이터의 형식 버전(형식이 바뀔 때 변환 판단에 사용).<br>`notify`는 알림 설정 맵: `dDay`(당일)·`d3`(3일 전) 각각 { isOn, time }. 기본값 dDay 켜짐 09:00, d3 꺼짐 09:00.<br>`isCycleOnCard`는 역 표지 카드와 게임 전환 팝업에 주기 콘텐츠를 표시할지 여부(모든 게임 공통). 기본값 true.<br>`games`는 게임별 설정 맵: 키 gameId → { priority, color, nickname, updatedAt }. priority=레인 순서. 최대 5개 |
| `USER#<id>` | `TODO#<todoId>` | (v2에서 정함) | v2에서 추가 |

게임 설정을 PROFILE 한 항목에 묶는 이유는, 항상 함께 읽고 최대 5개로 작으며, 5개 제한·색 중복 금지·순서처럼 목록 전체에 걸린 규칙을 한 항목에서 지킬 수 있기 때문입니다. 개수 제한이 없는 v2 투두는 따로 둡니다.

쓰기 방식은 PROFILE 읽기 → Lambda의 규칙 검사 → "읽은 updatedAt과 같을 때만" 조건부 쓰기입니다(처음 만들 때는 "항목이 없을 때만"). 그 사이 다른 요청이 먼저 바꿨으면 거절되고, 서버가 다시 읽어 재시도합니다.

### 접근 패턴

| #  | 접근 패턴                        | 방법                                     |
|-----|----------------------------------|------------------------------------------|
| 1   | 앱 시작 시 사용자 설정 전부 받기 | GetItem SK=PROFILE                       |
| 2   | 게임 추가·색·별명 변경           | PROFILE 조건부 쓰기(games 맵)            |
| 3   | 우선순위(순서) 바꾸기            | PROFILE 조건부 쓰기(games 맵의 priority) |
| 4   | 게임 삭제                        | PROFILE 조건부 쓰기(games 맵에서 제거)   |
| 5   | 알림 설정 변경                   | UpdateItem SK=PROFILE(notify 맵)         |
| 6   | 카드에 주기 콘텐츠 표시 변경     | UpdateItem SK=PROFILE(isCycleOnCard)     |
| 7   | v2 투두 목록                     | Query PK=USER#id, SK begins_with TODO#   |

v1에서 로그인하면 Cognito가 익명 ID를 계정에 연결해 같은 ID가 유지되므로, PK를 옮기는 작업이 없습니다.
