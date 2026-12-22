# Gamical(게이미컬) · Tech Decisions

v0.5 · 2026-12-22 · 작성 gixxla

## 구성 요약

| 영역     | 선택                                                 |
|----------|------------------------------------------------------|
| 앱       | React Native + Expo                                  |
| 백엔드   | Lambda + API Gateway + Hono                          |
| 저장소   | 모노레포 gamical(앱·API·인프라) + gamical-data(일정) + gamical-feedback(문의, 비공개) |
| DB       | DynamoDB (사용자) · Git JSON (일정 원본)             |
| 스토리지 | S3 + CloudFront                                      |
| 상태관리 | Zustand · TanStack Query · MMKV                      |
| 인증     | Cognito (익명 → 구글·애플)                           |
| 외부     | RevenueCat · AdMob · LLM API · 공휴일 API            |
| 배포     | EAS · GitHub Actions · Terraform                     |
| 환경     | dev · prod                                           |
| 패키지   | npm (모든 저장소)                                    |
| 데이터 검사 | Node 24 · TypeScript 직접 실행 · zod · node:test |

## 결정 기록

### ADR-001 · 앱 프레임워크

- **결정**: **React Native + Expo (TypeScript)**
- **이유**: 이전에 써 본 스택이라 학습 비용 없음. iOS·안드로이드를 한 코드로 개발하고, EAS로 빌드·제출까지 연결.
- **대안**: Flutter · 네이티브(Swift/Kotlin)
- **제외 이유**: Flutter는 Dart 신규 학습 필요. 네이티브는 두 플랫폼을 따로 만들어야 해서 1인 개발에 과부담.

### ADR-002 · 백엔드

- **결정**: **AWS Lambda + API Gateway + Hono (TypeScript)**
- **이유**: 서버 API는 사용자 설정 저장·조회 정도의 작은 규모. 요청이 없을 때 비용 0, 앱과 같은 언어. Lambda 하나에 Hono 라우터를 올려 인증·스키마 검사·에러 형식을 미들웨어에서 한 번만 처리(NestJS의 가드·파이프·필터 역할).
- **대안**: 순수 Lambda 핸들러(엔드포인트별 함수) · NestJS on Lambda · NestJS on ECS/EC2 · Railway
- **제외 이유**: 순수 핸들러는 공통 처리가 분산. NestJS on Lambda는 엔드포인트 7개에 비해 무겁고 콜드 스타트가 김. 상시 서버는 비용과 운영 부담이 큼. Railway는 AWS 포트폴리오 목적과 불일치.

### ADR-003 · 일정 원본 관리

- **결정**: **Git 저장소의 JSON → GitHub Actions 검증 → S3 배포**
- **이유**: 수정 이력 자동 기록, PR 리뷰가 곧 운영자 확인. v1 AI 초안도 PR로 제출. 관리자 페이지와 DB 불필요.
- **대안**: DB + 관리자 페이지
- **제외 이유**: 관리자 페이지 별도 개발과 DB 비용 발생. 운영자가 한 명이라 편집 UI의 이점이 작음.

### ADR-004 · 사용자 데이터 DB

- **결정**: **DynamoDB 단일 테이블**
- **이유**: 단순한 조회 패턴(사용자 설정, v2 투두). 쓰지 않을 때 비용이 거의 0이고, VPC 없이 Lambda와 바로 연결. 이전에 사용했던 PostgreSQL과 다른 설계 역량 제시.
- **대안**: RDS PostgreSQL · Aurora Serverless v2
- **제외 이유**: Lambda에서 RDS를 쓰면 VPC와 NAT Gateway 비용이 생기기 쉬움. Aurora 자동 일시정지는 첫 응답이 느리고 설정이 복잡함.

### ADR-005 · 정적 배포

- **결정**: **S3 + CloudFront (일정 데이터, 개인정보처리방침·이용약관 정적 페이지)**
- **이유**: 일정 JSON 같은 정적 파일을 CDN으로 빠르게, 거의 무료로 배포.
- **대안**: API로 일정 응답
- **제외 이유**: 일정은 모든 사용자에게 같아서 매번 계산할 필요 없음.

