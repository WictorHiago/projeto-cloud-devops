variable "project_name" {
  type = string
}

variable "environment" {
  type = string
}

variable "force_destroy" {
  description = "Permite destruir o bucket mesmo com arquivos dentro (útil para labs)"
  type        = bool
  default     = true
}
