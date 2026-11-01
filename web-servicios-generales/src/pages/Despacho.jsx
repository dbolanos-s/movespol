import { useDatosEnVivo } from '../datos/enVivo.js';
import { STOPS, STOP_IDS } from '../campus/campus.js';
import { SinDatos } from '../components/ui.jsx';
import { useState } from 'react';

export default function Despacho() {
  const d = useDatosEnVivo();
  const [tipo, setTipo] = useState('depart_ex');
  const sinBuses = d.buses.length === 0;
  return (
    <>
      <p className="lead">Servicios Generales decide cuándo sale el siguiente bus y dónde reforzar. Esta pantalla se activa cuando haya buses con GPS conectados; cada decisión quedará registrada.</p>
      <div className="grid2 even">
        <section className="card">
          <div className="card-h"><h2>Nueva decisión de despacho</h2><span className="pill mute">requiere buses conectados</span></div>
          <label className="lbl" htmlFor="dpType">Decisión</label>
          <select id="dpType" value={tipo} onChange={(e) => setTipo(e.target.value)} disabled={sinBuses}>
            <option value="depart_ex">Autorizar salida · Ruta Express</option>
            <option value="depart_co">Autorizar salida · Ruta Completa</option>
            <option value="wait">Ampliar la espera en Garita</option>
            <option value="hold">Retener en Garita (5 min más)</option>
            <option value="prepare">Preparar salida (bus en cola)</option>
            <option value="go_stop">Reforzar una parada</option>
          </select>
          {tipo === 'go_stop' && (
            <><label className="lbl" htmlFor="dpStop">Parada</label>
              <select id="dpStop" disabled={sinBuses}>{STOP_IDS.map((i) => <option key={i} value={i}>{STOPS[i].name}</option>)}</select></>
          )}
          <div className="hintbox">Sin buses conectados no se puede aplicar ninguna decisión.</div>
          <button className="btn" disabled>Aplicar decisión</button>
        </section>
        <section className="card"><div className="card-h"><h2>Estado de la flota</h2></div><SinDatos fuente="GPS y sensores de los buses">Sin buses conectados.</SinDatos></section>
      </div>
      <section className="card"><div className="card-h"><h2>Decisiones registradas</h2></div><SinDatos>Todavía no hay decisiones registradas.</SinDatos></section>
    </>
  );
}