### ADR-006 · 상태관리 · 기기 저장

- **결정**: **Zustand(앱 상태) + TanStack Query(데이터 받기·캐시) + MMKV(기기 저장)**
- **이유**: 역할이 겹치지 않고 가벼움. MMKV는 빠른 동기식 저장소라 설정·일정 캐시에 적합.
- **대안**: Redux Toolkit · AsyncStorage
- **제외 이유**: Redux는 이 규모에 보일러플레이트 과다. AsyncStorage는 MMKV보다 느림.

### ADR-007 · 검색

- **결정**: **받은 일정 데이터를 기기 안에서 검색**
- **이유**: 일정 데이터가 수천 건 이하라 기기에서도 충분히 빠름. 서버 비용과 오프라인 문제 없음.
- **대안**: OpenSearch · 서버 API 검색
- **제외 이유**: 이 규모에 검색 서버는 과함. 상시 비용 발생.

### ADR-008 · 인증

- **결정**: **Cognito: Identity Pool 익명 ID(v0~) + User Pool 구글·애플 로그인(v1, 선택)**
- **이유**: 로그인 없이 익명 ID로 시작하고, 로그인하면 그 ID를 이어받아 데이터 이전 작업 없음. iOS에 구글 로그인을 넣으므로 애플 로그인 동시 제공(필수). 월 1만 명까지 무료.
- **대안**: Firebase Auth · Supabase Auth · 자체 JWT(이전에 사용했던 방식)
- **제외 이유**: AWS 밖 서비스는 포트폴리오 일관성 저하. 자체 JWT는 이전에 이미 구현해 봤고 운영 부담이 큼.

### ADR-009 · 알림

- **결정**: **expo-notifications 로컬 알림**
- **이유**: 받은 일정으로 기기에서 알림 예약. 서버 푸시가 없어 비용과 로그인 불필요.
- **대안**: SNS · FCM 서버 푸시
- **제외 이유**: 토큰 관리와 서버 필요. 일정이 미리 정해져 있어 로컬 예약으로 충분.

### ADR-010 · 결제

- **결정**: **RevenueCat · 광고 제거 일회성 구매**
- **이유**: 두 스토어의 구매, 복원, 구매 검증을 한곳에서 처리. 구매 검증 서버를 직접 만들 필요 없음.
- **대안**: expo-iap 직접 연동 · 구독
- **제외 이유**: expo-iap는 무료이고 외부 의존이 없지만 구매 검증 서버(Lambda)와 스토어별 복원을 직접 구현해야 함. RevenueCat은 월 매출 \$2,500까지 무료라 이 앱에서는 비용 0. 구독은 지속 비용이 없는 앱에 맞지 않아 V2에서 재검토.

### ADR-011 · 광고

- **결정**: **Google AdMob (v1)**
- **이유**: 안정적인 React Native 지원, 큰 국내 광고 수요.
- **대안**: AppLovin · Unity Ads
- **제외 이유**: 주로 게임 앱용 미디에이션이라 이 앱 규모에는 과함.

### ADR-012 · AI 일정 초안 (v1)

- **결정**: **LLM API로 공식 공지를 읽어 일정 JSON 초안 생성 → PR**
- **이유**: 게임마다 공지 형식이 달라 규칙 기반 파싱보다 유연함. 공지가 이미지인 게임의 이미지 읽기 필요 여부는 PoC 3에서 확인. PR이라 사람의 확인이 반드시 거쳐짐.
- **대안**: 규칙 기반 파서 · 수동 입력만
- **제외 이유**: 파서는 공지 형식이 바뀔 때마다 수정 필요. 수동만으로는 게임이 늘면 부담이 큼.

### ADR-013 · 공휴일

- **결정**: **한국천문연구원 특일 정보 API(공공데이터포털)**
- **이유**: 공식 공휴일 데이터. 임시공휴일은 발표 시 직접 반영.
- **대안**: 직접 입력
- **제외 이유**: 매년 수작업 입력 필요.

### ADR-014 · 인프라 코드

