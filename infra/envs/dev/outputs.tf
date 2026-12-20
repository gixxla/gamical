output "site_bucket_name" {
  description = "정적 파일 버킷 이름(GitHub Actions 배포 대상)"
  value       = module.static_site.bucket_name
}

output "cloudfront_distribution_id" {
  description = "CloudFront 배포 ID"
  value       = module.static_site.distribution_id
}

output "cloudfront_domain_name" {
  description = "CloudFront 기본 도메인(앱이 일정 데이터를 받는 주소)"
  value       = module.static_site.distribution_domain_name
}

output "data_deploy_role_arn" {
  description = "gamical-data 배포 워크플로의 role-to-assume 값"
  value       = module.data_deploy_role.role_arn
}
