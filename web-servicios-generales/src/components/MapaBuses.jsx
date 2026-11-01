import { useEffect, useState } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin, useMap } from '@vis.gl/react-google-maps';
import { MAPS_API_KEY, MAPS_MAP_ID, mapsConfigurado } from '../config/maps.js';

function Polilinea({ path, color }) {
  const map = useMap();
  useEffect(() => {
    if (!map) return undefined;
    const pl = new window.google.maps.Polyline({ path, strokeColor: color, strokeWeight: 4, strokeOpacity: 0.9, map });
    return () => pl.setMap(null);
  }, [map, path, color]);
  return null;
}

/**
 * Estados: 'sin_configurar' | 'cargando' | 'listo' | 'error'.
 * "listo" solo se marca cuando Google confirma que las teselas del mapa se cargaron.
 */
export default function MapaBuses({ buses = [], rutas = [], paradas = [], onEstado }) {
  const [estado, setEstado] = useState(mapsConfigurado() ? 'cargando' : 'sin_configurar');
  const [detalle, setDetalle] = useState('');

  const cambiar = (e, d = '') => { setEstado(e); setDetalle(d); onEstado?.(e); };

  useEffect(() => {
    // Google llama a esta función global si la clave es inválida o tiene restricciones que no coinciden
    window.gm_authFailure = () => cambiar('error', 'Google rechazó la clave (inválida, restringida a otro dominio o API no habilitada).');
    return () => { delete window.gm_authFailure; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (estado === 'sin_configurar') {
    return (
      <div className="mapa-estado" role="alert">
        <b>Google Maps no está configurado.</b>
        <p>Define <code>VITE_GOOGLE_MAPS_API_KEY</code> en <code>web-servicios-generales/.env.local</code> y reinicia Vite. Guía: <code>docs/api/google-maps.md</code>.</p>
      </div>
    );
  }

  const centro = paradas[0] ? { lat: paradas[0].lat, lng: paradas[0].lng } : { lat: 0, lng: 0 };
  return (
    <div className="mapa-wrap">
      {estado === 'error' && (
        <div className="mapa-estado" role="alert"><b>Error de Google Maps.</b><p>{detalle}</p></div>
      )}
      {estado === 'cargando' && <div className="mapa-cargando">Cargando mapa…</div>}
      <APIProvider apiKey={MAPS_API_KEY} onError={(e) => cambiar('error', String(e?.message || e))}>
        <Map
          mapId={MAPS_MAP_ID}
          defaultCenter={centro}
          defaultZoom={16}
          gestureHandling="greedy"
          disableDefaultUI={false}
          onTilesLoaded={() => estado !== 'error' && cambiar('listo')}
          style={{ width: '100%', height: '480px' }}
        >
          {rutas.map((r) => <Polilinea key={r.id} path={r.path} color={r.color} />)}
          {paradas.map((p) => (
            <AdvancedMarker key={p.id} position={{ lat: p.lat, lng: p.lng }} title={p.name}>
              <Pin background="#ffffff" borderColor="#012363" glyphColor="#012363" scale={0.8} />
            </AdvancedMarker>
          ))}
          {buses.map((b) => (
            <AdvancedMarker key={b.id} position={b.position} title={`${b.id} (simulado)`}>
              <Pin background="#012363" borderColor="#ffffff" glyphColor="#ffffff" glyph="B" />
            </AdvancedMarker>
          ))}
        </Map>
      </APIProvider>
      <p className="mapa-nota">Estado del mapa: <b>{estado}</b></p>
    </div>
  );
}
