import { createContext, useContext, useMemo } from 'react';

/**
 * Marcador de posición (Fase 1): todavía no hay Firebase Authentication.
 * En la Fase 3 el rol vendrá de un custom claim verificado por Firebase y por el backend.
 * Ocultar la pantalla aquí NO protege los datos: la protección real está en el backend y en las reglas de Firebase.
 */
const AuthContext = createContext({ user: null, role: 'sin_sesion' });

export function AuthProvider({ children }) {
  const value = useMemo(() => ({ user: null, role: 'sin_sesion' }), []);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
export const ROL_CONCENTRACION = 'servicios_generales';
