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

variable "data_deploy_subjects" {
  description = "일정 데이터 배포 역할을 빌릴 수 있는 GitHub OIDC sub. 데이터 저장소 main 병합 → prod 배포(tech-decisions.md ADR-019)"
  type        = list(string)
  default     = ["repo:gixxla@131466335/gamical-data@1475346486:ref:refs/heads/main"]
}
