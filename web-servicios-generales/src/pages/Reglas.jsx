import { useCfg, setCfg, resetCfg } from '../datos/config.js';
import { SinDatos } from '../components/ui.jsx';

const Rango = ({ cfg, id, label, desc, min, max, unit }) => (
  <div className="rule">
    <div><b>{label}</b><small>{desc}</small></div>
    <div className="rctl">
      <input type="range" min={min} max={max} value={cfg[id]} aria-label={label} onChange={(e) => setCfg(id, +e.target.value)} />
      <span className="num rv">{cfg[id]} {unit}</span>
    </div>
  </div>
);
const Interruptor = ({ cfg, id, label, desc }) => (
  <div className="rule">
    <div><b>{label}</b><small>{desc}</small></div>
    <div className="rctl swrow"><button className="sw" role="switch" aria-checked={!!cfg[id]} aria-label={label} onClick={() => setCfg(id, !cfg[id])}><i /></button></div>
  </div>
);

export default function Reglas() {
  const cfg = useCfg();
  return (
    <>
      <p className="lead">Aquí Servicios Generales define cuándo el sistema debe avisar. Estos parámetros se guardan en este navegador y se aplicarán a las alertas cuando lleguen datos reales de sensores y cámaras.</p>
      <div className="grid2">
        <section className="card">
          <div className="card-h"><h2>Parámetros del sistema</h2><button className="btn sm ghost" onClick={resetCfg}>Restablecer valores</button></div>
          <Rango cfg={cfg} id="thrStop" label="Alta concentración en una parada" desc="Se alerta al coordinador cuando hay al menos esta cantidad de estudiantes." min={10} max={60} unit="estud." />
          <Rango cfg={cfg} id="thrBikes" label="Pocas bicicletas en una estación" desc="Se alerta cuando quedan estas bicicletas o menos (ej. 5 o 7)." min={1} max={10} unit="bicis" />
          <Rango cfg={cfg} id="thrOcc" label="Bus casi lleno" desc="Se avisa cuando un bus en ruta supera este porcentaje de ocupación." min={60} max={100} unit="%" />
          <Rango cfg={cfg} id="waitMin" label="Espera máxima en Garita antes de salir" desc="Si el bus no se llena, sale cuando se cumple este tiempo (3 a 5 min fuera de hora pico)." min={1} max={10} unit="min" />
          <Rango cfg={cfg} id="expressMax" label="Máximo de buses Express a la vez" desc="Limita cuántos buses pueden estar en Ruta Express al mismo tiempo." min={1} max={3} unit="buses" />
          <Interruptor cfg={cfg} id="auto" label="Salida automática" desc="Si está activo, el bus sale al llenarse o al cumplirse la espera. Si no, espera la orden del coordinador." />
          <Interruptor cfg={cfg} id="expressOn" label="Ruta Express habilitada" desc="Directo a FIEC, gira por FCSH y regresa a Garita." />
          <Interruptor cfg={cfg} id="completaOn" label="Ruta Completa habilitada" desc="Recorre todas las paradas del campus." />
        </section>
        <section className="card">
          <div className="card-h"><h2>Alertas activas ahora</h2></div>
          <SinDatos fuente="sensores, cámaras y estaciones BiciPOL">Sin alertas: todavía no llegan datos para evaluar las reglas.</SinDatos>
        </section>
      </div>
    </>
  );
}
