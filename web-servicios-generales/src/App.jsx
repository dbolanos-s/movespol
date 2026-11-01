import { Routes, Route } from 'react-router-dom';
import Layout from './layouts/Layout.jsx';
import Inicio from './pages/Inicio.jsx';
import Concentracion from './pages/Concentracion.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Inicio />} />
        <Route path="concentracion" element={<Concentracion />} />
      </Route>
    </Routes>
  );
}
