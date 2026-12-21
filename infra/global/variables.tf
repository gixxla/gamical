variable "project" {
  description = "리소스 이름 앞에 붙는 프로젝트 이름"
  type        = string
  default     = "gamical"
}

variable "aws_region" {
  description = "기본 리전"
  type        = string
  default     = "ap-northeast-2"
}

variable "state_bucket_name" {
  description = "Terraform 상태 버킷 이름(bootstrap 출력값). 운영 식별값이라 terraform.tfvars로 전달"
  type        = string
}

variable "terraform_plan_subjects" {
  description = "terraform plan 역할을 빌릴 수 있는 GitHub OIDC sub"
  type        = list(string)
  default     = ["repo:gixxla@131466335/gamical@1503811491:pull_request"]
}

variable "budget_limit_usd" {
  description = "월 비용 예산(USD)"
  type        = number

  validation {
    condition     = var.budget_limit_usd > 0
    error_message = "budget_limit_usd는 0보다 큰 값."
  }
}

variable "budget_alert_emails" {
  description = "예산 알림 받을 이메일 목록. 개인정보라 terraform.tfvars로 전달"
  type        = list(string)
  sensitive   = true
}

variable "budget_actual_threshold_percent" {
  description = "실제 비용이 예산의 몇 %를 넘으면 알릴지"
  type        = number
  default     = 80
}

variable "budget_forecast_threshold_percent" {
  description = "예상 비용이 예산의 몇 %를 넘으면 알릴지"
  type        = number
  default     = 100
}

variable "cloudtrail_log_retention_days" {
  description = "CloudTrail 로그 보관 일수(S3 수명 주기)"
  type        = number
  default     = 365
}
