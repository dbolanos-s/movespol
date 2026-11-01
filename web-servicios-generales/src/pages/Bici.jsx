import { useCfg } from '../datos/config.js';
import { SinDatos } from '../components/ui.jsx';

const Estacion = ({ nombre }) => (
  <section className="card">
    <div className="card-h"><h2>Estación {nombre}</h2><span className="pill mute">Sin conexión</span></div>
    <SinDatos fuente="sensor de la estación BiciPOL">Aún no hay datos de disponibilidad.</SinDatos>
  </section>
);

export default function Bici() {
  const cfg = useCfg();
  return (
    <>
      <p className="lead">La disponibilidad se mostrará al estudiante en la app (y en el tótem en la Fase 2). Aquí Servicios Generales verá cuándo reponer y si conviene aumentar la capacidad. La alerta se activará cuando queden {cfg.thrBikes} bicicletas o menos (configurable en «Reglas de alerta»).</p>
      <div className="grid2 even"><Estacion nombre="Garita" /><Estacion nombre="Rectorado" /></div>
      <section className="card"><div className="card-h"><h2>Flujo en ambos sentidos</h2></div><SinDatos fuente="registro de inicio y fin de viaje en cada estación">Sin viajes registrados.</SinDatos></section>
    </>
  );
}
