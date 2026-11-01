import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import * as turf from '@turf/turf';
import { etaToStop, routeLengthM } from './eta.js';

// Recorrido SIMULADO. No es un recorrido verificado de ESPOL.
const FIXTURE = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../../shared/examples/ruta_simulada.json',
);
const data = JSON.parse(readFileSync(FIXTURE, 'utf8'));
const coords = data.route.coordinates;
const total = routeLengthM(coords);
const line = turf.lineString(coords);
const SPEED_MPS = 5; // ~18 km/h, simulado

const BUSES = [
  { id: 'BUS_01', routeId: data.route.id, offsetM: 0 },
  { id: 'BUS_02', routeId: data.route.id, offsetM: total / 2 },
];

const posAt = (bus, nowMs) => {
  const d = (((nowMs / 1000) * SPEED_MPS + bus.offsetM) % total + total) % total;
  const [lng, lat] = turf.along(line, d, { units: 'meters' }).geometry.coordinates;
  return { lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) };
};

export const getMeta = () => data.meta;
export const getRoutes = () => [
  { id: data.route.id, name: data.route.name, color: data.route.color, path: coords.map(([lng, lat]) => ({ lat, lng })), simulated: true },
];
export const getStops = () => data.stops.map((s) => ({ ...s, routeId: data.route.id, simulated: true }));

/** Subconjunto PÚBLICO (app estudiantil). Nunca debe incluir aforo ni datos internos. */
export function getPublicBuses(nowMs = Date.now()) {
  return BUSES.map((b) => {
    const position = posAt(b, nowMs);
    const etas = {};
    for (const s of data.stops) {
      etas[s.id] = etaToStop({ coordinates: coords, bus: position, stop: s, speedMps: SPEED_MPS }).seconds;
    }
    return {
      id: b.id,
      routeId: b.routeId,
      position,
      connection: 'online',
      updatedAt: new Date(nowMs).toISOString(),
      etas,
      simulated: true,
    };
  });
}

/** Datos INTERNOS (solo Servicios Generales). Aforo simulado. */
export function getAdminBuses(nowMs = Date.now()) {
  return getPublicBuses(nowMs).map((b, i) => ({
    ...b,
    occupancyEstimated: 12 + ((Math.floor(nowMs / 5000) + i * 7) % 30),
    entriesToday: 120 + i * 15,
    exitsToday: 105 + i * 12,
    sensors: { tofA: 'ok', tofB: 'ok', door: 'ok', gps: 'ok' },
  }));
}
