import { memo, useLayoutEffect, useRef, useState } from 'react';
import { MAP } from '../campus/mapaData.js';
import { STOPS, STOP_IDS, P_COMP, P_GO } from '../campus/campus.js';

const MAPW = 920, MAPH = 590, MAPX = 110, MAPY = 36;
const FACLAB = { fcnm: ['FCNM', '#fff'], fiec: ['FIEC', '#fff'], fict: ['FICT', '#fff'], fimcp: ['FIMCP', '#fff'], fadcom: ['FADCOM', '#fff'], fimcm: ['FIMCM', '#fff'], fcsh: ['FCSH', '#4A3B00'], fcv: ['FCV', '#fff'], copol: ['COPOL', '#1E3A8A'], rectorado: ['RECTORADO', '#fff'] };
const FACCOL = { fcnm: '#5E419B', fiec: '#6A92AA', fict: '#3A623E', fimcp: '#2070B8', fadcom: '#E62E92', fimcm: '#0BBEC5', fcsh: '#FAE850', fcv: '#4CBB46', copol: '#F9D493', rectorado: '#D2693C' };
const FACDX = { fcnm: 16, fiec: 8 }, FACDY = { rectorado: -14, fadcom: -14, fimcp: -6, fiec: -4, fcv: -10 };
const FAC_ORDER = ['copol', 'fcv', 'fcsh', 'fadcom', 'fimcm', 'fimcp', 'fiec', 'fict', 'fcnm', 'rectorado'];
const lineD = (P) => `M${P.pts.map((p) => `${p[0]} ${p[1]}`).join(' L')}`;

const Fondo = memo(function Fondo() {
  return (
    <>
      <rect x="-900" y="-900" width="3200" height="2400" fill="#F4F5F2" />
      <path d={MAP.fac.lake.d} fill="#A9C8F5" />
      <path d={MAP.road} fill="#D6D6D6" />
      {FAC_ORDER.map((k) => <path key={k} d={MAP.fac[k].d} fill={FACCOL[k]} stroke="#fff" strokeWidth="2" strokeLinejoin="round" />)}
      <path d={lineD(P_COMP)} fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" opacity=".9" />
      <path className="rl co" d={lineD(P_COMP)} fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path className="rl ex" d={lineD(P_GO)} fill="none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 8" />
    </>
  );
});

/**
 * Esquema del campus: solo rutas y paradas (estático). Buses, concentración y bicicletas se dibujarán
 * cuando existan sensores/cámaras: reciben `conc` (por parada) y `buses`; hoy llegan vacíos.
 */
export default function MapaCampus({ sel, onSel, conc, umbral }) {
  const ref = useRef(null);
  const [u, setU] = useState(1);
  useLayoutEffect(() => {
    const el = ref.current;
    const f = () => { const w = el.getBoundingClientRect().width; if (w) setU(MAPW / w); };
    f();
    const ro = new ResizeObserver(f);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const k = 0.85;
  return (
    <div className="mapbox" ref={ref}>
      <svg viewBox={`${MAPX} ${MAPY} ${MAPW} ${MAPH}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label="Esquema del campus Gustavo Galindo: rutas y paradas">
        <Fondo />
        {Object.keys(MAP.fac).map((key) => {
          if (key === 'lake') return <text key={key} className="lk" transform={`translate(${MAP.fac.lake.cx} ${MAP.fac.lake.cy - 20}) scale(${u * 0.9})`}>Lago</text>;
          const f = MAP.fac[key], l = FACLAB[key];
          return <text key={key} className="fl" fill={l[1]} stroke={l[1] === '#fff' ? 'rgba(0,0,0,.28)' : 'rgba(255,255,255,.35)'} transform={`translate(${f.cx + (FACDX[key] || 0)} ${f.cy + (FACDY[key] || 0)}) scale(${u * 0.9})`}>{l[0]}</text>;
        })}
        {STOP_IDS.map((id) => {
          const st = STOPS[id], n = conc?.[id];
          const alta = n != null && n >= umbral;
          return (
            <g key={id} className={`stp${alta ? ' alta' : ''}${sel === id ? ' sel' : ''}`} transform={`translate(${st.x} ${st.y}) scale(${u * k})`}
              onClick={() => onSel(id)} role="button" aria-label={`Parada ${st.name}`}>
              <circle r="22" fill="transparent" />
              <circle className="ring" r="12" />
              <circle className="halo" r="10" />
              <circle className="node" r="6.5" />
              <text className="slab" x={st.lab[0]} y={st.lab[1]} textAnchor={st.lab[2]}>{st.name}</text>
              {n != null ? <g className={`bdg${alta ? ' alta' : ''}`}><rect x="8" y="-24" width="22" height="15" rx="7.5" /><text x="19" y="-13.2">{Math.round(n)}</text></g> : null}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
