import 'reflect-metadata';
import 'dotenv/config';
import { AppDataSource } from './database/data-source';
import { createApp } from './app';

const PORT = process.env.PORT || 3000;

async function bootstrap() {
  try {
    await AppDataSource.initialize();
    console.log('Conexão com o banco de dados PostgreSQL estabelecida com sucesso!');

    const app = createApp();
    app.listen(PORT, () => {
      console.log(`Servidor rodando na porta ${PORT}`);
    });
  } catch (error) {
    console.error('Erro ao inicializar a aplicação:', error);
    process.exit(1);
  }
}

bootstrap();
