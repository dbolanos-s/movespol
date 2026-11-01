const BASE = import.meta.env.VITE_API_URL || '';

async function get(ruta) {
  const r = await fetch(`${BASE}${ruta}`);
  if (!r.ok) throw new Error(`HTTP ${r.status} en ${ruta}`);
  return r.json();
}

export const fetchBuses = () => get('/api/buses');
export const fetchRoutes = () => get('/api/routes');
export const fetchStops = () => get('/api/stops');