- **결정**: **Terraform (상태 저장: S3)**
- **이유**: 업계에서 널리 쓰이고 MSP·멀티클라우드 쪽 포트폴리오에 유리.
- **대안**: AWS CDK · 콘솔 수동
- **제외 이유**: CDK는 AWS 전용. 콘솔 수동은 재현과 기록 불가.

### ADR-015 · 빌드 · 배포

- **결정**: **앱: EAS Build/Submit · 백엔드: GitHub Actions + Terraform**
- **이유**: 앱 스토어 제출 자동화, 인프라 변경도 PR로 검토.
- **대안**: 로컬 빌드 · 수동 배포
- **제외 이유**: 반복 작업과 실수 증가.

### ADR-016 · 비용 가드

- **결정**: **NAT Gateway·RDS·EC2·로드밸런서를 쓰지 않음. AWS Budgets 알림. CloudWatch 로그 보존 기간 설정**
- **이유**: 켜두기만 해도 과금되는 리소스를 구조적으로 회피.
- **대안**: -
- **제외 이유**: -

### ADR-017 · 보안 기준

- **결정**: **아래 기준을 v0부터 적용**
- **익명 ID 악용**: 익명 역할은 우리 API 호출만 허용(최소 권한). API Gateway 호출 제한(throttling). 사용자당 데이터 상한(게임 설정 최대 5개)과 요청 크기 제한. 예산 알림.
- **비밀 값**: LLM·공휴일 API 키, RevenueCat 서버 키, GitHub 토큰(gamical-feedback 이슈 생성 전용, 그 저장소 이슈 쓰기 권한만), Apple 로그인 토큰 해지(revoke)용 키는 SSM Parameter Store/Secrets Manager에 보관. 앱·코드에 넣지 않음. GitHub Actions는 OIDC로 AWS 역할을 빌려 사용(장기 키 없음). Terraform 상태 S3는 암호화·접근 제한.
- **저장소·배포**: S3 공개 접근 차단, CloudFront OAC로만 읽기, HTTPS만. 일정 S3 쓰기는 CI 역할만. 데이터 저장소 main 브랜치 보호(PR 필수).
- **서버 입력**: 모든 요청 바디를 스키마로 검사(형식·길이·허용 값). 서버는 Cognito가 확인한 ID만 사용.
- **AI 파이프라인**: 프롬프트 인젝션 대비. 출력은 JSON만, 검사 규칙 통과 필수, 사람 PR 리뷰 필수. 봇 권한은 PR 생성까지.
- **개인정보**: 저장하는 개인정보는 익명 ID와 설정뿐(로그인 정보는 Cognito 보관). 개인정보 처리방침, 앱스토어 개인정보 라벨, 구글 데이터 보안 양식. iOS 맞춤 광고는 ATT.
- **계정 · 운영**: AWS 루트 MFA·평소 미사용, CloudTrail. API Lambda에는 필요한 DynamoDB 동작과 games.json 읽기(S3)만 허용. 로그에 개인정보 없음, 보존 기간 설정. Dependabot·npm audit. 구매 검증은 RevenueCat 서버에서. Lambda 오류·API 5xx에 CloudWatch 경보(메일 알림).
- **제외**: AWS WAF. 월 고정 비용이 들고 지금 규모에는 throttling으로 충분. 트래픽 증가 시 재검토.

### ADR-018 · 저장소 구조

- **결정**: **모노레포 `gamical`(apps/mobile · services/api · packages/shared · infra) + 데이터 저장소 `gamical-data`**
- **이유**: API 요청·응답 스키마(zod)와 팔레트·별명 규칙·게임 최대 개수 같은 상수를 packages/shared로 앱과 API가 함께 사용해 불일치 방지. AI 도구가 한 저장소에서 앱과 API를 함께 확인. 일정 데이터는 사람·AI의 PR이 코드 PR과 섞이지 않게 분리.
- **대안**: client · server · data 3개 저장소 분리(이전에 사용했던 방식)
- **제외 이유**: 공유 타입을 복사하거나 별도 패키지로 배포해야 함.

### ADR-019 · 환경 분리

