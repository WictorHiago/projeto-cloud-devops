import express from 'express';
import cors from 'cors';
import { userRoutes } from './routes/user.routes';

const app = express();

app.use(cors());
app.use(express.json());

// Healthcheck endpoint
app.get('/health', (_, res) => {
  res.status(200).json({ status: 'ok' });
});

// Rota raiz com informações da API
app.get('/', (_, res) => {
  res.status(200).json({
    name: 'API CRUD TypeScript',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      users: '/users'
    }
  });
});

app.use('/users', userRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
