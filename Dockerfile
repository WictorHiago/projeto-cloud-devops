# --- Estágio 1: Build (compila TypeScript -> JavaScript) ---
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY tsconfig.json ./
COPY src ./src
RUN npm run build

# --- Estágio 2: Runner (imagem final enxuta para produção) ---
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

# copia apenas o código compilado no estagio builder
COPY --from=builder /app/dist ./dist
# script de execução dentro do container da API para garantir que o postgres está aceitando conexões
COPY scripts/entrypoint.sh ./scripts/entrypoint.sh
RUN sed -i 's/\r$//' ./scripts/entrypoint.sh && chmod +x ./scripts/entrypoint.sh && chown -R node:node /app

USER node

EXPOSE 3000

# Healthcheck usando Node nativo (sem precisar instalar curl no Alpine)
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
CMD node -e "fetch('http://localhost:3000/health').then(r => process.exit(r.ok ? 0 :1)).catch(() => process.exit(1))"

CMD ["node", "dist/server.js"]
CMD ["./scripts/entrypoint.sh"]