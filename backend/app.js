import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import { sequelize } from './models/index.js';
import authRouter from './routes/authRoute.js';
import appointmentRouter from './routes/appointmentRoute.js';
import { openApiSpec } from './docs/openapi.js';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';

export function createApp() {
  const app = express();

  const corsOrigin =
    env.CORS_ORIGIN === '*'
      ? true
      : env.CORS_ORIGIN.split(',').map((origin) => origin.trim());

  app.use(cors({ origin: corsOrigin, credentials: true }));
  app.use(express.json({ limit: '1mb' }));

  app.get('/', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'Appointment Booking System API',
      version: '2.0.0',
      docs: '/api/docs',
      health: '/health',
    });
  });

  app.get('/health', async (_req, res) => {
    try {
      await sequelize.authenticate();
      res.json({ status: 'ok', db: 'connected' });
    } catch (error) {
      res.status(500).json({ status: 'error', message: error.message });
    }
  });

  app.get('/api/docs', (_req, res) => {
    res.json(openApiSpec);
  });

  app.use('/api/auth', authRouter);
  app.use('/api/appointments', appointmentRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
