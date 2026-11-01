import { Routes, Route } from 'react-router-dom';
import Layout from './layouts/Layout.jsx';
import CentroControl from './pages/CentroControl.jsx';
import Despacho from './pages/Despacho.jsx';
import Reglas from './pages/Reglas.jsx';
import Rutas from './pages/Rutas.jsx';
import Bici from './pages/Bici.jsx';
import Camaras from './pages/Camaras.jsx';
import Estadisticas from './pages/Estadisticas.jsx';
import Propuestas from './pages/Propuestas.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<CentroControl />} />
        <Route path="despacho" element={<Despacho />} />
        <Route path="alertas" element={<Reglas />} />
        <Route path="rutas" element={<Rutas />} />
        <Route path="bici" element={<Bici />} />
        <Route path="camaras" element={<Camaras />} />
        <Route path="estadisticas" element={<Estadisticas />} />
        <Route path="propuestas" element={<Propuestas />} />
      </Route>
    </Routes>
  );
}
