/* Estado central compartido — MoveSpol
 * Todas las interfaces (estudiante, Servicios Generales, conductor) leen y
 * escriben aquí. Es una simulación local en este navegador: no hay backend
 * ni sincronización real entre dispositivos.
 */
window.MS = window.MS || {};
(function (MS) {
  const listeners = new Set();
  let scheduled = false;

  const store = {
    state: null,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    /** Notifica cambios (agrupados por cuadro de animación). */
    emit() {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(() => {
        scheduled = false;
        listeners.forEach(fn => { try { fn(store.state); } catch (e) { console.error(e); } });
      });
    },
    /** Eventos puntuales (alertas, asignaciones) para quien quiera reaccionar. */
    events: new EventTarget(),
    fire(type, detail) { store.events.dispatchEvent(new CustomEvent(type, { detail })); store.emit(); },
  };

  MS.store = store;
})(window.MS);
