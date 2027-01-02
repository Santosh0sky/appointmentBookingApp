import { env } from './config/env.js';
import { ensureDatabase, sequelize } from './models/index.js';
import { createApp } from './app.js';

async function start() {
  try {
    await ensureDatabase();
    await sequelize.sync({ alter: env.NODE_ENV !== 'production' });
    console.log('Sequelize sync complete (users & appointments tables ensured)');

    const app = createApp();
    const server = app.listen(env.PORT, () => {
      console.log(`Backend server running on http://localhost:${env.PORT}`);
    });

    const shutdown = async (signal) => {
      console.log(`${signal} received, closing server...`);
      server.close(async () => {
        await sequelize.close();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('Unable to start server:', error);
    process.exit(1);
  }
}

start();
