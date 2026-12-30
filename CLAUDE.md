# CLAUDE.md

이 저장소에서 작업하는 사람과 AI 도구를 위한 안내서입니다. 처음 작업을 시작할 때 이 문서를 끝까지 읽고, 작업 종류에 맞는 docs/ 문서를 먼저 읽은 뒤 시작합니다.

## 프로젝트

- **Gamical(게이미컬)**: 라이브 서비스 가챠 게임의 버전·픽업·이벤트 일정을 한 달력에서 보는 모바일 앱
- 대상 게임(v0): 붕괴: 스타레일, 인피니티 니키, 명일방주: 엔드필드, 명일방주. 모두 KR 서버 기준
- 버전: v0 지인 베타 → v1 스토어 출시 → v2 확장. 범위는 docs/brief.md, 마일스톤은 docs/roadmap.md 참고
- 1인 개발 포트폴리오 프로젝트

## 문서 지도

docs/가 원본입니다. 이 문서(CLAUDE.md)는 docs/의 내용을 반복하지 않고, 어디를 보면 되는지만 안내합니다.

| 이런 작업이라면 | 먼저 읽을 문서 |
|---|---|
| 무엇을 왜 만드는지, 기능 범위, 운영 원칙 | docs/brief.md |
| 마일스톤과 순서, PoC | docs/roadmap.md |
| 기술 선택과 이유, 버린 대안 (ADR) | docs/tech-decisions.md |
| 결정이 바뀐 이력 | docs/decisions/ |
| 데이터 형식, 엔티티, DynamoDB 키 | docs/erd.md |
| 엔드포인트, 요청·응답, 에러, 동기화 | docs/api-spec.md |
| 화면, 동작, 문구, 색, 용어 | docs/design-rules.md |

- 문서끼리 어긋나거나 문서와 피그마 시안이 어긋나면, 짐작으로 고르지 않고 작업 중단 후 질문
- 문서에 없는 부분을 짐작으로 채웠다면, 짐작한 위치를 작업 결과에 반드시 명시
- 확정되지 않은 결정의 docs/ 기록 금지

## 어기면 안 되는 제약

아래 세 조건을 모두 만족하는 제약만 둡니다. 내용은 근거 문서에 있고, 여기에는 위치만 둡니다.

1. 코드만으로는 파악 불가
2. 어길 경우 정책·법·비용·사용자 신뢰에 피해, 또는 복구 곤란
3. 그럴듯한 대안이 있어 '개선' 중 훼손 위험

| 제약 | 근거 |
|---|---|
| 공식 에셋(이미지·로고·음악)·유출 정보 사용 금지, 일정 정보는 무료 | brief.md 운영 원칙 |
| 켜 두기만 해도 과금되는 리소스(NAT Gateway, RDS, EC2, 로드밸런서) 사용 금지 | tech-decisions.md ADR-016 |
| 로그인 없이 모든 기능 동작, 로그인은 선택 | tech-decisions.md ADR-008 |
| 저장하는 개인정보는 익명 ID와 설정뿐 | tech-decisions.md ADR-017 |

## 저장소

| 저장소 | 내용 | 공개 범위 |
|---|---|---|
| gixxla/gamical (이 저장소) | 모노레포: 앱, API, 인프라, 문서 | 공개 |
| gixxla/gamical-data | 일정 데이터 JSON과 검사 스크립트 | 기본 비공개(포트폴리오용으로 공개 전환 가능) |
| gixxla/gamical-feedback | 앱 문의가 GitHub 이슈로 쌓이는 곳 | 항상 비공개 |

이 저장소의 폴더(구조의 이유는 tech-decisions.md ADR-018):

- `apps/mobile`: React Native + Expo 앱 (M1부터)
- `services/api`: Hono, Lambda 하나 (M2부터)
- `packages/shared`: 앱과 API가 함께 쓰는 스키마(zod)·상수(팔레트, 별명 규칙, 게임 최대 5개)
- `infra`: Terraform (M0)
- `docs`: 설계 문서

## 구현 원칙

