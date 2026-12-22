# GitHub Actions OIDC 공급자. 계정에 URL당 하나만 둘 수 있어 환경별이 아니라 여기서 한 번 생성.
# GitHub OIDC는 AWS가 신뢰 CA로 검증하므로 thumbprint 고정 불필요(2023-07 GitHub 변경 공지).
resource "aws_iam_openid_connect_provider" "github" {
  url            = "https://token.actions.githubusercontent.com"
  client_id_list = ["sts.amazonaws.com"]
}

data "aws_partition" "current" {}

# PR에서 terraform plan만 실행하는 읽기 전용 역할.
# apply는 gixxla가 로컬에서 직접 하므로 CI에는 쓰기 권한을 주지 않음.
data "aws_iam_policy_document" "terraform_plan_state" {
  statement {
    sid       = "ListStateBucket"
    effect    = "Allow"
    actions   = ["s3:ListBucket"]
    resources = ["arn:${data.aws_partition.current.partition}:s3:::${var.state_bucket_name}"]
  }

  statement {
    sid       = "ReadState"
    effect    = "Allow"
    actions   = ["s3:GetObject"]
    resources = ["arn:${data.aws_partition.current.partition}:s3:::${var.state_bucket_name}/*"]
  }

  # S3 잠금 파일(use_lockfile) 생성·삭제. 상태 파일 자체에는 쓰기 권한 없음
  statement {
    sid    = "StateLockFile"
    effect = "Allow"
    actions = [
      "s3:GetObject",
      "s3:PutObject",
      "s3:DeleteObject",
    ]
    resources = ["arn:${data.aws_partition.current.partition}:s3:::${var.state_bucket_name}/*.tflock"]
  }
}

module "terraform_plan_role" {
  source = "../modules/github-oidc-role"

  name               = "${var.project}-ci-terraform-plan"
  description        = "GitHub Actions: terraform plan on gamical pull requests (read-only)"
  oidc_provider_arn  = aws_iam_openid_connect_provider.github.arn
  subjects           = var.terraform_plan_subjects
  inline_policy_json = data.aws_iam_policy_document.terraform_plan_state.json
  # plan은 모든 관리 대상 리소스의 설정을 읽어야 해서 AWS 관리형 ReadOnlyAccess 사용
  managed_policy_arns = ["arn:${data.aws_partition.current.partition}:iam::aws:policy/ReadOnlyAccess"]
}

locals {
   ci_failure_check = 1
}
