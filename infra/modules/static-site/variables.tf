variable "name_prefix" {
  description = "리소스 이름 접두사. 예: gamical-dev"
  type        = string
}

variable "price_class" {
  description = "CloudFront 가격 등급. PriceClass_200부터 한국 엣지 포함"
  type        = string
  default     = "PriceClass_200"
}

variable "default_ttl_seconds" {
  description = "객체에 Cache-Control이 없을 때 캐시 시간(초)"
  type        = number
  default     = 60
}

variable "max_ttl_seconds" {
  description = "객체 Cache-Control로 허용할 최대 캐시 시간(초)"
  type        = number
  default     = 31536000
}

variable "force_destroy" {
  description = "버킷에 객체가 있어도 destroy 허용 여부"
  type        = bool
  default     = false
}
