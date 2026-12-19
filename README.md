![Cloud & DevOps Pipeline Banner](./assets/Gemini_Generated_Image_26f6f6c1b54cab1a.jpeg)

# Projeto Cloud & DevOps: API REST TypeScript do Local à AWS

## Sobre este Repositório

Este repositório documenta e implementa um projeto completo de **Cloud & DevOps**, construído de forma progressiva, modular e orientada a boas práticas de engenharia e produção.

A jornada começa com uma **API REST em Node.js + TypeScript + Express + TypeORM** seguindo princípios **SOLID** — com migrations, soft delete, testes unitários (Jest) e banco **PostgreSQL** containerizado via **Docker & Docker Compose** — e evolui para automação com **Shell Scripts**, pipeline **CI/CD no GitHub Actions** (com scan de segurança **Trivy**), **Infraestrutura como Código (IaC) com Terraform** na AWS (VPC Multi-AZ, Security Groups em camadas, Remote State no S3, RDS, ECR e EKS) e orquestração com **Kubernetes**.

```text
[ Local - Docker & API ]          [ CI/CD - GitHub Actions ]          [ Cloud AWS - Terraform (IaC) ]
Etapa 1: API + TypeORM + PG       Etapa 3: Testes + Coverage          Etapa 4: Remote State S3
         │                                 │                                   │
         ▼                                 ▼                                   ▼
Etapa 2: Dockerfile Multi-stage   Build Docker + Scan Trivy           VPC (2 AZs) + NAT + SGs
         │                                 │                                   │
         ▼                                 ▼                                   ▼
Compose + Shell Scripts  ──────▶  Imagem validada no CI   ────────▶   RDS + S3 + ECR + EKS (K8s)
```

---

