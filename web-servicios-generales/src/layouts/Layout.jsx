import { NavLink, Outlet } from 'react-router-dom';

export default function Layout() {
  return (
    <div className="shell">
      <header className="top">
        <h1>MoveSpol — Servicios Generales</h1>
        <nav>
          <NavLink to="/" end>Mapa de buses</NavLink>
          <NavLink to="/concentracion">Concentración (restringido)</NavLink>
        </nav>
        <span className="badge sim">Datos simulados</span>
      </header>
      <main><Outlet /></main>
    </div>
  );
}
