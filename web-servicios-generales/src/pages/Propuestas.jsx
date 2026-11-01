import { useState } from 'react';
import { PROP } from '../campus/propuestas.js';

const TAGS = [['todas', 'Todas'], ['gerencia', 'Servicios Generales'], ['estudiante', 'App del estudiante'], ['sensores', 'Sensores e infraestructura']];
const ETIQ = { gerencia: 'Servicios Generales', estudiante: 'Estudiante', sensores: 'Sensores / GTSI' };

export default function Propuestas() {
  const [tag, setTag] = useState('todas');
  return (
    <>
      <p className="lead">Ideas que salieron de la reunión y que conviene incorporar a la app, ordenadas por quién las usa y en qué fase.</p>
      <div className="tags">{TAGS.map((t) => <button key={t[0]} className={tag === t[0] ? 'on' : ''} onClick={() => setTag(t[0])}>{t[1]}</button>)}</div>
      <div className="pcards">
        {PROP.filter((p) => tag === 'todas' || p[2] === tag).map((p) => (
          <article key={p[0]} className="pc"><b>{p[0]}</b><p>{p[1]}</p>
            <div className="meta"><span className="pill dark">{ETIQ[p[2]]}</span><span className={`pill ${p[3] === 'Fase 1' ? 'ok' : p[3] === 'Fase 2' ? 'warn' : 'mute'}`}>{p[3]}</span><span className="pill mute">{p[4]}</span></div></article>
        ))}
      </div>
      <div className="note"><b>Pendiente de aclarar:</b> en la reunión se mencionó un presupuesto cercano a US$ 11.000 y un costo de programadores de US$ 1.200 por ocho meses. Conviene confirmar si esa cifra es por persona o en total, porque con dos programadores el software podría superar ese presupuesto. Se recomienda preparar un desglose general de la inversión.</div>
    </>
  );
}
