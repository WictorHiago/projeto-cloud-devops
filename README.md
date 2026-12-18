# API CRUD com TypeScript, Express, TypeORM e PostgreSQL

API REST desenvolvida com TypeScript, Express e TypeORM seguindo princípios **SOLID**, estruturada para práticas de **Cloud & DevOps** (Docker, Shell Scripts, GitHub Actions, Terraform e Kubernetes).

## Tecnologias

- **Node.js 20+ / TypeScript**
- **Express**
- **TypeORM** + **PostgreSQL 16** (com Migrations e Soft Delete)
- **Jest** (Testes unitários com cobertura)
- **Docker** & **Docker Compose** (Multi-stage build + usuário non-root)
- **GitHub Actions** (CI + Build Docker + Scan de vulnerabilidades com Trivy)
- **Terraform** (Infraestrutura como Código na AWS)

## Estrutura do Projeto

```text
├── src/
│   ├── controllers/    # Controladores HTTP
│   ├── database/       # Configuração do DataSource (TypeORM)
│   ├── entities/       # Entidades do banco de dados
│   ├── errors/         # Tratamento de erros de domínio (AppError)
│   ├── interfaces/     # Contratos e DTOs (SOLID)
│   ├── migrations/     # Migrations do TypeORM
│   ├── repositories/   # Camada de acesso a dados
│   ├── routes/         # Rotas da API
│   ├── services/       # Regras de negócio
│   ├── app.ts          # Configuração do Express e rotas
│   └── server.ts       # Inicialização do DataSource e servidor
├── scripts/            # Scripts de automação (entrypoint, smoke test e setup)
├── terraform/          # Infraestrutura como Código (AWS)
├── docs/               # Guias e documentação técnica
├── Dockerfile          # Build multi-stage para produção
└── docker-compose.yml  # Orquestração local (API + PostgreSQL)
```

## Como Executar

### Opção 1 — Tudo via Docker Compose (Recomendado)

```bash
docker compose up --build -d
```

A API executará automaticamente as migrations via `scripts/entrypoint.sh` e ficará disponível em `http://localhost:3000`.

Para rodar o smoke test automatizado:
```bash
bash scripts/smoke-test.sh
```

### Opção 2 — Desenvolvimento Local

1. Copie o arquivo de variáveis de ambiente:
   ```bash
   cp .env.example .env
   ```
2. Instale as dependências e suba o PostgreSQL:
   ```bash
   npm install
   docker compose up -d --wait postgres
   ```
3. Execute as migrations e inicie em modo desenvolvimento:
   ```bash
   npm run migration:run
   npm run dev
   ```
4. Execute os testes unitários:
   ```bash
   npm test
   ```

## Endpoints

- `GET /health` — Healthcheck da API e conexão com o PostgreSQL
- `POST /users` — Criar usuário (`{ "name": "string", "email": "string" }`)
- `GET /users` — Listar usuários ativos
- `GET /users/:id` — Buscar usuário por ID (UUID)
- `PUT /users/:id` / `PATCH /users/:id` — Atualizar usuário
- `DELETE /users/:id` — Soft delete de usuário

## Pipeline CI/CD

O workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) executa em pushes e pull requests para `main`, `develop` e `staging`:
1. **Build e Testes (`build-and-test`):** Node.js 20.x, `npm ci`, `npm run test:coverage` e `npm run build`.
2. **Container e Segurança (`docker-build-and-scan`):** build da imagem Docker e scan de vulnerabilidades com **Trivy**.
