// Simulador de telemetría (Fase 1). Imprime eventos JSON con el MISMO contrato que usará el ESP32.
// Todos los eventos llevan simulated:true. Uso: node simulador/src/index.js [--n=5]
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const ruta = JSON.parse(readFileSync(path.join(raiz, 'shared/examples/ruta_simulada.json'), 'utf8'));
const n = Number((process.argv.find((a) => a.startsWith('--n=')) || '--n=5').slice(4));

let seq = 0;
let aforo = 10;
const bootId = 1;
for (let i = 0; i < n; i++) {
  const [lng, lat] = ruta.route.coordinates[i % ruta.route.coordinates.length];
  const tipo = i % 3 === 2 ? 'exit' : 'entry';
  aforo += tipo === 'entry' ? 1 : -1;
  seq += 1;
  console.log(JSON.stringify({
    bus_id: 'BUS_01', boot_id: bootId, seq, event_id: `BUS_01-${bootId}-${seq}`,
    measured_at_utc: new Date(Date.now() + i * 1000).toISOString(),
    event_type: tipo, occupancy_estimated: aforo, lat, lon: lng, gps_valid: true, simulated: true,
  }));
}
