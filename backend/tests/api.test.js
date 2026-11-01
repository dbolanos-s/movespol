import request from 'supertest';
import { describe, it, expect } from 'vitest';
import { buildApp } from '../src/app.js';
import { etaToStop } from '../src/services/eta.js';
import { telemetryEventSchema } from '../src/validators/telemetry.js';

const app = buildApp();
const PRIVADOS = ['occupancyEstimated', 'entriesToday', 'exitsToday', 'sensors', 'temperature'];

describe('API', () => {
  it('GET /health responde ok', async () => {
    const r = await request(app).get('/health');
    expect(r.status).toBe(200);
    expect(r.body.status).toBe('ok');
  });

  it('GET /api/buses solo expone datos públicos y marca simulación', async () => {
    const r = await request(app).get('/api/buses');
    expect(r.status).toBe(200);
    expect(r.body.simulated).toBe(true);
    expect(r.body.buses.length).toBeGreaterThan(0);
    for (const b of r.body.buses) {
      expect(b.simulated).toBe(true);
      expect(b.position.lat).toBeTypeOf('number');
      for (const k of PRIVADOS) expect(b).not.toHaveProperty(k);
    }
  });

  it('GET /api/admin/buses está cerrado sin token', async () => {
    const r = await request(app).get('/api/admin/buses');
    expect([401, 403]).toContain(r.status);
  });
});

describe('ETA (Turf.js)', () => {
  const coordinates = [[0, 0], [0.001, 0], [0.001, 0.001], [0, 0.001], [0, 0]];
  it('la parada detrás del bus se alcanza dando la vuelta', () => {
    const adelante = etaToStop({ coordinates, bus: { lat: 0, lng: 0 }, stop: { lat: 0, lng: 0.001 }, speedMps: 5 });
    const atras = etaToStop({ coordinates, bus: { lat: 0, lng: 0.001 }, stop: { lat: 0, lng: 0 }, speedMps: 5 });
    expect(adelante.seconds).toBeGreaterThan(0);
    expect(atras.distanceM).toBeGreaterThan(adelante.distanceM);
  });
  it('rechaza velocidad cero', () => {
    expect(() => etaToStop({ coordinates, bus: { lat: 0, lng: 0 }, stop: { lat: 0, lng: 0 }, speedMps: 0 })).toThrow();
  });
});

describe('Contrato de telemetría', () => {
  const ok = {
    bus_id: 'BUS_01', boot_id: 1, seq: 1, event_id: 'BUS_01-1-1',
    measured_at_utc: '2026-11-02T13:05:11Z', event_type: 'entry',
    occupancy_estimated: 1, lat: null, lon: null, gps_valid: false, simulated: true,
  };
  it('acepta un evento válido y rechaza campos desconocidos', () => {
    expect(telemetryEventSchema.safeParse(ok).success).toBe(true);
    expect(telemetryEventSchema.safeParse({ ...ok, extra: 1 }).success).toBe(false);
  });
});
