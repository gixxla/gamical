output "github_oidc_provider_arn" {
  description = "GitHub OIDC 공급자 ARN(envs/에서 데이터 소스로 조회)"
  value       = aws_iam_openid_connect_provider.github.arn
}

output "terraform_plan_role_arn" {
  description = "gamical PR의 terraform plan 워크플로 role-to-assume 값"
  value       = module.terraform_plan_role.role_arn
}

output "cloudtrail_bucket_name" {
  description = "CloudTrail 로그 버킷 이름"
  value       = aws_s3_bucket.cloudtrail.id
}
