/**
 * PUNTO DE INTEGRACIÓN de datos en vivo (buses, concentración por parada, bicicletas, alertas).
 * Hoy NO hay sensores, cámaras ni Firebase conectados, así que todo llega vacío y la interfaz muestra
 * "sin datos". Cuando existan, este hook se alimentará de la API del backend (/api/admin/*) y de Firebase.
 *   buses:         [{ id, route, state, pax, cap, position }]
 *   concentracion: { [stopId]: número }   (cámaras de parada)
 *   bicis:         { [stopId]: { bikes, bays } }
 *   alertas:       [{ key, lvl, title, text }]
 */
const VACIO = { conectado: false, buses: [], concentracion: null, bicis: null, alertas: [], actividad: [], decisiones: [] };
export const useDatosEnVivo = () => VACIO;