- UI 문구와 띄어쓰기는 피그마 시안과 docs/design-rules.md 그대로 사용
- 디자인 원본은 피그마. 화면 구현은 피그마 시안과 docs/design-rules.md 기준
- 명세에 없는 기능 추가 금지

## 문서 갱신

- 구현 중 명세를 바꿔야 하면, 코드를 바꾸기 전에 어느 문서의 어느 부분을 왜 바꾸는지 먼저 설명하고 승인 후 수정
- 문서 머리에는 `v0.x · 날짜 · 작성 gixxla` 표기. 내용이 바뀌면 버전과 날짜 갱신
- 문서 문체: 설명 문단은 합니다체, 목록·표는 명사로 끝맺기(예: "기본값 없음", "모든 게임 색 선택 후 [다음] 활성"). 따옴표 안의 앱 화면 문구는 앱 말투(해요체) 그대로
- 문서 안에서 다른 문서는 파일 이름(예: design-rules.md)으로 지칭
- 공개 문서와 커밋에는 실명 대신 gixxla 사용

### 결정 기록

docs/는 항상 최종본만 유지합니다. 결정이 바뀌면 해당 문서를 덮어쓰고, 바뀐 이력은 docs/decisions/에 따로 기록합니다.

| 결정의 종류 | 최종본 위치 |
|---|---|
| 기술 스택·구조 | tech-decisions.md |
| 데이터·API·화면 동작 | erd.md, api-spec.md, design-rules.md |
| 제품 원칙 | brief.md 운영 원칙 |
| 작은 구현 선택(함수 구조, 작은 라이브러리 등) | 문서 없이 커밋 본문과 PR만 |

- 문서에 변경 내역·이전 결정 기재 금지. 한 줄로 끝나는 이유만 해당 규칙 옆 괄호에 표기
- docs/decisions/: 이미 정한 결정이 바뀔 때 결정 하나당 파일 하나. 한 PR에서 여러 문서가 함께 바뀌어도 결정이 하나면 파일 하나
- 파일 이름: `NNN-영문-소문자-하이픈.md`. 번호는 세 자리, 001부터 이어서 부여. 예: `001-state-management.md`
- 파일 형식(제목은 `# NNN · 한국어 제목`, 검토한 대안은 선택):

  ```markdown
  # 001 · 상태관리 라이브러리 변경

  - **날짜**: 2027-01-15
  - **관련 PR**: [#12](https://github.com/gixxla/gamical/pull/12)
  - **바뀐 문서**: tech-decisions.md ADR-006
  - **이전 결정**: Zustand
  - **새 결정**: Jotai
  - **이유**: …
  - **검토한 대안**: …
  ```
- 관련 PR은 커밋 해시 대신 PR 번호로 기록(커밋 해시는 병합 방식에 따라 바뀔 수 있음)
- 확정 전 결정은 작업 도구의 기록에 두고, 확정되면 위 위치로 이동

## 브랜치와 커밋

- 작업마다 main에서 브랜치를 만들고 PR로 병합. main 직접 커밋 금지
- PR 본문은 `.github/pull_request_template.md` 형식 사용(명령어·API로 PR을 만들 때도 동일)
- PR 제목은 커밋 제목 형식으로 작성(squash 병합 시 PR 제목이 main의 커밋 제목이 됨)
- 브랜치 이름: `타입/짧은-설명`(영문 소문자, 하이픈). 타입은 아래 커밋 타입과 동일. 예: `feat/search-sheet`

커밋 메시지는 아래 형식을 따릅니다. 타입은 소문자, 설명은 한국어로 씁니다.

```
type: 제목

본문

꼬리말(선택)
```

- **타입**: `feat` 새 기능 · `fix` 버그 수정 · `design` UI 디자인 변경 · `style` 코드 형식만 변경 · `refactor` 리팩터링 · `comment` 주석 추가·변경 · `docs` 문서 수정 · `test` 테스트 · `chore` 빌드·패키지 설정 등 · `rename` 파일·폴더 이름 변경이나 이동만 · `remove` 파일 삭제만 · `!BREAKING CHANGE` 큰 API 변경 · `!HOTFIX` 급한 치명적 버그 수정
- **제목**: 50자 이내, 끝에 마침표 없음
- **본문**: 무엇을, 왜 바꿨는지. 동작을 바꾸거나 코드를 지우는 커밋은 필수, 오타·형식만 바꾸는 커밋은 선택
- **꼬리말**: 이슈 번호. 예: `Fixes: #45`, `Related to: #34`
- 예: `chore: 모노레포 뼈대 및 설계 문서`

