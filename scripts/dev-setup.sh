#!/usr/bin/env bash
set -euo pipefail

echo "=== Verificando pré-requisitos ==="
command -v node >/dev/null 2>&1 || { echo "Node.js não encontrado"; exit 1; }
command -v docker >/dev/null 2>&1 || { echo "Docker não encontrado"; exit 1; }

if [ ! -f .env ]; then
    echo "Criando .env a partir de .env.example..."
    cp .env.example .env
fi

if [ ! -d node_modules ]; then
    echo "Instalando dependências..."
    npm ci
fi

echo "=== Subindo PostgreSQL ==="
docker compose up -d --wait postgres

echo "=== Executando migrations ==="
npm run migration:run

echo "=== Executando testes unitarios ==="
npm test

echo "Setup concluido com sucesso!"