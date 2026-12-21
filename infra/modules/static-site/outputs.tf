output "bucket_name" {
  description = "정적 파일 버킷 이름(배포 단계에서 사용)"
  value       = aws_s3_bucket.this.id
}

output "bucket_arn" {
  description = "정적 파일 버킷 ARN"
  value       = aws_s3_bucket.this.arn
}

output "distribution_id" {
  description = "CloudFront 배포 ID"
  value       = aws_cloudfront_distribution.this.id
}

output "distribution_arn" {
  description = "CloudFront 배포 ARN"
  value       = aws_cloudfront_distribution.this.arn
}

output "distribution_domain_name" {
  description = "CloudFront 기본 도메인(앱의 데이터 주소)"
  value       = aws_cloudfront_distribution.this.domain_name
}
