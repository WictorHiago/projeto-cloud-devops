locals {
  name_prefix = "${var.project_name}-${var.environment}"
}

# 1. Subnet Group (define em quais subnets privadas o RDS pode rodar)
resource "aws_db_subnet_group" "this" {
  name       = "${local.name_prefix}-db-subnet-group"
  subnet_ids = var.private_subnet_ids

  tags = {
    Name = "${local.name_prefix}-db-subnet-group"
  }
}

# 2. Instância RDS PostgreSQL 16
resource "aws_db_instance" "this" {
  identifier = "${local.name_prefix}-postgres"

  engine            = "postgres"
  engine_version    = "16"
  instance_class    = var.instance_class
  allocated_storage = var.allocated_storage
  storage_type      = "gp3"
  storage_encrypted = true

  db_name  = var.db_name
  username = var.db_username
  password = var.db_password

  db_subnet_group_name   = aws_db_subnet_group.this.name
  vpc_security_group_ids = [var.rds_security_group_id]
  publicly_accessible    = false
  multi_az               = var.multi_az

  # Configurações de laboratório para permitir terraform destroy sem travar
  skip_final_snapshot = true
  deletion_protection = false

  tags = {
    Name = "${local.name_prefix}-postgres"
  }

}
