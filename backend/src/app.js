import express from 'express';
import cors from 'cors';
import { config } from './config/env.js';
import { router } from './routes/index.js';

export function buildApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(cors({ origin: config.corsOrigins }));
  app.use(express.json({ limit: '10kb' }));
  app.use(router);
  app.use((_req, res) => res.status(404).json({ error: 'no_encontrado' }));
  return app;
}
