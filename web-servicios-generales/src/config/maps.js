// Las claves de cliente son visibles en el navegador: deben restringirse en Google Cloud
// (ver docs/api/google-maps.md). Nunca poner aquí claves reales.
export const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
// Sin Map ID propio se usa el ID de demostración de Google (sin estilos en la nube).
export const MAPS_MAP_ID = import.meta.env.VITE_GOOGLE_MAPS_MAP_ID || 'DEMO_MAP_ID';
export const mapsConfigurado = () => MAPS_API_KEY.trim().length > 0;
