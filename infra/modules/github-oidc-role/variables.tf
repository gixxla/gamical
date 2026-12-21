variable "name" {
  description = "IAM 역할 이름"
  type        = string
}

variable "description" {
  description = "IAM 역할 설명. IAM은 한글을 받지 않아 영문(ASCII)만"
  type        = string
  default     = ""

  validation {
    condition     = can(regex("^[\\x20-\\x7E]*$", var.description))
    error_message = "description은 영문(ASCII)만 쓸 수 있음. IAM이 한글 설명을 거부함."
  }
}

variable "oidc_provider_arn" {
  description = "GitHub OIDC 공급자 ARN(global에서 생성)"
  type        = string
}

variable "subjects" {
  description = "허용할 OIDC sub 값 목록. 예: repo:gixxla@131466335/gamical@1503811491:pull_request"
  type        = list(string)

  validation {
    condition     = length(var.subjects) > 0 && alltrue([for s in var.subjects : startswith(s, "repo:") && !strcontains(s, "*")])
    error_message = "subjects는 1개 이상, repo:로 시작, 와일드카드(*) 없이 작성."
  }
}

variable "inline_policy_json" {
  description = "역할에 붙일 인라인 정책 JSON"
  type        = string
}

variable "managed_policy_arns" {
  description = "역할에 붙일 관리형 정책 ARN 목록"
  type        = list(string)
  default     = []
}
