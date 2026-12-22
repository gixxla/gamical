# infra

Gamical의 AWS 인프라(Terraform)입니다. 환경 구조의 이유는 tech-decisions.md ADR-014, ADR-019에 있습니다.

## 구조

| 폴더 | 내용 | 상태 저장 위치 |
|---|---|---|
| `bootstrap/` | Terraform 상태 저장용 S3 버킷 | 로컬(`bootstrap/terraform.tfstate`, 커밋 제외) |
| `global/` | 계정에 하나만 두는 리소스: GitHub OIDC 공급자, `terraform plan` 역할, CloudTrail, AWS Budgets | S3 `global/terraform.tfstate` |
| `envs/dev/`, `envs/prod/` | 환경별 리소스: 정적 파일 S3 + CloudFront(OAC), 일정 데이터 배포 역할 | S3 `envs/{env}/terraform.tfstate` |
| `modules/static-site/` | S3 + CloudFront(OAC) 모듈 | - |
| `modules/github-oidc-role/` | GitHub Actions OIDC 역할 모듈 | - |

- 잠금: S3 잠금 파일(`use_lockfile`). DynamoDB 테이블 없음
- 운영 식별값(버킷 이름, 계정 ID, 이메일): 코드에 쓰지 않음. 버킷은 접두사 + 무작위 접미사로 만들고, 값은 커밋 제외 파일(`*.tfvars`)로 전달
- 리전: `ap-northeast-2`(서울). CloudFront·Budgets·IAM은 전역 서비스

## GitHub Actions 역할

| 역할 | 정의 위치 | 빌릴 수 있는 OIDC sub | 권한 |
|---|---|---|---|
| `gamical-ci-terraform-plan` | global | `repo:gixxla@131466335/gamical@1503811491:pull_request` | ReadOnlyAccess + 상태 읽기 + 잠금 파일 쓰기 |
| `gamical-dev-data-deploy` | envs/dev | `repo:gixxla@131466335/gamical-data@1475346486:pull_request` | dev 정적 파일 버킷 `data/` 읽기·쓰기·삭제 |
| `gamical-prod-data-deploy` | envs/prod | `repo:gixxla@131466335/gamical-data@1475346486:ref:refs/heads/main` | prod 정적 파일 버킷 `data/` 읽기·쓰기·삭제 |

