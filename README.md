```
  ____                 _           _ 
 / ___| __ _ _ __ ___ (_) ___ __ _| |
| |  _ / _` | '_ ` _ \| |/ __/ _` | |
| |_| | (_| | | | | | | | (_| (_| | |
 \____|\__,_|_| |_| |_|_|\___\__,_|_|
```

> _수많은 게임 속, 일정을 한눈에_

라이브 서비스 게임의 픽업·이벤트·주기 콘텐츠 마감을 놓치지 않게 해 주는 모바일 앱

![](https://img.shields.io/badge/-%20%20-CE615E?style=flat-square)![](https://img.shields.io/badge/-%20%20-D89563?style=flat-square)![](https://img.shields.io/badge/-%20%20-DDB231?style=flat-square)![](https://img.shields.io/badge/-%20%20-859A45?style=flat-square)![](https://img.shields.io/badge/-%20%20-57A170?style=flat-square)![](https://img.shields.io/badge/-%20%20-5E8F93?style=flat-square)![](https://img.shields.io/badge/-%20%20-7094C4?style=flat-square)![](https://img.shields.io/badge/-%20%20-A287C1?style=flat-square)![](https://img.shields.io/badge/-%20%20-D1939E?style=flat-square)![](https://img.shields.io/badge/-%20%20-8D7764?style=flat-square)

![platform](https://img.shields.io/badge/platform-iOS%20%7C%20Android-000000?style=flat-square)
![status](https://img.shields.io/badge/status-in%20development-000000?style=flat-square)

## 소개

게임마다 공지를 따로 찾아보거나 매번 접속해서 일정을 확인하다 보면, 정신 차렸을 때 이벤트 마감이 코앞에 닥쳐있곤 합니다.<br>
Gamical은 여러 게임의 일정을 지하철 노선도처럼 캘린더 하나에 모아서 보여줍니다.

- 게임마다 고정된 색 레인, 시작과 끝을 표시하는 마커
- 가장 가까운 마감을 맨 위에 보여주는 역 표지 카드
- 게임마다 다른 리셋 시각을 기준으로 정해지는 '오늘'
- 당일 및 사흘 전 일정 마감 알림

현재 대상 게임: 붕괴: 스타레일 · 인피니티 니키 · 명일방주: 엔드필드 · 명일방주 (한국 서버)

## 기술 스택

| 영역   |                                                                                                                                                                                                                                                                                                                                           |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 앱     | ![TypeScript](https://img.shields.io/badge/TypeScript-000000?style=flat-square&logo=typescript&logoColor=white) ![React Native](https://img.shields.io/badge/React%20Native-000000?style=flat-square&logo=react&logoColor=white) ![Expo](https://img.shields.io/badge/Expo-000000?style=flat-square&logo=expo&logoColor=white)            |
| 백엔드 | ![Hono](https://img.shields.io/badge/Hono-000000?style=flat-square&logo=hono&logoColor=white) ![AWS Lambda](https://img.shields.io/badge/AWS%20Lambda-000000?style=flat-square) ![DynamoDB](https://img.shields.io/badge/DynamoDB-000000?style=flat-square) ![Cognito](https://img.shields.io/badge/Cognito-000000?style=flat-square)     |
| 인프라 | ![Terraform](https://img.shields.io/badge/Terraform-000000?style=flat-square&logo=terraform&logoColor=white) ![GitHub Actions](https://img.shields.io/badge/GitHub%20Actions-000000?style=flat-square&logo=githubactions&logoColor=white) ![S3 + CloudFront](https://img.shields.io/badge/S3%20%2B%20CloudFront-000000?style=flat-square) |

선택한 이유와 폐기한 대안은 [tech-decisions.md](docs/tech-decisions.md)에 있습니다.

## 문서

| 문서                                        | 내용                                     |
| ------------------------------------------- | ---------------------------------------- |
| [brief.md](docs/brief.md)                   | 무엇을 왜 만드는지, 기능 범위, 운영 원칙 |
| [roadmap.md](docs/roadmap.md)               | 마일스톤과 순서                          |
| [tech-decisions.md](docs/tech-decisions.md) | 기술 선택과 이유 (ADR)                   |
| [erd.md](docs/erd.md)                       | 데이터 모델                              |
| [api-spec.md](docs/api-spec.md)             | API 명세                                 |
| [design-rules.md](docs/design-rules.md)     | 화면 동작과 디자인 규칙                  |

## 안내

Gamical은 **비공식 팬 제작 앱**입니다. 게임사와 관련이 없으며, 게임 이름과 콘텐츠의 권리는 각 게임사에게 있습니다.
