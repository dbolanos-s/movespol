import { fetchBuses, fetchRoutes, fetchStops } from '../services/api.js';
import { usePolling } from '../hooks/usePolling.js';
import MapaBuses from './MapaBuses.jsx';

const hora = (iso) => (iso ? new Date(iso).toLocaleTimeString('es-EC', { timeZone: 'America/Guayaquil' }) : '—');

/** Vista con Google Maps: consume la API del backend (posiciones GPS simuladas, sin ocupación). */
export default function MapaGoogle() {
  const buses = usePolling(fetchBuses, 3000);
  const rutas = usePolling(fetchRoutes, 60000);
  const paradas = usePolling(fetchStops, 60000);
  const lista = buses.data?.buses ?? [];
  const ultima = lista.map((b) => b.updatedAt).sort().at(-1);
  return (
    <div>
      {buses.error && <p className="err" role="alert">No se pudo contactar al backend ({buses.error.message}). ¿Está corriendo en el puerto 3000?</p>}
      <MapaBuses buses={lista} rutas={rutas.data?.routes ?? []} paradas={paradas.data?.stops ?? []} />
      <p className="mapa-nota">Última actualización GPS: <b>{hora(ultima)}</b> (hora de Ecuador) · recorrido simulado del backend, no es el campus real.</p>
    </div>
  );
}
