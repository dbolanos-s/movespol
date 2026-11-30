/* Telemetría del bus real (ESP32 → Firebase Realtime Database → MoveSpol).
 * Escucha /buses/real.json en tiempo real con la API REST de Firebase (EventSource).
 * La dirección de la base se guarda en el navegador (localStorage) o en MS.config.firebase.
 */
window.MS = window.MS || {};
(function (MS) {
  const CLAVE = 'movespol-firebase';
  const subs = new Set();
  const T = { url: '', dato: null, recibido: 0, estado: 'sin-configurar', es: null, demo: null };

  const limpiar = u => (u || '').trim().replace(/\/+$/, '').replace(/\/buses\/real\.json$/, '').replace(/\.json$/, '');
  const ruta = () => T.url + '/buses/real.json';
  const emitir = () => subs.forEach(f => { try { f(T); } catch (e) { console.error(e); } });

  function recibir(path, data) {
    if (path === '/' || !path) T.dato = data;
    else { T.dato = Object.assign({}, T.dato || {}); T.dato[path.replace(/^\//, '')] = data; }
    T.recibido = Date.now();
    T.estado = T.dato ? 'conectado' : 'sin-datos';
    emitir();
  }

  function conectar(url) {
    if (url != null) { T.url = limpiar(url); try { localStorage.setItem(CLAVE, T.url); } catch (e) { } }
    detenerDemo();
    if (T.es) { T.es.close(); T.es = null; }
    if (!T.url) { T.estado = 'sin-configurar'; emitir(); return; }
    if (!/^https:\/\/.+(firebaseio\.com|firebasedatabase\.app)$/.test(T.url)) { T.estado = 'url-invalida'; emitir(); return; }
    T.estado = 'conectando'; emitir();
    const es = new EventSource(ruta());
    T.es = es;
    const onDato = e => { const m = JSON.parse(e.data); recibir(m.path, m.data); };
    es.addEventListener('put', onDato);
    es.addEventListener('patch', onDato);
    es.addEventListener('cancel', () => { T.estado = 'sin-permiso'; emitir(); });
    es.addEventListener('auth_revoked', () => { T.estado = 'sin-permiso'; emitir(); });
    es.onerror = () => { if (T.es === es && T.estado !== 'conectado') { T.estado = 'error'; emitir(); } };
  }

  /** Edad del último dato en segundos (usa la hora del servidor de Firebase si viene). */
  function edadS() {
    if (!T.dato) return Infinity;
    const t = typeof T.dato.t === 'number' ? T.dato.t : T.recibido;
    return Math.max(0, (Date.now() - t) / 1000);
  }

  /** Datos de prueba sin ESP32: un recorrido sobre la Ruta Completa (o el punto que se pase). */
  function iniciarDemo() {
    if (T.es) { T.es.close(); T.es = null; }
    detenerDemo();
    const R = MS.config.rutas.completa.coords;
    const line = MS.geo.prepLine(R);
    let s = 0, actual = 12, ent = 30, sal = 18;
    const paso = () => {
      s = (s + 25) % line.length;
      const p = MS.geo.pointAt(line, s);
      if (Math.random() < 0.15) { if (Math.random() < 0.6) { actual++; ent++; } else if (actual > 0) { actual--; sal++; } }
      recibir('/', { placa: 'GEA-5093', gps: true, lat: +p.lat.toFixed(6), lng: +p.lon.toFixed(6), vel: 18 + Math.round(Math.random() * 6), rumbo: Math.round(p.heading), sats: 7, actual, entradas: ent, salidas: sal, t: Date.now() });
    };
    paso();
    T.demo = setInterval(paso, 2000);
    T.estado = 'demo';
  }
  function detenerDemo() { if (T.demo) { clearInterval(T.demo); T.demo = null; } }

  try { T.url = limpiar(localStorage.getItem(CLAVE) || (MS.config && MS.config.firebase) || ''); } catch (e) { }

  MS.tele = {
    conectar, edadS, iniciarDemo, detenerDemo,
    on(f) { subs.add(f); return () => subs.delete(f); },
    get url() { return T.url; }, get dato() { return T.dato; }, get estado() { return T.estado; }, get esDemo() { return !!T.demo; },
    textoEstado() {
      return {
        'sin-configurar': 'Falta la dirección de Firebase', 'url-invalida': 'Dirección de Firebase no válida', conectando: 'Conectando…',
        conectado: 'Conectado', 'sin-datos': 'Conectado · aún no hay datos del ESP32', error: 'No se pudo conectar', 'sin-permiso': 'Firebase rechazó la lectura (reglas)', demo: 'Datos de prueba',
      }[T.estado] || T.estado;
    },
  };
})(window.MS);