- **결정**: **dev · prod 두 환경(같은 AWS 계정). Terraform `infra/envs/dev`, `infra/envs/prod`로 나누고 공통은 모듈로. 계정에 하나만 두는 리소스(GitHub OIDC 공급자, CloudTrail, Budgets)는 `infra/global`, 상태 저장 버킷은 `infra/bootstrap`**
- **이유**: Cognito, DynamoDB, S3/CloudFront를 환경별로 따로 두어 개발 중 실수가 실제 사용자에게 닿지 않음. 일정 데이터는 PR이면 dev에 미리 배포, main에 합치면 prod에 배포. 앱은 EAS 빌드 프로필로 환경 선택. 계정 단위 리소스를 한 환경에 두면 다른 환경이 그 환경에 의존하므로 global로 분리. 상태 버킷은 자기 상태를 담을 수 없어 로컬 상태의 bootstrap으로 따로 생성.
- **대안**: Terraform workspace · 단일 환경
- **제외 이유**: workspace는 환경 차이가 코드에 드러나지 않아 실수하기 쉬움. 단일 환경은 출시 후 테스트할 곳이 없음.

### ADR-020 · 문의 수집과 저장소 공개 범위

- **결정**: **문의는 앱 안 폼 → `POST /me/feedback`(Lambda) → 비공개 저장소 `gamical-feedback`의 GitHub 이슈. `gamical`은 공개, `gamical-data`는 기본 비공개(포트폴리오로 쓸 때 공개로 전환), `gamical-feedback`은 항상 비공개. 기타 문의 이슈는 닫힌 지 1년이 지나면 GitHub Actions가 매달 자동 삭제**
- **이유**: 메일 링크는 기본 메일 앱이 없으면 열리지 않고 내용이 제각각. 폼이면 게임·일정·Guest ID가 정해진 형식으로 수집. 일정 오류는 데이터 수정 PR에서 `Fixes gixxla/gamical-feedback#번호`로 다른 저장소 이슈 종료 가능. 문의에는 이메일·Guest ID 같은 개인정보가 있어 공개 가능한 저장소와 분리. 하나로 쓰다가 공개로 돌리면 쌓인 이슈까지 공개됨. 문의를 분리했으므로 gamical-data는 언제든 안전하게 공개 전환 가능(비밀값은 처음부터 Secrets·SSM에만). 비공개 저장소는 GitHub Actions 무료 사용량에 한도가 있지만 데이터 검사는 그 범위 안.
- **대안**: 메일 링크 · gamical-data 하나에 이슈까지(비공개 유지) · 오류 제보만 공개 저장소 이슈로
- **제외 이유**: 메일은 위 이유로 제외. 데이터 저장소 하나에 이슈까지 두면 나중에 공개 전환 불가. 공개 이슈는 개인정보·유출 정보(brief.md 운영 원칙)·스팸 관리 부담이 큼.

### ADR-021 · 패키지 매니저

- **결정**: **npm(모든 저장소)**
- **이유**: Node.js에 포함되어 있어 로컬과 GitHub Actions에서 따로 설치할 것이 없음. 저장소마다 같은 명령 사용.
- **대안**: pnpm · Yarn
- **제외 이유**: 별도 설치와 버전 관리 필요. 1인 개발 규모에서는 설치 속도와 디스크 절약의 이점이 작음.

### ADR-022 · 일정 데이터 검사 런타임

- **결정**: **Node 24에서 TypeScript 직접 실행 + zod(형식 검사) + node:test(테스트)**
- **이유**: Node 24는 타입 표기를 지우고 TypeScript 파일을 바로 실행하므로 빌드 단계와 빌드 도구 불필요. 테스트 도구도 Node에 내장되어 의존성은 zod 하나. zod는 API 스키마(ADR-018)와 같은 도구. Node 24는 개발 기기와 같은 버전이고 2028년 4월까지 지원.
- **대안**: tsc로 빌드 후 실행 · tsx · Vitest
- **제외 이유**: 검사 스크립트 몇 개에 빌드 단계나 추가 의존성은 과함.
