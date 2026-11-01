import { Router } from 'express';
import { config } from '../config/env.js';
import { adminAuth } from '../middleware/adminAuth.js';
import { getPublicBuses, getAdminBuses, getRoutes, getStops, getMeta } from '../services/simulatedData.js';

export const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'movespol-backend',
    simulated: config.simulate,
    time: new Date().toISOString(),
  });
});

// ---- Públicos (app estudiantil y mapa de Servicios Generales) ----
router.get('/api/buses', (_req, res) => res.json({ simulated: true, buses: getPublicBuses() }));
router.get('/api/routes', (_req, res) => res.json({ simulated: true, aviso: getMeta().aviso, routes: getRoutes() }));
router.get('/api/stops', (_req, res) => res.json({ simulated: true, stops: getStops() }));

// ---- Internos (solo Servicios Generales) ----
router.get('/api/admin/buses', adminAuth, (_req, res) => res.json({ simulated: true, buses: getAdminBuses() }));
