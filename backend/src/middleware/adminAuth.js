import crypto from 'node:crypto';
import { config } from '../config/env.js';

/**
 * Protección TEMPORAL de /api/admin/* para desarrollo local (Fase 1).
 * Se reemplaza en la Fase 3 por Firebase Authentication + roles.
 * Si ADMIN_DEV_TOKEN está vacío, las rutas quedan CERRADAS (403).
 */
export function adminAuth(req, res, next) {
  if (!config.adminDevToken) {
    return res.status(403).json({ error: 'admin_deshabilitado' });
  }
  const recibido = (req.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const a = Buffer.from(recibido);
  const b = Buffer.from(config.adminDevToken);
  const ok = a.length === b.length && crypto.timingSafeEqual(a, b);
  if (!ok) return res.status(401).json({ error: 'no_autorizado' });
  next();
}
