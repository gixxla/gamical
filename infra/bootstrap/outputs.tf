output "state_bucket_name" {
  description = "backend.tfvars의 bucket 값과 global의 state_bucket_name 값"
  value       = aws_s3_bucket.tfstate.id
}

output "aws_region" {
  description = "backend.tfvars의 region 값"
  value       = var.aws_region
}
