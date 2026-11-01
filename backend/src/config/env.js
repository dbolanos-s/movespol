import 'dotenv/config';

const lista = (v) =>
  (v || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

export const config = {
  port: Number(process.env.PORT) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  // Fase 1: siempre simulado. Firebase real se conecta en la Fase 3.
  simulate: (process.env.SIMULATE ?? 'true') === 'true',
  adminDevToken: process.env.ADMIN_DEV_TOKEN || '',
  corsOrigins: lista(process.env.CORS_ORIGINS || 'http://localhost:5173'),
};
