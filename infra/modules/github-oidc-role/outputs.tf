output "role_arn" {
  description = "GitHub Actions의 role-to-assume 값(GitHub Secrets에 등록)"
  value       = aws_iam_role.this.arn
}

output "role_name" {
  description = "IAM 역할 이름"
  value       = aws_iam_role.this.name
}
