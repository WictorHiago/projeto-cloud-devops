# Tutorial de Ponta a Ponta — Projeto Cloud & DevOps

Este guia reúne o passo a passo completo para:
1. **Rodar e validar a aplicação atual do zero** (API TypeScript + Express + TypeORM + PostgreSQL).
2. **Executar todas as fases do treinamento Cloud & DevOps** descritas em `Cloud-DevOps.md` (Docker, Shell Script, CI/CD, Terraform, AWS e Kubernetes).

---

## Parte 1 — Rodando e testando a aplicação atual do zero

### 1. Pré-requisitos
- **Node.js** (v20+ ou v24) e **npm**
- **Docker** e **Docker Compose** (`docker compose version`)
- **Git** e **curl**

### 2. Configurar variáveis de ambiente
Garanta que o arquivo `.env` existe na raiz do projeto (baseado no [`.env.example`](../.env.example)):

```env
NODE_ENV=development
PORT=3000

DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASS=postgres
DB_NAME=app_dev
```

### 3. Instalar dependências, rodar testes unitários e compilar
```powershell
npm install
npm test
npm run build
```
- `npm test`: executa as suítes Jest (controller, service e repository).
- `npm run build`: compila o código TypeScript para `dist/`.

### 4. Subir o PostgreSQL e executar as migrations
```powershell
docker compose up -d --wait
docker compose ps
npm run migration:run
npm run migration:show
```
- O container `projeto-cloud-devops-postgres` deve aparecer com status `healthy`.
- `migration:show` deve exibir `[X] 1 CreateUsersTable1700000000000`.

### 5. Iniciar a API
Em modo desenvolvimento:
```powershell
npm run dev
```
*(Ou em modo produção compilado: `npm start`.)*

### 6. Testar o CRUD completo via `curl` (em outro terminal)

1. **Healthcheck (valida API + conexão com PostgreSQL):**
   ```powershell
   curl.exe http://localhost:3000/health
   ```
   Esperado: `{"status":"ok","database":"connected"}`

2. **Criar usuário (`POST /users`):**
   ```powershell
   '{"name":"Wictor DevOps","email":"wictor@devops.local"}' | curl.exe -X POST http://localhost:3000/users -H "Content-Type: application/json" --data-binary "@-"
   ```
   *(Copie o `id` UUID retornado na resposta.)*

3. **Listar usuários (`GET /users`):**
   ```powershell
   curl.exe http://localhost:3000/users
   ```

4. **Buscar por ID (`GET /users/<ID>`):**
   ```powershell
   curl.exe http://localhost:3000/users/<ID>
   ```

5. **Atualizar usuário (`PUT /users/<ID>`):**
   ```powershell
   '{"name":"Wictor Cloud DevOps"}' | curl.exe -X PUT http://localhost:3000/users/<ID> -H "Content-Type: application/json" --data-binary "@-"
   ```

6. **Soft Delete (`DELETE /users/<ID>`):**
   ```powershell
   curl.exe -X DELETE http://localhost:3000/users/<ID>
   ```
   Em seguida, rode `curl.exe http://localhost:3000/users` e `curl.exe http://localhost:3000/users/<ID>`: o usuário não aparece mais na listagem e retorna `404`.

### 7. Parar o ambiente local
- Pressione `Ctrl + C` no terminal da API.
- Para parar o banco preservando os dados no volume:
  ```powershell
  docker compose stop
  ```

---

## Parte 2 — Roteiro prático de ponta a ponta (Cloud & DevOps)

A ordem abaixo segue o fluxo real de um projeto em produção: **Container -> Automação -> CI/CD -> Infraestrutura (Terraform) -> Orquestração (Kubernetes)**.

### Etapa 1 — Docker (Containerização da API)
1. Criar `.dockerignore` (ignorando `node_modules`, `dist`, `.env`, `.git`, `coverage`).
2. Criar `Dockerfile` com **multi-stage build**:
   - **Stage 1 (`builder`):** instala dependências e executa `npm run build`.
   - **Stage 2 (`runner`):** imagem `node:20-alpine` limpa, `npm ci --omit=dev`, copia `dist/`, executa como `USER node` (non-root) e expõe a porta `3000`.
3. Atualizar [`docker-compose.yml`](../docker-compose.yml) para incluir o serviço `api` dependendo do `postgres` (`condition: service_healthy`) com `DB_HOST=postgres`.
4. Testar o ambiente completo containerizado:
   ```powershell
   docker compose up --build -d
   docker compose logs -f api
   ```

