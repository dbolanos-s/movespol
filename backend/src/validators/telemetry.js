import { z } from 'zod';

/** Contrato de eventos del ESP32 (también lo usa el simulador). Ver shared/schemas. */
export const telemetryEventSchema = z
  .object({
    bus_id: z.string().min(1),
    boot_id: z.number().int().nonnegative(),
    seq: z.number().int().nonnegative(),
    event_id: z.string().min(1),
    measured_at_utc: z.string().datetime(),
    event_type: z.enum(['entry', 'exit', 'ambiguous', 'position', 'heartbeat']),
    occupancy_estimated: z.number().int().nullable().optional(),
    lat: z.number().min(-90).max(90).nullable(),
    lon: z.number().min(-180).max(180).nullable(),
    gps_valid: z.boolean(),
    door_open: z.boolean().optional(),
    battery_temp_c: z.number().optional(),
    rssi: z.number().optional(),
    fw_version: z.string().optional(),
    checksum: z.string().optional(),
    simulated: z.boolean().optional(),
  })
  .strict();
