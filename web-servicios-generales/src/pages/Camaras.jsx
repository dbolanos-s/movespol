import { STOP_IDS, STOPS } from '../campus/campus.js';
import { SinDatos } from '../components/ui.jsx';

const FUENTES = [
  ['Ubicación del bus', 'GPS del dispositivo del bus', 'Servicios Generales y estudiantes'],
  ['Tiempo de llegada (ETA)', 'GPS + recorrido de la ruta', 'Servicios Generales y estudiantes'],
  ['Cuántos van dentro del bus', 'Sensores ToF A/B + sensor de puerta', 'Solo Servicios Generales'],
  ['Estudiantes esperando en la parada', 'Cámaras institucionales (conteo, sin guardar video)', 'Solo Servicios Generales'],
  ['Mapa de concentración', 'Suma de las cámaras de parada', 'Solo Servicios Generales'],
];

export default function Camaras() {
  return (
    <>
      <p className="lead">Cada dato tiene una sola fuente, para que los sistemas no se dupliquen: el bus cuenta a los que están adentro y las cámaras de parada cuentan a los que esperan afuera. Esta información es de uso exclusivo de Servicios Generales; el estudiante solo ve el bus y su tiempo de llegada.</p>
      <div className="grid2 even">
        <section className="card">
          <div className="card-h"><h2>Quién aporta cada dato</h2></div>
          <div className="tblwrap"><table className="tbl"><thead><tr><th>Dato</th><th>Fuente</th><th>Quién lo ve</th></tr></thead>
            <tbody>{FUENTES.map((r) => <tr key={r[0]}><td><b>{r[0]}</b></td><td>{r[1]}</td><td>{r[2]}</td></tr>)}</tbody></table></div>
        </section>
        <section className="card">
          <div className="card-h"><h2>Cómo funcionan las cámaras</h2><span className="pill warn">Por confirmar</span></div>
          <ol style={{ paddingLeft: 18, fontSize: 13.5, lineHeight: 1.6 }}>
            <li>Se usan las cámaras que la universidad ya tiene en paradas clave; no se instalan equipos nuevos de video.</li>
            <li>Un servidor interno cuenta personas en la zona marcada de la parada. El video no sale de ese servidor ni se guarda.</li>
            <li>A MoveSpol solo llega un número cada 10 a 30 segundos. No se reconoce ni se identifica a nadie.</li>
            <li>El conteo alimenta el mapa de concentración y las alertas de refuerzo.</li>
            <li>Control de calidad: la cola vista por la cámara en Garita se contrasta con los que subieron según los sensores del bus. Si difieren mucho, se recalibra.</li>
          </ol>
          <p className="splash-note">Antes de operar: permiso de Seguridad y de la autoridad de la universidad, aviso visible en la parada y revisión de la ley de protección de datos.</p>
        </section>
      </div>
      <section className="card">
        <div className="card-h"><h2>Estado por parada</h2><span className="pill mute">cámaras por confirmar con GTSI y Seguridad</span></div>
        <div className="tblwrap"><table className="tbl"><thead><tr><th>Parada</th><th>Cámara</th><th>Esperando</th><th>Observación</th></tr></thead>
          <tbody>{STOP_IDS.map((id) => <tr key={id}><td><b>{STOPS[id].name}</b></td><td><span className="pill mute">Por confirmar</span></td><td className="num">—</td><td>Sin fuente conectada</td></tr>)}</tbody></table></div>
        <SinDatos>El identificador de cada cámara se registrará cuando GTSI confirme cuáles se pueden usar.</SinDatos>
      </section>
    </>
  );
}
