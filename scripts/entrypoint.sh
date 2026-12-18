#!/bin/sh
set -e

DB_HOST="${DB_HOST:-postgres}"
DB_PORT="${DB_PORT:-5432}"

echo "Aguardando PostgreSQL em ${DB_HOST}:${DB_PORT}..."
node -e "
    const net = require('net');
    const host = process.env.DB_HOST || '';
    const port = Number(process.env.DB_PORT) || 5432;
    let attempts = 0;
    function check () {
        const socket = net.createConnection({ host, port});
        socket.on('connect', () => { socket.destroy(); process.exit(0); });
        socket.on('error', () => {
            socket.destroy();
            if (++attempts >= 30) process.exit(1);
            setTimeout(check, 1000);
        });
    }
    check();
"

echo "Inciando migrations..."
npx typeorm migration:run -d ./dist/database/data-source.js

echo "Iniciando aplicação..."
exec node dist/server.js