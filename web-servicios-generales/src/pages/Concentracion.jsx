import { useAuth, ROL_CONCENTRACION } from '../context/AuthContext.jsx';

export default function Concentracion() {
  const { role } = useAuth();
  if (role !== ROL_CONCENTRACION) {
    return (
      <div className="mapa-estado" role="alert">
        <b>Acceso restringido.</b>
        <p>El mapa de concentración es solo para el personal autorizado de Servicios Generales. La protección real se aplica en el backend y en Firebase (Fase 3); esta pantalla no es una medida de seguridad por sí sola.</p>
      </div>
    );
  }
  return <p>Mapa de concentración (pendiente: requiere cámaras autorizadas, Fase 9).</p>;
}
