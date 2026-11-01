import { ROUTES, STOP_IDS, STOPS } from '../campus/campus.js';
import { useCfg, setCfg } from '../datos/config.js';
import { SinDatos } from '../components/ui.jsx';

function TarjetaRuta({ r, cfg }) {
  const R = ROUTES[r], key = r === 'express' ? 'expressOn' : 'completaOn', on = cfg[key];
  const ids = R.stops.map((x) => x.id).concat(['garita']);
  return (
    <section className="card">
      <div className="card-h">
        <h2>Ruta {r === 'express' ? 'Express' : 'Completa'}</h2>
        <div className="rctl">{on ? <span className="pill ok">Habilitada</span> : <span className="pill mute">Deshabilitada</span>}
          <button className="sw" role="switch" aria-checked={!!on} aria-label="Habilitar ruta" onClick={() => setCfg(key, !on)}><i /></button></div>
      </div>
      <p className="lead" style={{ marginBottom: 0 }}>{r === 'express' ? 'Va directo a FIEC, gira por FCSH y regresa a Garita. Pensada para el pico de entrada.' : 'Recorre todas las paradas. Cubre las facultades intermedias.'}</p>
      <div className="chain">{ids.map((id, i) => <span key={`${id}-${i}`}>{STOPS[id].name}</span>)}</div>
      <table className="tbl"><tbody>
        <tr><td>Vuelta completa estimada</td><td className="num">— <small>(requiere GPS real)</small></td></tr>
        <tr><td>Buses en esta ruta ahora</td><td>—</td></tr>
        {r === 'express' && <tr><td>Máximo simultáneo</td><td className="num"><b>{cfg.expressMax}</b></td></tr>}
      </tbody></table>
    </section>
  );
}

export default function Rutas() {
  const cfg = useCfg();
  return (
    <>
      <p className="lead">Las dos rutas son una solución logística, no una votación: Servicios Generales decide cuál usar según la demanda que muestra el mapa de concentración. Las paradas y el orden son del esquema del prototipo y deben validarse con el recorrido real.</p>
      <div className="grid2 even"><TarjetaRuta r="completa" cfg={cfg} /><TarjetaRuta r="express" cfg={cfg} /></div>
      <section className="card" style={{ marginBottom: 16 }}><div className="card-h"><h2>Próximas salidas desde Garita</h2></div><SinDatos fuente="GPS de los buses">Sin buses conectados.</SinDatos></section>
      <section className="card">
        <div className="card-h"><h2>Llegadas por parada</h2></div>
        <div className="tblwrap"><table className="tbl">
          <thead><tr><th>Parada</th><th>Estudiantes</th><th>Próximo bus</th><th>Llega en</th></tr></thead>
          <tbody>{STOP_IDS.map((id) => <tr key={id}><td><b>{STOPS[id].name}</b></td><td className="num">—</td><td>—</td><td className="num">—</td></tr>)}</tbody>
        </table></div>
      </section>
    </>
  );
}