### Etapa 2 — Shell Scripts (`scripts/`)
1. Criar `scripts/entrypoint.sh` para o container: aguardar o PostgreSQL aceitar conexões, executar as migrations e iniciar `node dist/server.js`.
2. Criar `scripts/smoke-test.sh` para automatizar os testes com `curl` (`/health` + CRUD) após o deploy.
3. Criar `scripts/dev-setup.sh` para automatizar o setup inicial local.

### Etapa 3 — CI/CD com GitHub Actions (`.github/workflows/`)
1. Atualizar [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) para Node `20.x` (ou `22.x`), executando `npm ci`, `npm run test:coverage` e `npm run build`.
2. Adicionar etapa de **build da imagem Docker** + scan de vulnerabilidades (ex.: Trivy).
3. Configurar autenticação na AWS (OIDC ou GitHub Secrets) e push da imagem para o **Amazon ECR** a cada push na `main`.

### Etapa 4 — Infraestrutura como Código com Terraform (`terraform/`)
*(Pré-requisitos: AWS CLI configurada com `aws login` ou credenciais válidas, e Terraform instalado.)*

Dica antes de começar: fixar o perfil no terminal atual

Para não precisar digitar --profile devops-lab em todo comando:

## no bash
export AWS_PROFILE=devops-lab

## no powerShekk
$env:AWS_PROFILE="devops-lab"

fazer login: aws login --profile devops-lab
depois: aws sts get-caller-identity --profile devops-lab

1. **Remote State (S3):** criar bucket S3 para armazenar o `terraform.tfstate` com versionamento e criptografia, e configurar o bloco `backend "s3"`.

```
# 1. Criar o bucket na região us-east-1
aws s3api create-bucket \
  --bucket nome-do-bucket-xxxxxxxxx \
  --region us-east-1

# 2. Ativar versionamento (protege contra sobrescrita/exclusão acidental do state)
aws s3api put-bucket-versioning \
  --bucket nome-do-bucket-xxxxxxxxxx \
  --versioning-configuration Status=Enabled

# 3. Bloquear 100% de acesso público (segurança obrigatória para tfstate)
aws s3api put-public-access-block \
  --bucket nome-do-bucket-xxxxxxxxxx \
  --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
```

2. **Rede e Segurança (`modules/network`):**
   - Provisionar VPC, subnets públicas e privadas, Internet Gateway e NAT Gateway.
   - Configurar **Security Groups** em camadas: `sg_alb` (80/443) -> `sg_eks` (3000) -> `sg_rds` (`5432` liberado **apenas** para `sg_eks`).
3. **RDS e S3 (`modules/rds` e `modules/s3`):**
   - Provisionar **Amazon RDS PostgreSQL** em subnets privadas (`publicly_accessible = false`).
   - Provisionar bucket **S3** da aplicação com bloqueio de acesso público.
4. **ECR e EKS (`modules/ecr` e `modules/eks`):**
   - Provisionar repositório **ECR** e cluster **Amazon EKS** com Node Group nas subnets privadas.
5. **Fluxo de execução Terraform:**
   ```powershell
   terraform init
   terraform fmt -check
   terraform validate
   terraform plan -out=tfplan
   terraform apply tfplan
   ```
6. Conectar o `kubectl` ao cluster:
   ```powershell
   aws eks update-kubeconfig --region <REGIAO> --name <NOME_DO_CLUSTER>
   kubectl get nodes
   ```

### Etapa 5 — Kubernetes (`k8s/`)
*(Dica: valide todos os manifestos primeiro em um cluster local como **Kind**, **Minikube** ou **Docker Desktop Kubernetes** antes de aplicar no EKS.)*

1. Criar `namespace.yaml`, `configmap.yaml` e `secret.yaml` (com `DB_HOST` apontando para o endpoint do RDS no EKS ou Postgres local no Kind).
2. Criar `migration-job.yaml` (`kind: Job`) para executar as migrations antes de subir os pods da API.
3. Criar `deployment.yaml` com:
   - 2+ réplicas
   - `readinessProbe` e `livenessProbe` em `GET /health`
   - `resources` (`requests` e `limits`)
   - `securityContext` non-root
4. Criar `service.yaml`, `ingress.yaml` e `hpa.yaml`.
5. Aplicar e validar:
   ```powershell
   kubectl apply -f k8s/
   kubectl get pods -n projeto-cloud-devops
   kubectl rollout status deployment/api -n projeto-cloud-devops
   ```

### Etapa 6 — Encerramento seguro do laboratório (AWS)
Ao finalizar os testes na nuvem, remova os recursos para evitar custos inesperados:
```powershell
kubectl delete -f k8s/
terraform destroy
```
