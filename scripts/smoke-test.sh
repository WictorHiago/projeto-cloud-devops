#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${1:-http://localhost:3000}"
TEST_EMAIL="smoke-$(date +%s)@devops.local"

echo "=== 1. Healthcheck (${BASE_URL}/health) ==="
HEALTH=$(curl -fsS "${BASE_URL}/health")
echo "$HEALTH"

echo "=== 2. Criar usuário (POST /users) ==="
CREATED=$(curl -fsS -X POST "${BASE_URL}/users" \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Smoke Test\",\"email\":\"${TEST_EMAIL}\"}")
echo "$CREATED"

USER_ID=$(echo "$CREATED" | sed -n 's/.*"id":"\([^"]*\)".*/\1/p')
if [ -z "$USER_ID" ]; then
  echo "Falha ao obter ID do usuário criado"
  exit 1
fi

echo "=== 3. Listar usuários (GET /users) ==="
curl -fsS "${BASE_URL}/users" | grep -q "$USER_ID"
echo "OK: usuário ${USER_ID} encontrado na listagem"

echo "=== 4. Buscar por ID (GET /users/${USER_ID}) ==="
curl -fsS "${BASE_URL}/users/${USER_ID}" >/dev/null
echo "OK"

echo "=== 5. Atualizar usuário (PUT /users/${USER_ID}) ==="
UPDATED=$(curl -fsS -X PUT "${BASE_URL}/users/${USER_ID}" \
  -H "Content-Type: application/json" \
  -d '{"name":"Smoke Test Updated"}')
echo "$UPDATED" | grep -q "Smoke Test Updated"
echo "OK"

echo "=== 6. Soft delete (DELETE /users/${USER_ID}) ==="
curl -fsS -X DELETE "${BASE_URL}/users/${USER_ID}" >/dev/null
echo "OK"

echo "=== 7. Verificar 404 após soft delete ==="
STATUS=$(curl -s -o /dev/null -w "%{http_code}" "${BASE_URL}/users/${USER_ID}")
if [ "$STATUS" != "404" ]; then
  echo "Esperado HTTP 404 após soft delete, recebido ${STATUS}"
  exit 1
fi
echo "OK (HTTP 404)"

echo "Smoke test concluído com sucesso!"