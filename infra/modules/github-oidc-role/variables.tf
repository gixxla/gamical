variable "name" {
  description = "IAM 역할 이름"
  type        = string
}

variable "description" {
  description = "IAM 역할 설명"
  type        = string
  default     = ""
}

variable "oidc_provider_arn" {
  description = "GitHub OIDC 공급자 ARN(global에서 생성)"
  type        = string
}

variable "subjects" {
  description = "허용할 OIDC sub 값 목록. 예: repo:gixxla/gamical:pull_request"
  type        = list(string)

  validation {
    condition     = length(var.subjects) > 0 && alltrue([for s in var.subjects : startswith(s, "repo:") && !strcontains(s, "*")])
    error_message = "subjects는 1개 이상이어야 하고, 각 값은 repo:로 시작하며 와일드카드(*)를 쓸 수 없습니다."
  }
}

variable "inline_policy_json" {
  description = "역할에 붙일 인라인 정책 JSON"
  type        = string
  default     = null
}

variable "managed_policy_arns" {
  description = "역할에 붙일 관리형 정책 ARN 목록"
  type        = list(string)
  default     = []
}