## 코드

- 코드 스타일은 [Google TypeScript Style Guide](https://google.github.io/styleguide/tsguide.html) 기준. 검사할 수 있는 규칙은 `eslint.config.js`에 두고 `npm run lint`로 확인
  - 예외: 파일 이름은 camelCase, 컴포넌트 파일은 PascalCase, 테스트는 대상 파일 이름에 `-test`
  - 함수 이름은 동사로 시작(예: `getStartDay`, `createBands`). 참·거짓은 `is`·`has`·`needs`, 변환은 `aToB`(예: `dateToCalendarDay`), 훅은 `use`. 컴포넌트는 제외
  - 파일 안 순서: import, 타입, 상수, 함수. 컴포넌트의 Props는 컴포넌트 바로 위, `styles`는 맨 아래
- 주석은 한국어
- 변경 내용을 설명하는 주석 금지. 무엇을 왜 바꿨는지는 커밋 메시지에 작성
- 주석은 지금 코드만 봐서는 알 수 없는 이유가 있을 때만 작성, 근거 문서 위치 함께 기록(예: 종료 시각에서 1분을 빼는 이유 → design-rules.md 달력 칸)
- 테스트 설명 문자열에 지키려는 명세 위치 기록
- 패키지 매니저는 모든 저장소에서 npm 사용(tech-decisions.md ADR-021)
- 명령(저장소 루트에서 실행): `npm run lint` 린트·코드 모양 검사, `npm run format` 코드 모양 자동 정리, `npm run typecheck` 타입 검사, `npm test` 테스트, `npm run mobile` 앱 개발 서버

## 보안

이 저장소는 공개입니다. 한 번 커밋된 내용은 나중에 지워도 기록에 남는다고 가정합니다.

- **커밋 금지**: 비밀값·자격 증명(API 키, 서버 키, 토큰, Apple 로그인 키 `.p8`, 인증서·키 파일, `.env`), Terraform 상태(`*.tfstate`)와 변수 파일(`*.tfvars`), 실제 사용자 데이터. 새로운 형식의 비밀 파일이 생기면 .gitignore에 먼저 추가
- **비밀값 보관**: 서버는 SSM Parameter Store/Secrets Manager, CI는 GitHub Secrets(AWS 접근은 OIDC 역할, 장기 키 없음), 앱 빌드는 EAS 환경 변수. 코드에는 이름(경로)만 기록
- **앱에 포함되는 공개 식별자**(Cognito Identity Pool ID, RevenueCat 공개 SDK 키, AdMob 앱 ID 등): 앱 번들에 노출되는 값이라 비밀은 아니지만, 환경별 설정으로 분리하고 서버용 키와 분리
- **계정 식별값**: AWS 계정 ID와 ARN의 코드 직접 기재 금지. 변수·데이터 소스로 참조
- **Terraform**: 상태는 원격 백엔드(S3, 암호화·접근 제한)에만 저장. `plan` 출력을 이슈·PR에 붙일 때는 민감값 제외
- **유료 기능 권한**: 구매 여부는 RevenueCat이 검증한 entitlement로만 판정. 앱 코드에 우회 플래그, 테스트용 무료 처리, 하드코딩된 키 금지. 서버 쪽 유료 기능이 생기면 서버에서 entitlement 재확인(앱이 보낸 값은 불신)
- **개인정보**: 문의 내용, 이메일, Guest ID 등 실제 사용자 정보의 커밋·이슈·PR·테스트 데이터 기재 금지. 테스트 데이터는 가짜 값 사용. 로그 규칙은 tech-decisions.md ADR-017
- **취약점**: 보안 문제는 공개 이슈 대신 저장소 소유자에게 비공개로 전달
- 그 밖의 서버 보안 기준은 tech-decisions.md ADR-017
