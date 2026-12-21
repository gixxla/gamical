# GitHub Actions가 OIDC 토큰으로 빌려 쓰는 IAM 역할.
# 장기 액세스 키를 두지 않기 위한 구조(tech-decisions.md ADR-017 비밀 값).
# sub는 와일드카드 없이 정확히 일치(StringEquals)하는 값만 허용해 저장소·이벤트 범위를 좁힘.
terraform {
  required_providers {
    aws = {
      source = "hashicorp/aws"
    }
  }
}

data "aws_iam_policy_document" "trust" {
  statement {
    effect  = "Allow"
    actions = ["sts:AssumeRoleWithWebIdentity"]

    principals {
      type        = "Federated"
      identifiers = [var.oidc_provider_arn]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:aud"
      values   = ["sts.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:sub"
      values   = var.subjects
    }
  }
}

resource "aws_iam_role" "this" {
  name                 = var.name
  description          = var.description
  assume_role_policy   = data.aws_iam_policy_document.trust.json
  max_session_duration = 3600
}

# 정책 JSON은 다른 리소스(버킷 ARN 등)에서 만들어져 plan 시점에 값을 모를 수 있음.
# 값에 따라 개수를 바꾸면(count) plan이 실패하므로 항상 하나를 만듦
resource "aws_iam_role_policy" "inline" {
  name   = "${var.name}-inline"
  role   = aws_iam_role.this.id
  policy = var.inline_policy_json
}

# global에 이미 적용된 inline[0]을 새 주소로 옮김(삭제·재생성 방지)
moved {
  from = aws_iam_role_policy.inline[0]
  to   = aws_iam_role_policy.inline
}

resource "aws_iam_role_policy_attachment" "managed" {
  for_each = toset(var.managed_policy_arns)

  role       = aws_iam_role.this.name
  policy_arn = each.value
}
