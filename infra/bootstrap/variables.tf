variable "project" {
  description = "리소스 이름 앞에 붙는 프로젝트 이름"
  type        = string
  default     = "gamical"
}

variable "aws_region" {
  description = "상태 저장 버킷 리전"
  type        = string
  default     = "ap-northeast-2"
}

variable "noncurrent_version_expiration_days" {
  description = "상태 파일 이전 버전 보관 일수"
  type        = number
  default     = 90
}