- sub는 와일드카드 없이 정확히 일치하는 값만 허용
- sub 형식: `repo:소유자@소유자ID/저장소@저장소ID:…`. 2026-07-15 이후 만든 저장소는 GitHub이 소유자·저장소의 고정 ID를 sub에 넣음([GitHub 변경 공지](https://github.blog/changelog/2026-04-23-immutable-subject-claims-for-github-actions-oidc-tokens/)). 이름을 바꿔도 ID는 그대로라, 같은 이름으로 새로 만든 저장소가 역할을 빌릴 수 없음
- `apply` 권한을 가진 CI 역할 없음. `apply`는 로컬에서 직접 실행
- 정적 파일의 캐시 시간은 객체의 `Cache-Control`을 따르고, 없으면 60초. 배포 단계에서 `manifest.json`·`games.json`·`holiday.json`은 짧게, 해시가 붙은 파일은 길게 지정

## PR의 terraform plan (GitHub Actions)

`infra/`나 CI 워크플로(`ci.yml`, `terraform-plan.yml`)를 바꾸는 PR에서는 `.github/workflows/ci.yml`이 `terraform-plan.yml`을 호출해 `global`, `envs/dev`, `envs/prod`의 plan을 실행합니다. `bootstrap/`은 상태가 로컬에만 있어 제외합니다. 그 밖의 PR에서는 plan을 건너뜁니다. 모든 검사 결과는 `ci-result` 하나에 모입니다.

- 저장소가 공개라 Actions 로그도 공개. plan 전체 출력은 로그에 남기지 않고, 바뀌는 리소스 주소와 동작(create, update, delete)만 작업 요약(Summary)에 표시
- 계정 ID, 기존 출력값(버킷 이름 등), 예산 알림 이메일은 로그에서 가림
- 속성 단위의 차이는 로컬 `terraform plan`으로 확인
- 포크에서 온 PR은 OIDC 역할을 빌릴 수 없어 plan이 실패로 처리됨

저장소 Settings → Secrets and variables → Actions → **Repository secrets**에 등록하는 값:

| 이름 | 값 |
|---|---|
| `AWS_TERRAFORM_PLAN_ROLE_ARN` | `global`의 `terraform output -raw terraform_plan_role_arn` |
| `TF_STATE_BUCKET` | `bootstrap`의 `terraform output -raw state_bucket_name` |
| `TF_BUDGET_ALERT_EMAILS` | `global/terraform.tfvars`의 `budget_alert_emails`를 JSON 배열로. 예: `["a@example.com"]` |

같은 화면의 **Variables** 탭 → Repository variables에 등록하는 값(식별값이 아니고, Secret으로 두면 로그의 같은 숫자가 모두 가려짐):

| 이름 | 값 |
|---|---|
| `TF_BUDGET_LIMIT_USD` | `global/terraform.tfvars`의 `budget_limit_usd` 숫자 |

## 처음 적용하는 순서

AWS 자격 증명이 있는 Mac에서 실행합니다. 루트 사용자 대신 관리자 권한 IAM Identity Center 사용자(또는 IAM 사용자)로 실행합니다.

### 0. 루트 MFA (콘솔, Terraform 밖)

루트 사용자의 MFA는 Terraform으로 설정할 수 없어 콘솔에서 직접 설정합니다.

1. 루트 사용자로 로그인 → 오른쪽 위 계정 이름 → 보안 자격 증명
2. 멀티 팩터 인증(MFA) → MFA 디바이스 할당(패스키 또는 인증 앱)
3. 루트 액세스 키가 있으면 삭제
4. 이후 루트 사용자는 평소 사용하지 않음(tech-decisions.md ADR-017)

### 1. bootstrap: 상태 버킷

```sh
cd infra/bootstrap
terraform init
terraform apply
terraform output   # state_bucket_name, aws_region 확인
```

- `bootstrap/terraform.tfstate`는 로컬에만 있음(`.gitignore` 대상). 잃어버려도 버킷은 남고 `terraform import`로 복구 가능하지만, 안전한 곳에 백업 권장
- 버킷에는 `prevent_destroy`가 걸려 있어 `destroy`로 지워지지 않음

### 2. backend 설정 파일 만들기

`bootstrap/backend.tfvars.example`을 참고해 아래 세 곳에 `backend.tfvars`를 만듭니다(커밋 제외).

```sh
cd infra
for d in global envs/dev envs/prod; do
  printf 'bucket = "%s"\nregion = "ap-northeast-2"\n' "$(terraform -chdir=bootstrap output -raw state_bucket_name)" > "$d/backend.tfvars"
done
```

### 3. global: OIDC, plan 역할, CloudTrail, Budgets

```sh
cd infra/global
cp terraform.tfvars.example terraform.tfvars   # state_bucket_name, 예산 금액, 알림 이메일 입력
terraform init -backend-config=backend.tfvars
terraform apply
```

- `terraform_plan_role_arn` 출력값은 GitHub Secrets에 등록(위 "PR의 terraform plan" 표)

#### 예산 알림 이메일 인증

AWS Budgets는 인증을 마친 이메일 주소에만 알림을 보냅니다([AWS 문서](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-email-recipients.html)). apply 후 `budget_alert_emails`의 주소로 인증 메일이 옵니다.

- 메일의 링크를 12시간 안에 클릭. 클릭할 때 이 AWS 계정에 콘솔 로그인이 되어 있어야 함
- 링크가 만료되면 콘솔 Budgets에서 **Resend verification**으로 재발송
- 인증 전 상태는 **Pending**이고, 그동안 알림 없음

### 4. envs/dev, envs/prod

global의 OIDC 공급자를 데이터 소스로 읽으므로 global 다음에 적용합니다.

```sh
cd infra/envs/dev
terraform init -backend-config=backend.tfvars
terraform apply
```

prod도 같은 방법으로 적용합니다. 출력값(`site_bucket_name`, `cloudfront_domain_name`, `data_deploy_role_arn`)은 gamical-data의 배포 워크플로 설정에 사용합니다.

## 비용

모두 켜 두기만 해서 과금되는 리소스는 없습니다(tech-decisions.md ADR-016). 요금은 2026-12 AWS 공식 요금 페이지 기준입니다.

| 리소스 | 비용 |
|---|---|
| S3 (상태, 정적 파일, CloudTrail 로그) | 저장량·요청량 비례. 이 규모는 월 몇 센트 수준 |
| CloudFront | 사용량 비례. 상시 무료 사용량(월 1TB 전송) 범위 예상 |
| CloudTrail | 관리 이벤트 첫 사본은 무료. 데이터 이벤트·Insights는 켜지 않음. 로그 S3 저장 비용만 |
| AWS Budgets | 예산 알림 무료. 유료인 예산 액션·리포트는 사용하지 않음 |
| IAM, OIDC 공급자 | 무료 |

- 암호화는 S3 관리 키(SSE-S3). KMS 고객 관리 키는 키마다 월 요금이 있어 사용하지 않음

## 확인 명령

자격 증명 없이 실행할 수 있습니다.

```sh
terraform fmt -recursive -check
terraform -chdir=envs/dev init -backend=false && terraform -chdir=envs/dev validate
```
