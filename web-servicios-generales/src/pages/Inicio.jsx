import { fetchBuses, fetchRoutes, fetchStops } from '../services/api.js';
import { usePolling } from '../hooks/usePolling.js';
import MapaBuses from '../components/MapaBuses.jsx';

const hora = (iso) => (iso ? new Date(iso).toLocaleTimeString('es-EC', { timeZone: 'America/Guayaquil' }) : '—');

export default function Inicio() {
  const buses = usePolling(fetchBuses, 3000);
  const rutas = usePolling(fetchRoutes, 60000);
  const paradas = usePolling(fetchStops, 60000);
  const lista = buses.data?.buses ?? [];
  const ultima = lista.map((b) => b.updatedAt).sort().at(-1);

  return (
    <>
      <p className="aviso">
        Esta pantalla funciona con <b>datos simulados</b>: el recorrido y los buses no son reales todavía.
      </p>
      {buses.error && <p className="err" role="alert">No se pudo contactar al backend ({buses.error.message}). ¿Está corriendo en el puerto 3000?</p>}
      <MapaBuses buses={lista} rutas={rutas.data?.routes ?? []} paradas={paradas.data?.stops ?? []} />
      <p className="ultima">Última actualización GPS: <b>{hora(ultima)}</b> (hora de Ecuador)</p>
      <table className="tabla">
        <thead><tr><th>Bus</th><th>Ruta</th><th>Conexión</th><th>Actualizado</th></tr></thead>
        <tbody>
          {lista.map((b) => (
            <tr key={b.id}><td>{b.id}</td><td>{b.routeId}</td><td>{b.connection}</td><td>{hora(b.updatedAt)}</td></tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
