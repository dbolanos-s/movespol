import { useState } from 'react';
import { STOP_IDS, STOPS } from '../campus/campus.js';
import { useDatosEnVivo } from '../datos/enVivo.js';
import { useCfg } from '../datos/config.js';
import MapaCampus from '../components/MapaCampus.jsx';
import MapaGoogle from '../components/MapaGoogle.jsx';
import { SinDatos } from '../components/ui.jsx';

const kpi = (v) => (v == null ? '—' : v);

export default function CentroControl() {
  const d = useDatosEnVivo();
  const cfg = useCfg();
  const [vista, setVista] = useState('esquema');
  const [sel, setSel] = useState(null);
  const conc = d.concentracion;
  const total = conc ? Object.values(conc).reduce((a, n) => a + n, 0) : null;
  const bicis = d.bicis ? Object.values(d.bicis).reduce((a, s) => a + s.bikes, 0) : null;

  return (
    <>
      <div className="kpis">
        <div className="kpi"><small>Estudiantes esperando</small><b>{kpi(total)}</b><span>{conc ? `repartidos en ${STOP_IDS.length} paradas` : 'esperando cámaras de parada'}</span></div>
        <div className="kpi"><small>Buses en servicio</small><b>{d.buses.length ? d.buses.length : '—'}</b><span>{d.buses.length ? 'con GPS activo' : 'esperando GPS de los buses'}</span></div>
        <div className="kpi"><small>Alertas por atender</small><b>{d.conectado ? d.alertas.length : '—'}</b><span>{d.conectado ? 'según los umbrales configurados' : 'se generan con datos reales'}</span></div>
        <div className="kpi"><small>Bicicletas disponibles</small><b>{kpi(bicis)}</b><span>{d.bicis ? 'en las estaciones' : 'esperando estaciones BiciPOL'}</span></div>
      </div>
      <div className="grid2">
        <section className="card">
          <div className="card-h">
            <h2>Mapa del campus</h2>
            <span className="pill dark">Uso exclusivo de Servicios Generales</span>
            <div className="mapswitch" role="group" aria-label="Tipo de mapa">
              <button className={vista === 'esquema' ? 'on' : ''} onClick={() => setVista('esquema')}>Esquema</button>
              <button className={vista === 'google' ? 'on' : ''} onClick={() => setVista('google')}>Google Maps</button>
            </div>
          </div>
          {vista === 'esquema' ? (
            <>
              <MapaCampus sel={sel} onSel={setSel} conc={conc} umbral={cfg.thrStop} />
              <div className="seli">
                {sel ? <><div className="seli-h"><b>{STOPS[sel].name}</b><span className="pill mute">{conc ? `${Math.round(conc[sel] ?? 0)} esperando` : 'sin datos'}</span></div>{STOPS[sel].sub}</> : <p className="splash-note" style={{ margin: 0 }}>Toca una parada para ver su detalle. Buses y concentración se dibujarán cuando haya GPS y cámaras conectados.</p>}
              </div>
            </>
          ) : <MapaGoogle />}
        </section>
        <section className="card">
          <div className="card-h"><h2>Alertas activas</h2><span className="pill mute">{d.alertas.length}</span></div>
          <SinDatos fuente="sensores, cámaras y estaciones BiciPOL">Sin alertas: todavía no llegan datos para evaluar los umbrales.</SinDatos>
        </section>
      </div>
      <div className="grid3">
        <section className="card"><div className="card-h"><h2>Flota</h2><span className="pill mute">pasajeros por sensores del bus</span></div><SinDatos fuente="GPS y sensores ToF de cada bus">Sin buses conectados.</SinDatos></section>
        <section className="card">
          <div className="card-h"><h2>Concentración por parada</h2></div>
          {STOP_IDS.map((id) => (
            <div key={id} className="cr">
              <span>{STOPS[id].name}</span>
              <span className="trk"><u style={{ left: `${Math.min(100, cfg.thrStop / 60 * 100)}%` }} /></span>
              <b className="num">{conc ? Math.round(conc[id] ?? 0) : '—'}</b>
            </div>
          ))}
          <p className="splash-note">La marca vertical es el umbral de alerta configurado ({cfg.thrStop}). Fuente: cámaras de parada (ver «Fuentes y cámaras»).</p>
        </section>
        <section className="card"><div className="card-h"><h2>Actividad reciente</h2></div><SinDatos>Aún no hay actividad.</SinDatos></section>
      </div>
    </>
  );
}
