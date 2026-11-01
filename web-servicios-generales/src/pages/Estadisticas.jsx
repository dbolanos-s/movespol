import { STOP_IDS, STOPS } from '../campus/campus.js';
import { SinDatos } from '../components/ui.jsx';

export default function Estadisticas() {
  return (
    <>
      <p className="lead">Datos para decidir a tiempo: cuánta gente se movió, a qué hora, cuántas vueltas hizo cada bus y dónde se acumula la demanda. Se llenará con los registros reales de sensores y cámaras.</p>
      <div className="kpis">
        {[['Salidas de Garita', 'desde el inicio del registro'], ['Estudiantes movilizados', 'al salir de Garita'], ['Ocupación media al salir', 'del cupo del bus'], ['Vueltas completadas', 'por todos los buses']].map(([t, s]) => (
          <div key={t} className="kpi"><small>{t}</small><b>—</b><span>{s}</span></div>
        ))}
      </div>
      <div className="grid2">
        <section className="card"><div className="card-h"><h2>Aglomeración de estudiantes por hora</h2></div><SinDatos fuente="conteo de las cámaras de parada">Sin registros todavía.</SinDatos></section>
        <section className="card">
          <div className="card-h"><h2>Desempeño por bus</h2></div>
          <SinDatos fuente="registro de salidas de cada bus">Sin buses registrados.</SinDatos>
          <div className="row"><button className="btn sm" disabled>Exportar CSV</button></div>
        </section>
      </div>
      <section className="card">
        <div className="card-h"><h2>Concentración por parada · últimos minutos</h2></div>
        <div className="tblwrap"><table className="tbl"><thead><tr><th>Parada</th><th>Ahora</th><th style={{ width: '55%' }}>Tendencia</th></tr></thead>
          <tbody>{STOP_IDS.map((id) => <tr key={id}><td><b>{STOPS[id].name}</b></td><td className="num">—</td><td className="num" style={{ color: 'var(--muted)' }}>sin datos</td></tr>)}</tbody></table></div>
      </section>
    </>
  );
}