## Tecnologias e Ferramentas

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js_20-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![TypeORM](https://img.shields.io/badge/TypeORM-FE0803?style=for-the-badge&logo=typeorm&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL_16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Jest](https://img.shields.io/badge/Jest-C21325?style=for-the-badge&logo=jest&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)
![Terraform](https://img.shields.io/badge/Terraform-7B42BC?style=for-the-badge&logo=terraform&logoColor=white)
![AWS](https://img.shields.io/badge/AWS-232F3E?style=for-the-badge&logo=amazonaws&logoColor=white)
![Kubernetes](https://img.shields.io/badge/Kubernetes-326CE5?style=for-the-badge&logo=kubernetes&logoColor=white)

---

## Arquitetura AWS (Terraform)

![Arquitetura AWS do Projeto](./assets/Gemini_Generated_Image_afc193f625b9bd86.jpeg)

### Como a Rede e Segurança Funcionam
1. **Remote State Seguro:** o estado do Terraform (`terraform.tfstate`) é armazenado em um bucket **Amazon S3** dedicado com criptografia, versionamento e lock nativo (`use_lockfile`), configurado via `backend.hcl` local.
2. **Isolamento em 2 Zonas de Disponibilidade (`us-east-1a` / `us-east-1b`):**
   - **Subnets Públicas (`10.0.1.0/24` e `10.0.2.0/24`):** roteadas para o **Internet Gateway (IGW)** para hospedar Load Balancers (`ALB`) e o **NAT Gateway**.
   - **Subnets Privadas (`10.0.11.0/24` e `10.0.12.0/24`):** sem IP público; saída à internet apenas via **NAT Gateway**.
3. **Security Groups em Camadas (Menor Privilégio):**
   - `alb-sg` → aceita HTTP/HTTPS (`80`/`443`) da internet.
   - `app-sg` → aceita porta `3000` **somente** do `alb-sg`.
   - `rds-sg` → aceita PostgreSQL (`5432`) **somente** do `app-sg`.

---

## Pré-requisitos do Ambiente

- **Node.js 20+** e **npm**
- **Docker** e **Docker Compose**
- **Git Bash** (ou shell Linux/macOS para executar os scripts `.sh`)
- **Terraform >= 1.10.0** e **AWS CLI v2** (para a camada de IaC)

---

## Estrutura do Projeto

```text
├── .github/workflows/
│   ├── ci.yml                  # CI: testes com cobertura, build TS, build Docker e scan Trivy
│   └── cd.yaml                 # CD: autenticação OIDC na AWS, push para ECR e deploy no EKS
├── assets/                     # Imagens do banner e diagrama da arquitetura
├── docs/                       # Guias e roteiros técnicos do projeto
├── scripts/
│   ├── entrypoint.sh           # Aguarda Postgres, roda migrations e inicia a API
│   ├── smoke-test.sh           # Validação automatizada de /health + CRUD via curl
│   └── dev-setup.sh            # Setup inicial do ambiente local
├── src/
│   ├── controllers/            # Controladores HTTP + testes unitários
│   ├── database/               # DataSource do TypeORM
│   ├── entities/               # Entidade User (UUID + Soft Delete)
│   ├── errors/                 # Tratamento de erros (AppError)
│   ├── interfaces/             # Contratos e DTOs (SOLID)
│   ├── migrations/             # Migrations do banco de dados
│   ├── repositories/           # Repositório TypeORM + testes unitários
│   ├── routes/                 # Rotas da API
│   ├── services/               # Regras de negócio + testes unitários
│   ├── app.ts                  # Configuração do Express e /health
│   └── server.ts               # Bootstrap do servidor e DataSource
├── k8s/                        # Manifestos Kubernetes (Namespace, ConfigMap, Job, Deployment, Ingress, HPA)
├── terraform/
│   ├── modules/                # Módulos AWS: network, rds, s3, ecr e eks
│   ├── backend.hcl.example     # Modelo de configuração do Remote State S3
│   ├── terraform.tfvars.example# Modelo de variáveis do ambiente
│   ├── main.tf / providers.tf / variables.tf / versions.tf / outputs.tf
├── Dockerfile                  # Build multi-stage com usuário non-root (node)
└── docker-compose.yml          # Orquestração local (API + PostgreSQL 16)
```

---

## Como Executar

### Opção 1 — Full Stack com Docker Compose (Recomendado)

```bash
# Subir PostgreSQL + API (build da imagem + migrations automáticas via entrypoint.sh)
docker compose up --build -d --wait

# Verificar containers e saúde
docker compose ps
```

Rodar o **Smoke Test** automatizado contra a aplicação no ar:
```bash
bash scripts/smoke-test.sh
```

Para parar os containers:
```bash
docker compose down
```

### Opção 2 — Desenvolvimento Local

```bash
# 1. Preparar ambiente automaticamente (cria .env, sobe Postgres, roda migrations e testes)
bash scripts/dev-setup.sh

# 2. Iniciar API em modo desenvolvimento
npm run dev
```

### Opção 3 — Validar Infraestrutura Terraform

```bash
cd terraform
cp backend.hcl.example backend.hcl   # preencha com o nome do seu bucket de state
export AWS_PROFILE=devops-lab-tf     # perfil AWS autenticado
terraform init -backend-config=backend.hcl
terraform validate
terraform plan
```

### Opção 4 — Orquestração com Kubernetes (Kind / EKS)

```bash
# 1. Crie o Secret local a partir do modelo
cp k8s/02-secret.yaml.example k8s/02-secret.yaml

# 2. (Se usar Kind local) Carregue a imagem no cluster
docker build -t api-crud-ts:latest .
kind load docker-image api-crud-ts:latest --name lab-k8s

# 3. Aplique os manifestos
kubectl apply -f k8s/
kubectl rollout status deployment/api -n projeto-cloud-devops

# 4. (No EKS) Obtenha o endereço público do Load Balancer
kubectl get svc api-service -n projeto-cloud-devops
```

---

## Endpoints da API

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/health` | Healthcheck da API e validação real de conexão com o PostgreSQL (`SELECT 1`) |
| `POST` | `/users` | Cria um novo usuário (`{ "name": "string", "email": "string" }`) |
| `GET` | `/users` | Lista todos os usuários ativos |
| `GET` | `/users/:id` | Busca um usuário pelo UUID |
| `PUT` / `PATCH` | `/users/:id` | Atualiza dados de um usuário |
| `DELETE` | `/users/:id` | Remove um usuário via **Soft Delete** (`deleted_at`) |

---

## Pipeline CI/CD

### 1. Integração Contínua ([`.github/workflows/ci.yml`](.github/workflows/ci.yml))
Disparado em `push` e `pull_request` para `main`, `develop` e `staging`:
1. **`build-and-test`:** configura Node.js `20.x`, instala dependências (`npm ci`), executa os testes com cobertura (`npm run test:coverage`) e compila o TypeScript (`npm run build`).
2. **`docker-build-and-scan`:** realiza o build da imagem Docker a partir do `Dockerfile` e executa scan de vulnerabilidades (`CRITICAL`, `HIGH`) com **Trivy**.

### 2. Entrega Contínua ([`.github/workflows/cd.yaml`](.github/workflows/cd.yaml))
Disparado após o workflow `CI` concluir com sucesso na `main` (ou manualmente via `workflow_dispatch`):
1. Autentica na AWS via **OIDC** (`aws-actions/configure-aws-credentials@v4` usando `secrets.AWS_ROLE_ARN`).
2. Faz login no **Amazon ECR**, realiza o build e envia a imagem taggeada com `${{ github.sha }}` e `latest`.
3. Atualiza o `kubeconfig` do **Amazon EKS**, aplica o `Service` (`LoadBalancer` público) e executa o rolling update do `Deployment` (`kubectl apply -f k8s/06-service.yaml`, `kubectl set image` + `kubectl rollout status`).
