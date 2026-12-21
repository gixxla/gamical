locals {
  env         = "prod"
  name_prefix = "${var.project}-${local.env}"
}

# global/에서 만든 계정 공용 GitHub OIDC 공급자를 조회합니다
data "aws_iam_openid_connect_provider" "github" {
  url = "https://token.actions.githubusercontent.com"
}

module "static_site" {
  source = "../../modules/static-site"

  name_prefix = local.name_prefix
}

# 일정 데이터 S3 쓰기는 CI 역할만 할 수 있고, data/ 아래만 허용합니다(tech-decisions.md ADR-017 저장소·배포)
data "aws_iam_policy_document" "data_deploy" {
  statement {
    sid       = "ListDataPrefix"
    effect    = "Allow"
    actions   = ["s3:ListBucket"]
    resources = [module.static_site.bucket_arn]

    condition {
      test     = "StringLike"
      variable = "s3:prefix"
      values   = ["data/*"]
    }
  }

  statement {
    sid    = "WriteDataObjects"
    effect = "Allow"
    actions = [
      "s3:GetObject",
      "s3:PutObject",
      "s3:DeleteObject",
    ]
    resources = ["${module.static_site.bucket_arn}/data/*"]
  }
}

module "data_deploy_role" {
  source = "../../modules/github-oidc-role"

  name               = "${local.name_prefix}-data-deploy"
  description        = "GitHub Actions: gamical-data 일정 데이터를 ${local.env} S3에 배포"
  oidc_provider_arn  = data.aws_iam_openid_connect_provider.github.arn
  subjects           = var.data_deploy_subjects
  inline_policy_json = data.aws_iam_policy_document.data_deploy.json
}
