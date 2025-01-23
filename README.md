# API CRUD com TypeScript e Express

API REST desenvolvida com TypeScript e Express demonstrando práticas de CI/CD (Integração Contínua e Entrega Contínua).

## Tecnologias

- TypeScript
- Express
- Node.js
- Jest (Testes)
- GitHub Actions (CI/CD)

## Estrutura do Projeto

```
src/
├── controllers/    # Controladores da aplicação
├── services/      # Camada de serviços
└── routes/        # Rotas da API
```

## Como Executar

1. Instale as dependências:
```bash
npm install
```

2. Execute em modo desenvolvimento:
```bash
npm run dev
```

3. Execute os testes:
```bash
npm test
```

4. Build para produção:
```bash
npm run build
npm start
```

## Pipeline CI/CD

Nosso projeto utiliza GitHub Actions para automatizar o processo de integração e entrega contínua.

### Workflow de CI

O arquivo `.github/workflows/ci.yml` configura nosso pipeline de CI com os seguintes passos:

#### Gatilhos
- Push na branch main
- Pull Requests para main

#### Processo
1. **Preparação do Ambiente**
   - Usa Ubuntu como ambiente de execução
   - Configura Node.js 18.x
   - Habilita cache do npm para maior velocidade

2. **Instalação**
   - Usa `npm ci` para instalação consistente das dependências
   - Garante que package-lock.json seja respeitado

3. **Testes**
   - Executa a suite de testes completa
   - Falha o pipeline se encontrar erros

4. **Build**
   - Compila o código TypeScript
   - Verifica se o projeto pode ser buildado corretamente

### Status do Pipeline

O pipeline garante que:
- Código novo é sempre testado
- Build está sempre funcionando
- Problemas são identificados rapidamente
- Processo é consistente e automatizado

## Endpoints

### Usuários

- `POST /users`: Criar novo usuário
  ```json
  {
    "name": "string",
    "email": "string"
  }
  ```