import { Link } from 'react-router-dom';

export const ICONOS = {
  ctrl: <><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></>,
  desp: <><path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z" /><path d="M15 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" /></>,
  alert: <><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" /><path d="M10 21h4" /></>,
  rutas: <><circle cx="6" cy="6" r="2.5" /><circle cx="18" cy="18" r="2.5" /><path d="M8.5 6H14a3 3 0 0 1 0 6h-4a3 3 0 0 0 0 6h5.5" /></>,
  bici: <><circle cx="6" cy="16" r="3.2" /><circle cx="18" cy="16" r="3.2" /><path d="M6 16l4-8h5l3 8M10 8H8M13 12l-3.5 4" /></>,
  stats: <path d="M5 20V11M11 20V4M17 20v-6M3 20h18" />,
  prop: <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z" />,
  cam: <><path d="M3 8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><path d="M15 10l6-3v10l-6-3" /></>,
  people: <><circle cx="9" cy="8" r="3.2" /><path d="M3 20c.6-3.6 3-5.4 6-5.4s5.4 1.8 6 5.4" /><circle cx="17" cy="9" r="2.4" /></>,
};

export const Icono = ({ k }) => <svg viewBox="0 0 24 24" aria-hidden="true">{ICONOS[k]}</svg>;

/** Estado vacío estándar: lo que aún no tiene una fuente real conectada. */
export function SinDatos({ children, fuente }) {
  return (
    <div className="empty">
      {children || 'Sin datos.'}
      {fuente ? <small style={{ display: 'block', marginTop: 4 }}>Fuente pendiente: {fuente}</small> : null}
    </div>
  );
}

export const Pendiente = ({ children = 'Pendiente de conexión' }) => <span className="pill mute">{children}</span>;
export const IrA = ({ to, children }) => <Link className="btn sm ghost" to={to}>{children}</Link>;
