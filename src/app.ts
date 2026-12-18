import express from 'express';
import cors from 'cors';
import { AppDataSource } from './database/data-source';
import { createUserRoutes } from './routes/user.routes';

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/health', async (_, res) => {
    try {
      if (!AppDataSource.isInitialized) {
        return res.status(503).json({ status: 'error', database: 'disconnected' });
      }

      await AppDataSource.query('SELECT 1');
      return res.status(200).json({ status: 'ok', database: 'connected' });
    } catch (error) {
      return res.status(503).json({ status: 'error', database: 'disconnected', error });
    }
  });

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

  app.use('/users', createUserRoutes());

  return app;
}
