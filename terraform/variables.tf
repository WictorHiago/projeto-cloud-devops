variable "aws_region" {
  description = "Região da AWS onde os recursos serão provisionados"
  type        = string
  default     = "us-east-1"
}

variable "project_name" {
  description = "Nome base do projeto para nomeação e tags"
  type        = string
  default     = "projeto-cloud-devops"
}

variable "environment" {
  description = "Ambiente de execução (dev, staging, prod)"
  type        = string
  default     = "dev"
}

variable "aws_s3_account_id" {
  description = "Id do S3"
  type        = string
  default     = "000000000000"
}

variable "db_password" {
  type      = string
  sensitive = true
}
