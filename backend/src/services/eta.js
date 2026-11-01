import * as turf from '@turf/turf';

/**
 * ETA por la ruta (Turf.js). Función pura: no depende de Express ni de Firebase.
 * La ruta es un bucle cerrado: el bus siempre avanza en el mismo sentido.
 *
 * @param {object} p
 * @param {number[][]} p.coordinates  Polilínea [lng, lat] de la ruta (bucle cerrado).
 * @param {{lat:number,lng:number}} p.bus   Posición actual del bus.
 * @param {{lat:number,lng:number}} p.stop  Parada de destino.
 * @param {number} p.speedMps  Velocidad media reciente (m/s). Debe ser > 0.
 * @returns {{distanceM:number, seconds:number}}
 */
export function etaToStop({ coordinates, bus, stop, speedMps }) {
  if (!(speedMps > 0)) throw new Error('speedMps debe ser mayor que 0');
  const line = turf.lineString(coordinates);
  const total = turf.length(line, { units: 'meters' });
  const along = (pt) =>
    turf.nearestPointOnLine(line, turf.point([pt.lng, pt.lat]), { units: 'meters' }).properties
      .location;
  const busAt = along(bus);
  const stopAt = along(stop);
  const distanceM = (stopAt - busAt + total) % total;
  return { distanceM: Math.round(distanceM), seconds: Math.round(distanceM / speedMps) };
}

export function routeLengthM(coordinates) {
  return turf.length(turf.lineString(coordinates), { units: 'meters' });
}
