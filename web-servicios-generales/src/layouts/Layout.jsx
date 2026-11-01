import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { useDatosEnVivo } from '../datos/enVivo.js';
import { Icono } from '../components/ui.jsx';

const VISTAS = [
  { to: '/', t: 'Centro de control', ic: 'ctrl', end: true },
  { to: '/despacho', t: 'Despacho de buses', ic: 'desp' },
  { to: '/alertas', t: 'Reglas de alerta', ic: 'alert', badge: true },
  { to: '/rutas', t: 'Rutas y logística', ic: 'rutas' },
  { to: '/bici', t: 'BiciPOL', ic: 'bici' },
  { to: '/camaras', t: 'Fuentes y cámaras', ic: 'cam', title: 'Fuentes de datos y cámaras de parada' },
  { to: '/estadisticas', t: 'Estadísticas', ic: 'stats' },
  { to: '/propuestas', t: 'Propuestas', ic: 'prop', title: 'Propuestas para la app a partir de la reunión' },
];

const horaEc = () => new Date().toLocaleTimeString('es-EC', { timeZone: 'America/Guayaquil', hour: '2-digit', minute: '2-digit' });

export default function Layout() {
  const datos = useDatosEnVivo();
  const { pathname } = useLocation();
  const views = useRef(null);
  const [hora, setHora] = useState(horaEc());
  useEffect(() => { const t = setInterval(() => setHora(horaEc()), 15000); return () => clearInterval(t); }, []);
  useEffect(() => { views.current?.scrollTo(0, 0); }, [pathname]);
  const actual = VISTAS.find((v) => (v.end ? pathname === v.to : pathname.startsWith(v.to))) || VISTAS[0];
  const att = datos.alertas.length;

  return (
    <div className="shell">
      <aside className="side" aria-label="Navegación">
        <img className="logo" alt="MoveSpol" src="/logo.png" />
        {VISTAS.map((v) => (
          <NavLink key={v.to} to={v.to} end={v.end} className={({ isActive }) => `nv${isActive ? ' active on' : ''}`}>
            <Icono k={v.ic} /><span>{v.t}</span>{v.badge && att ? <span className="bd">{att}</span> : null}
          </NavLink>
        ))}
        <div className="sidefoot"><b>Servicios Generales</b>Coordinación de rutas y movilización · ESPOL</div>
      </aside>
      <div className="main">
        <header className="bar">
          <h1>{actual.title || actual.t}</h1>
          <span className={`pill ${datos.conectado ? 'ok' : 'mute'}`}>{datos.conectado ? 'En vivo' : 'Sin conexión con sensores'}</span>
          <span className="clock num" title="Hora de Ecuador">{hora}</span>
          <div className="who"><i>SG</i><div><b>Coordinación</b>Servicios Generales</div></div>
        </header>
        <div id="views" ref={views}><section className="view on"><Outlet /></section></div>
      </div>
    </div>
  );
}
