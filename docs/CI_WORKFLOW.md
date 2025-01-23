# 🔄 Explicação Detalhada do Workflow CI

Este documento explica em detalhes cada parte do nosso arquivo de workflow do GitHub Actions (`.github/workflows/ci.yml`).

## 📄 Arquivo Completo

```yaml
name: CI

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  build-and-test:
    runs-on: ubuntu-latest

    steps:
    - uses: actions/checkout@v3

    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18.x'
        cache: 'npm'

    - name: Install Dependencies
      run: npm ci

    - name: Run Tests
      run: npm test

    - name: Build
      run: npm run build
```

## 🔍 Explicação Linha por Linha

### Nome do Workflow
```yaml
name: CI
```
- Define o nome que aparecerá na aba "Actions" do GitHub
- Ajuda a identificar este workflow específico entre outros

### Gatilhos (Triggers)
```yaml
on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]
```
- `on`: Define os eventos que ativam o workflow
- Executa em dois cenários:
  1. Quando código é enviado (push) para a branch main
  2. Quando um Pull Request é aberto/atualizado para a branch main
- Isso garante que todo código novo seja verificado antes de ser integrado

### Definição do Job
```yaml
jobs:
  build-and-test:
    runs-on: ubuntu-latest
```
- `jobs`: Agrupa todas as tarefas do workflow
- `build-and-test`: Nome do job (identificador único)
- `runs-on`: Define o ambiente de execução
  - `ubuntu-latest`: Usa a versão mais recente do Ubuntu
  - Escolhido por ser rápido e econômico

### Passos do Job

#### 1. Checkout do Código
```yaml
steps:
- uses: actions/checkout@v3
```
- Primeiro passo necessário em quase todo workflow
- Clona o repositório no ambiente do CI
- `@v3`: Usa a versão 3 da action (mais estável e rápida)

#### 2. Configuração do Node.js
```yaml
- name: Setup Node.js
  uses: actions/setup-node@v3
  with:
    node-version: '18.x'
    cache: 'npm'
```
- Prepara o ambiente Node.js
- `node-version: '18.x'`: Instala Node.js versão 18
- `cache: 'npm'`: 
  - Habilita cache para pacotes npm
  - Acelera builds futuros
  - Reduz uso de banda e tempo de execução

#### 3. Instalação de Dependências
```yaml
- name: Install Dependencies
  run: npm ci
```
- `npm ci`: Comando especial para ambientes de CI
  - Mais rápido que `npm install`
  - Usa exatamente as versões do package-lock.json
  - Remove node_modules antes de instalar
  - Garante instalações consistentes

#### 4. Execução dos Testes
```yaml
- name: Run Tests
  run: npm test
```
- Executa a suite de testes
- Usa o script definido no package.json
- Falha o workflow se algum teste falhar
- Garante que o código novo não quebrou nada

#### 5. Build do Projeto
```yaml
- name: Build
  run: npm run build
```
- Compila o código TypeScript para JavaScript
- Verifica se o projeto pode ser buildado
- Último passo de verificação antes de aprovar as mudanças

## ⚙️ Comportamento do Workflow

1. **Quando é Executado**
   - A cada push na main
   - A cada pull request para main
   - A cada atualização em um PR aberto

2. **Como Funciona**
   - Executa os passos em sequência
   - Para se algum passo falhar
   - Marca o check como vermelho se falhar
   - Marca como verde se tudo passar

3. **Benefícios**
   - Automatiza verificações
   - Previne problemas na main
   - Mantém qualidade do código
   - Acelera o desenvolvimento

## 🔧 Manutenção

Para manter o workflow atualizado:
1. Mantenha as actions nas últimas versões estáveis
2. Atualize a versão do Node.js quando necessário
3. Adicione novos passos conforme o projeto cresce
4. Monitore o tempo de execução e otimize se necessário
