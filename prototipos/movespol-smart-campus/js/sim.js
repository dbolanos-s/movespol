/* Motor de simulación — MoveSpol
 * Reloj compartido, movimiento de buses sobre las vías, ascensos/descensos,
 * demanda por parada, cámaras, alertas, recomendaciones y notificaciones.
 * A 1x el tiempo simulado avanza igual que el real: un ETA de 20 min tarda ~20 min.
 */
window.MS = window.MS || {};
(function (MS) {
  const { geo, config, store } = MS;
  let S = null;

  /* ---------- Aleatorio con semilla (reproducible) ---------- */
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  let rnd = rng(7);
  const clone = o => JSON.parse(JSON.stringify(o));

  /* ---------- Escenarios ---------- */
  const ESCENARIOS = {
    A: { nombre: 'A · Ingreso en hora pico', inicio: 7 * 3600 + 5 * 60, rango: '07:00–09:00' },
    B: { nombre: 'B · Salida en hora pico', inicio: 15 * 3600 + 10 * 60, rango: '15:00–17:00' },
    C: { nombre: 'C · Operación regular', inicio: 9 * 3600 + 5 * 60, rango: 'demanda moderada' },
    D: { nombre: 'D · Congestión', inicio: 15 * 3600 + 25 * 60, rango: 'retraso en retorno' },
    E: { nombre: 'E · Comparación de unidades', inicio: 7 * 3600 + 15 * 60, rango: '1 vs 2 puertas' },
  };

  /** Llegadas de estudiantes por minuto a cada parada según escenario y hora. */
  function tasa(stopId, t) {
    const sc = S.escenario;
    const pico = (a, b) => t >= a && t <= b;
    let r = 0.3;
    if (sc === 'A' || sc === 'E') {
      r = { garita: 9, upc: 0.6, tecnologias: 0.4, vinculos: 0.3, fcsh: 0.4, fcnm: 0.3, fiec: 0.4, terminal: 0.5, fadcom: 0.3 }[stopId];
      if (!pico(7 * 3600, 9 * 3600)) r *= 0.4;
    } else if (sc === 'B' || sc === 'D') {
      r = { garita: 0.2, upc: 0.1, tecnologias: 0.6, vinculos: 0.7, fcsh: 2.6, fcnm: 0.6, fiec: 1.8, terminal: 2.4, fadcom: 0.9 }[stopId];
      if (!pico(15 * 3600, 17 * 3600)) r *= 0.5;
    } else {
      r = { garita: 1.4, upc: 0.3, tecnologias: 0.4, vinculos: 0.4, fcsh: 0.7, fcnm: 0.4, fiec: 0.6, terminal: 0.8, fadcom: 0.4 }[stopId];
    }
    return r * S.params.factorDemanda * (S.extraDemanda[stopId] || 1);
  }
  /** Peso de destino de quienes abordan (hacia dónde van). */
  function pesoDestino(stopId) {
    const sc = S.escenario;
    if (sc === 'B' || sc === 'D') return stopId === 'garita' ? 10 : stopId === 'upc' ? 1 : 0.6;
    if (sc === 'A' || sc === 'E') return { fiec: 3, fcsh: 2.6, fcnm: 1.6, terminal: 1.6, vinculos: 1, fadcom: 1, tecnologias: 0.6, upc: 0.1, garita: 0.1 }[stopId] || 0.5;
    return 1;
  }

  /* ---------- Construcción del estado ---------- */
  function buildRoutes() {
    const out = {};
    for (const r of Object.values(config.rutas)) {
      const line = geo.prepLine(r.coords);
      const orden = r.paradas.map((id, i) => {
        const p = config.paradas.find(x => x.id === id);
        let s;
        if (i === 0) s = 0;
        else {
          // proyectar después de la parada anterior (las rutas pasan varias veces por zonas)
          s = geo.project(line, p.ll).s;
        }
        return { id, s };
      });
      // asegurar orden creciente según la secuencia
      for (let i = 1; i < orden.length; i++) {
        if (orden[i].s <= orden[i - 1].s) {
          // buscar la proyección más cercana más adelante en la línea
          const p = config.paradas.find(x => x.id === orden[i].id).ll;
          let best = null;
          for (let s = orden[i - 1].s + 10; s < line.length; s += 5) {
            const q = geo.pointAt(line, s); const d = geo.dist(p, [q.lat, q.lon]);
            if (!best || d < best.d) best = { d, s };
          }
          orden[i].s = best ? best.s : orden[i - 1].s + 20;
        }
      }
      out[r.id] = { ...r, line, orden, L: line.length };
    }
    return out;
  }

  function nuevoBus(u) {
    return {
      id: u.id, nombre: 'Unidad ' + u.id.slice(1), puertas: u.puertas, capacidad: u.capacidad,
      ruta: null, estado: 'disponible', s: 0, ocup: 0, abordo: {}, sigIdx: 1,
      fase: null, faseT: 0, paradaActual: null, gps: true, ultimaAct: 0, rumbo: 0, lat: 0, lon: 0,
      rutaPendiente: null, instruccion: null, esperaDesde: 0, nota: '',
      sensor: { entradas: 0, salidas: 0, log: [], inconsistencias: 0 },
      stats: { permanencia: 0, paradas: 0, ascensos: 0, descensos: 0, ciclos: 0, inicioCiclo: 0, duracionCiclos: 0 },
    };
  }

  function init(escenario = 'A') {
    rnd = rng(11 + escenario.charCodeAt(0));
    const prev = S;
    S = {
      escenario, reloj: ESCENARIOS[escenario].inicio, velocidad: prev ? prev.velocidad : 1, corriendo: true,
      params: prev ? prev.params : clone(config.parametros),
      rutas: buildRoutes(),
      paradas: {}, buses: [], colaGarita: [],
      alertas: [], recs: [], decisiones: [], congestion: false, extraDemanda: {},
      bici: { b1: { disp: 6, total: 10 }, b2: { disp: 3, total: 8 } },
      historial: [], tick: 0, nextId: 1,
      estudiante: prev ? { ...prev.estudiante, espera: null, notifs: [], vistos: {} } : {
        parada: 'fcsh', favoritos: ['fcsh', 'fiec'], espera: null, ubicacion: [-2.14760, -79.96745], permiso: null,
        lejos: false, notifs: [], vistos: {}, alertasActivas: true,
      },
    };
    for (const p of config.paradas) S.paradas[p.id] = { ...p, esperando: 0, acc: 0, app: 0, cam: p.camara ? { online: true, conteo: 0, act: 0 } : null, historico: [] };
    S.buses = config.unidades.map(nuevoBus);
    setupEscenario(escenario);
    S.buses.forEach(posicionar);
    evaluar();
    store.state = S;
    store.emit();
  }

  function enRuta(b, ruta, s, ocupPct) {
    b.ruta = ruta; b.estado = 'recorrido'; b.s = s; b.fase = null;
    const R = S.rutas[ruta];
    b.sigIdx = R.orden.findIndex(o => o.s > s); if (b.sigIdx < 0) b.sigIdx = R.orden.length;
    const n = Math.round(b.capacidad * ocupPct);
    for (let i = 0; i < n; i++) subir(b, R, b.sigIdx - 1, true);
    b.stats.inicioCiclo = S.reloj - s / vel();
  }
  function aGarita(b, ruta, estado) { b.ruta = ruta; b.estado = estado; b.s = 0; b.esperaDesde = S.reloj; S.colaGarita.push(b.id); b.sigIdx = 1; }
  function aparcar(b, estado, donde = 'garita') { b.ruta = null; b.estado = estado; b.donde = donde; }

  function setupEscenario(sc) {
    const B = id => S.buses.find(b => b.id === id);
    const P = S.paradas;
    const Lc = S.rutas.completa.L, Le = S.rutas.expres.L;
    if (sc === 'A' || sc === 'E') {
      enRuta(B('U01'), 'completa', Lc * 0.18, 0.85); enRuta(B('U02'), 'completa', Lc * 0.45, 0.5);
      enRuta(B('U03'), 'completa', Lc * 0.7, 0.2); enRuta(B('U05'), 'expres', Le * 0.3, 0.9);
      aGarita(B('U06'), 'expres', 'abordaje'); aGarita(B('U04'), 'completa', 'espera');
      aparcar(B('U07'), 'disponible'); aparcar(B('U08'), 'disponible'); aparcar(B('U10'), 'disponible', 'upc'); aparcar(B('U09'), 'fuera');
      P.garita.esperando = 34; P.fiec.esperando = 2; P.terminal.esperando = 3;
    } else if (sc === 'B' || sc === 'D') {
      enRuta(B('U01'), 'completa', Lc * 0.1, 0.45); enRuta(B('U02'), 'completa', Lc * 0.35, 0.6);
      enRuta(B('U03'), 'completa', Lc * 0.62, 0.75); enRuta(B('U04'), 'completa', Lc * 0.85, 0.3);
      aparcar(B('U05'), 'disponible'); aparcar(B('U06'), 'disponible'); aparcar(B('U07'), 'disponible', 'upc');
      aparcar(B('U08'), 'disponible'); aparcar(B('U10'), 'disponible', 'upc'); aparcar(B('U09'), 'fuera');
      Object.assign(P.fcsh, { esperando: 24 }); P.terminal.esperando = 19; P.fiec.esperando = 13; P.fcnm.esperando = 5; P.fadcom.esperando = 4; P.vinculos.esperando = 3;
      if (sc === 'D') { S.congestion = true; P.terminal.cam.online = false; B('U03').gps = false; }
    } else {
      enRuta(B('U01'), 'completa', Lc * 0.15, 0.3); enRuta(B('U02'), 'completa', Lc * 0.5, 0.35); enRuta(B('U03'), 'completa', Lc * 0.8, 0.2);
      aparcar(B('U04'), 'disponible', 'upc'); aparcar(B('U05'), 'disponible', 'upc'); aparcar(B('U06'), 'disponible');
      aparcar(B('U07'), 'disponible'); aparcar(B('U08'), 'disponible'); aparcar(B('U10'), 'disponible'); aparcar(B('U09'), 'fuera');
      P.garita.esperando = 6; P.fcsh.esperando = 5; P.terminal.esperando = 4;
    }
    for (const p of Object.values(P)) p.app = Math.round(p.esperando * 0.35);
  }

  /* ---------- Física y operación ---------- */
  const vel = () => S.params.velocidadKmh / 3.6;
  const velBus = b => vel() * (S.congestion && b.s > S.rutas[b.ruta].L * 0.45 ? 0.45 : 1) * (S.congestion ? 0.85 : 1);
  const tAsc = b => S.params.ascensoPorPersonaS[b.puertas] || 2;
  const tDesc = b => S.params.descensoPorPersonaS[b.puertas] || 1.5;
  const tRevision = () => S.params.pctAbierto * S.params.revisionAbiertoS + (1 - S.params.pctAbierto) * S.params.revisionAbrirS;

  function posicionar(b) {
    if (!b.ruta || b.estado === 'disponible' || b.estado === 'fuera') {
      const donde = b.donde === 'upc' ? S.paradas.upc.ll : S.paradas.garita.ll;
      const idx = S.buses.filter(x => !x.ruta && x.donde === b.donde).indexOf(b);
      b.lat = donde[0] + 0.00012 * (idx + 1); b.lon = donde[1] + 0.00018 * (idx + 1); b.rumbo = 300;
      return;
    }
    if (b.estado === 'abordaje' || b.estado === 'espera') {
      const k = S.colaGarita.indexOf(b.id);
      const p = geo.pointAt(S.rutas[b.ruta].line, Math.max(0, 4 - k * 14));
      const g = S.paradas.garita.ll;
      b.lat = g[0] - 0.00009 * k; b.lon = g[1] + 0.00022 * k; b.rumbo = p.heading;
      return;
    }
    const p = geo.pointAt(S.rutas[b.ruta].line, b.s);
    b.lat = p.lat; b.lon = p.lon; b.rumbo = p.heading;
  }

  function pick(weights) {
    const tot = weights.reduce((a, w) => a + w[1], 0); let r = rnd() * tot;
    for (const [k, w] of weights) { r -= w; if (r <= 0) return k; }
    return weights[weights.length - 1][0];
  }
  /** Un pasajero sube en la parada idx de la ruta; destino entre las paradas siguientes. */
  function subir(b, R, idx, silencioso) {
    const resto = R.orden.slice(Math.max(1, idx + 1)).map(o => o.id);
    resto.push('garita');
    const dest = pick(resto.map(id => [id, pesoDestino(id)]));
    b.abordo[dest] = (b.abordo[dest] || 0) + 1; b.ocup++;
    if (!silencioso) { b.sensor.entradas++; b.stats.ascensos++; logSensor(b, 'A→B', 'entrada'); }
  }
  function bajar(b, dest) {
    if (!b.abordo[dest] || b.ocup <= 0) { b.sensor.inconsistencias++; return; }
    b.abordo[dest]--; b.ocup--; b.sensor.salidas++; b.stats.descensos++;
    logSensor(b, 'B→A', 'salida');
  }
  function logSensor(b, seq, tipo) {
    const mod = b.puertas === 2 ? (rnd() < 0.5 ? 'M1' : 'M2') : 'M1';
    b.sensor.log.unshift(`${MS.ui.fmtClockS(S.reloj)}  ${mod}  ${seq}  ${tipo}  ocup=${b.ocup}`);
    if (b.sensor.log.length > 40) b.sensor.log.pop();
  }

  function stepBus(b, dt) {
    if (b.estado === 'fuera' || b.estado === 'disponible') return;
    const R = S.rutas[b.ruta];
    if (b.estado === 'espera') return; // en cola en Garita
    if (b.estado === 'abordaje') {
      const g = S.paradas.garita;
      b.faseT += dt;
      const tpp = Math.max(tAsc(b), tRevision());
      while (b.faseT >= tpp && g.esperando > 0 && b.ocup < b.capacidad) {
        b.faseT -= tpp; g.esperando--; if (g.app > g.esperando) g.app = g.esperando; subir(b, R, 0);
        if (S.estudiante.espera && S.estudiante.espera.parada === 'garita' && g.esperando < 1) finEspera('abordaje');
      }
      if (g.esperando <= 0) b.faseT = Math.min(b.faseT, tpp);
      const esperado = S.reloj - b.esperaDesde;
      const lleno = b.ocup >= b.capacidad;
      const excepcion = esperado >= S.params.salidaMaxEsperaMin * 60 && b.ocup > 0;
      if (lleno || excepcion) partir(b, lleno ? 'lleno' : 'tiempo máximo (excepción autorizada)');
      return;
    }
    // en recorrido
    if (b.fase) { procesarParada(b, R, dt); return; }
    const v = velBus(b);
    let ns = b.s + v * dt;
    const sig = R.orden[b.sigIdx];
    if (sig && ns >= sig.s) {
      b.s = sig.s; posicionar(b);
      const P = S.paradas[sig.id];
      const bajan = b.abordo[sig.id] || 0;
      const sirve = b.rutaPendiente == null; // si retorna para reasignación no recoge
      if (bajan > 0 || (P.esperando > 0 && b.ocup < b.capacidad && sirve)) {
        b.fase = 'puertas'; b.faseT = 0; b.paradaActual = sig.id; b.t0 = S.reloj;
      } else b.sigIdx++;
      return;
    }
    if (ns >= R.L) { llegarGarita(b); return; }
    b.s = ns; posicionar(b);
  }

  function procesarParada(b, R, dt) {
    const P = S.paradas[b.paradaActual];
    b.faseT += dt;
    const half = S.params.tiempoPuertasS / 2;
    if (b.fase === 'puertas') { if (b.faseT >= half) { b.fase = 'descenso'; b.faseT = 0; } return; }
    if (b.fase === 'descenso') {
      while (b.faseT >= tDesc(b) && (b.abordo[P.id] || 0) > 0) { b.faseT -= tDesc(b); bajar(b, P.id); }
      if (!(b.abordo[P.id] > 0)) { b.fase = 'ascenso'; b.faseT = 0; }
      return;
    }
    if (b.fase === 'ascenso') {
      const idx = R.orden.findIndex(o => o.id === P.id);
      const puede = b.rutaPendiente == null;
      while (puede && b.faseT >= tAsc(b) && P.esperando > 0 && b.ocup < b.capacidad) {
        b.faseT -= tAsc(b); P.esperando--; if (P.app > P.esperando) P.app = P.esperando; subir(b, R, idx);
        if (S.estudiante.espera && S.estudiante.espera.parada === P.id && S.estudiante.espera.yoContado && !S.estudiante.espera.subio && rnd() < 1 / Math.max(1, P.esperando + 1)) {
          S.estudiante.espera.subio = true; finEspera('abordaje', b);
        }
      }
      if (!puede || P.esperando <= 0 || b.ocup >= b.capacidad) { b.fase = 'cierre'; b.faseT = 0; }
      return;
    }
    if (b.fase === 'cierre' && b.faseT >= half) {
      b.stats.permanencia += S.reloj - b.t0; b.stats.paradas++;
      b.fase = null; b.paradaActual = null; b.sigIdx++;
      if (S.estudiante.espera && S.estudiante.espera.parada === P.id && !S.estudiante.espera.subio && b.ocup >= b.capacidad)
        notificar('lleno-' + b.id + P.id, 'El bus llegó lleno', `${S.rutas[b.ruta].nombre} no tenía espacios en ${P.nombre}. Revisa el siguiente bus.`, 'alert');
    }
  }

  function partir(b, motivo) {
    S.colaGarita = S.colaGarita.filter(id => id !== b.id);
    b.estado = 'recorrido'; b.s = 0.5; b.sigIdx = 1; b.fase = null; b.nota = 'Salida: ' + motivo;
    b.stats.inicioCiclo = S.reloj;
    const sig = S.colaGarita[0];
    if (sig) { const nb = S.buses.find(x => x.id === sig); nb.estado = 'abordaje'; nb.esperaDesde = S.reloj; nb.faseT = 0; }
  }

  function llegarGarita(b) {
    // todos los que quedan descienden en Garita
    for (const d of Object.keys(b.abordo)) while (b.abordo[d] > 0) bajar(b, d);
    b.stats.ciclos++; b.stats.duracionCiclos += S.reloj - b.stats.inicioCiclo;
    if (b.rutaPendiente) { b.ruta = b.rutaPendiente; b.rutaPendiente = null; b.nota = 'Reasignada en Garita'; notificarRutaReforzada(b); }
    if (b.ruta === 'expres' && (S.reloj > S.params.expresFin || S.reloj < S.params.expresInicio) && !b.expresAutorizada) {
      aparcar(b, 'disponible', 'upc'); b.nota = 'Transición a UPC (fin de horario Exprés)'; posicionar(b); return;
    }
    b.s = 0; b.sigIdx = 1;
    const enCola = S.colaGarita.length;
    aGarita(b, b.ruta, enCola ? 'espera' : 'abordaje'); b.faseT = 0;
    posicionar(b);
  }

  /* ---------- Tiempos estimados ---------- */
  function etaGaritaSalida(b) {
    const k = S.colaGarita.indexOf(b.id);
    if (k < 0) return 0;
    const g = S.paradas.garita;
    let t = 0, disp = g.esperando;
    for (let i = 0; i <= k; i++) {
      const x = S.buses.find(y => y.id === S.colaGarita[i]);
      const falta = x.capacidad - x.ocup;
      const tpp = Math.max(tAsc(x), tRevision());
      const maxRest = i === 0 ? Math.max(0, S.params.salidaMaxEsperaMin * 60 - (S.reloj - x.esperaDesde)) : S.params.salidaMaxEsperaMin * 60;
      const conGente = Math.min(falta, disp) * tpp;
      const tt = disp >= falta ? conGente : maxRest;
      t += Math.min(tt, maxRest || tt); disp = Math.max(0, disp - falta);
    }
    return t;
  }
  /** ETA (s) del bus a la parada, o null si no la atiende en su sentido actual. */
  function eta(b, stopId) {
    if (!b.ruta || b.estado === 'fuera' || b.estado === 'disponible') return null;
    if (b.rutaPendiente) return null;
    const R = S.rutas[b.ruta];
    const idx = R.orden.findIndex(o => o.id === stopId);
    if (idx < 0) return null;
    const st = R.orden[idx];
    const v = velBus(b) || 1;
    if (b.estado === 'abordaje' || b.estado === 'espera') {
      if (stopId === 'garita') return b.estado === 'abordaje' ? 0 : etaGaritaSalida(b);
      return etaGaritaSalida(b) + st.s / v + (idx - 1) * S.params.esperaParadaEstimadaS;
    }
    if (b.paradaActual === stopId) return 0;
    if (stopId === 'garita') return (R.L - b.s) / v + (R.orden.length - b.sigIdx) * S.params.esperaParadaEstimadaS;
    if (st.s < b.s || idx < b.sigIdx) return null; // ya pasó: no se muestra
    const intermedias = Math.max(0, idx - b.sigIdx);
    const resto = b.fase ? S.params.tiempoPuertasS : 0;
    return (st.s - b.s) / v + intermedias * S.params.esperaParadaEstimadaS + resto;
  }
  function proximos(stopId, n = 4) {
    return S.buses.map(b => ({ b, eta: eta(b, stopId) })).filter(x => x.eta != null).sort((a, b) => a.eta - b.eta).slice(0, n);
  }
  /** Espacios estimados al llegar (descontando quienes bajan allí). */
  function espaciosAlLlegar(b, stopId) { return Math.max(0, b.capacidad - b.ocup + (b.abordo[stopId] || 0)); }

  function capacidadEn(stopId, horizonteS) {
    return proximos(stopId, 10).filter(x => x.eta <= horizonteS).reduce((a, x) => a + espaciosAlLlegar(x.b, stopId), 0);
  }
  /** Demand Forecast: proyección de personas esperando en h minutos (reglas configurables). */
  function pronostico(stopId, min) {
    const P = S.paradas[stopId];
    if (!min) return { valor: P.esperando, confianza: 'Observado', estimado: false };
    const llegadas = tasa(stopId, S.reloj + min * 30) * min;
    const atendidos = capacidadEn(stopId, min * 60);
    const v = Math.max(0, Math.round(P.esperando + llegadas - atendidos));
    const conf = min <= 5 ? 'Alta' : min <= 15 ? 'Media' : 'Baja';
    return { valor: v, confianza: conf, estimado: true, llegadas: Math.round(llegadas), atendidos };
  }
  /** Personas esperando estimadas, sin sumar cámara y registros (se toma el mayor, con fuente). */
  function estimacionParada(stopId) {
    const P = S.paradas[stopId];
    if (P.cam && P.cam.online) {
      const v = Math.max(P.cam.conteo, P.app);
      return { valor: v, fuente: P.cam.conteo >= P.app ? 'Cámara (detección YOLO simulada)' : 'Registros de la app' };
    }
    return { valor: P.esperando, fuente: P.cam ? 'Modelo + registros (cámara sin conexión)' : 'Modelo + registros de la app' };
  }

  /* ---------- Alertas ---------- */
  function upsertAlerta(key, activa, data) {
    const ex = S.alertas.find(a => a.key === key);
    if (activa) {
      if (!ex) { S.alertas.unshift({ key, t: S.reloj, atendida: false, ...data }); store.fire('alerta', key); }
      else if (!ex.atendida) Object.assign(ex, data);
    } else if (ex && !ex.cerrada) { ex.cerrada = true; ex.tCierre = S.reloj; }
    if (activa && ex && ex.cerrada) { ex.cerrada = false; ex.atendida = false; ex.t = S.reloj; Object.assign(ex, data); }
  }

  function evaluar() {
    const th = S.params.umbrales;
    for (const P of Object.values(S.paradas)) {
      if (P.cam) {
        if (P.cam.online) { P.cam.conteo = Math.max(0, Math.round(P.esperando * (0.9 + rnd() * 0.12))); P.cam.act = S.reloj; }
        upsertAlerta('cam:' + P.id, !P.cam.online, { tipo: 'Cámara sin conexión', nivel: 'adv', titulo: `Cámara sin conexión · ${P.nombre}`, detalle: 'Se usa el modelo y los registros de la app para estimar la demanda.', stopId: P.id });
      }
      const est = estimacionParada(P.id).valor;
      upsertAlerta('dem:' + P.id, est >= th.alta, { tipo: 'Alta demanda', nivel: est >= th.aglomeracion ? 'crit' : 'adv', titulo: `Alta demanda en ${P.nombre}`, detalle: `${est} personas esperando`, stopId: P.id });
      if (P.id !== 'garita') {
        const f = pronostico(P.id, 15);
        const ins = f.valor >= th.alta && est >= th.moderada;
        upsertAlerta('cap:' + P.id, ins, { tipo: 'Capacidad insuficiente', nivel: 'crit', titulo: `Capacidad insuficiente · ${P.nombre}`, detalle: `En 15 min podrían quedar ~${f.valor} personas sin espacio (estimado, confianza ${f.confianza.toLowerCase()})`, stopId: P.id, preventiva: true });
      }
    }
    for (const b of S.buses) {
      upsertAlerta('full:' + b.id, b.estado === 'recorrido' && b.ocup >= b.capacidad, { tipo: 'Bus lleno', nivel: 'info', titulo: `${b.nombre} lleno`, detalle: `${S.rutas[b.ruta || 'completa'].nombre}`, busId: b.id });
      upsertAlerta('gps:' + b.id, !b.gps && b.estado !== 'fuera', { tipo: 'GPS desconectado', nivel: 'adv', titulo: `GPS desconectado · ${b.nombre}`, detalle: 'Última posición conocida en el mapa', busId: b.id });
    }
    upsertAlerta('delay', S.congestion, { tipo: 'Retraso significativo', nivel: 'adv', titulo: 'Retraso en el retorno de buses', detalle: 'Velocidad reducida en el tramo de retorno a Garita. ETA recalculados.' });
    const cob = S.buses.filter(b => b.ruta === 'completa' && b.estado !== 'fuera' && !b.rutaPendiente).length;
    upsertAlerta('cov', cob < S.params.coberturaMinCompleta, { tipo: 'Cobertura insuficiente', nivel: 'crit', titulo: 'Cobertura mínima de Ruta Completa', detalle: `${cob} unidades activas (mínimo ${S.params.coberturaMinCompleta})` });
    generarRecs();
    notifEstudiante();
  }

  /* ---------- Recomendaciones (asistente) ---------- */
  function candidatos() {
    return S.buses.filter(b => b.estado === 'disponible' && !b.instruccion).sort((a, b) => (b.puertas - a.puertas) || (b.capacidad - a.capacidad));
  }
  function rutaPara(stopId) {
    return S.rutas.expres.paradas.includes(stopId) && stopId !== 'garita' ? 'expres' : 'completa';
  }
  function generarRecs() {
    // las recomendaciones nuevas caducan cuando la condición que las originó desaparece
    S.recs = S.recs.filter(r => { if (r.estado !== 'nueva') return true; const a = S.alertas.find(x => x.key === r.key); return a && !a.cerrada; });
    for (const a of S.alertas) {
      if (a.cerrada || a.atendida) continue;
      if (!(a.key.startsWith('cap:') || a.key === 'cov')) continue;
      if (S.recs.some(r => r.key === a.key && r.estado !== 'descartada' && r.estado !== 'aplicada')) continue;
      if (S.recs.some(r => r.key === a.key && S.reloj - r.t < 600)) continue;
      const propuestos = new Set(S.recs.filter(r => r.estado === 'nueva').map(r => r.busId));
      const c = candidatos().find(b => !propuestos.has(b.id));
      if (a.key === 'cov') {
        if (!c) continue;
        S.recs.unshift({ id: 'R' + S.nextId++, key: a.key, t: S.reloj, estado: 'nueva', tipo: 'asignar', ruta: 'completa', stopId: 'garita', busId: c.id,
          titulo: 'Restablecer cobertura de Ruta Completa', texto: `Asignar ${c.nombre} (${c.puertas} puerta${c.puertas > 1 ? 's' : ''}) a Ruta Completa.`,
          just: [`Unidades activas en Ruta Completa por debajo del mínimo configurado (${S.params.coberturaMinCompleta}).`, `${c.nombre} está disponible en ${c.donde === 'upc' ? 'UPC' : 'Garita'}.`] });
        continue;
      }
      const stopId = a.stopId; const P = S.paradas[stopId];
      const ruta = rutaPara(stopId);
      const f = pronostico(stopId, 15);
      if (c) {
        const exp = ruta === 'expres' && (S.reloj < S.params.expresInicio || S.reloj > S.params.expresFin);
        S.recs.unshift({ id: 'R' + S.nextId++, key: a.key, t: S.reloj, estado: 'nueva', tipo: 'asignar', ruta, stopId, busId: c.id, fueraHorario: exp,
          titulo: `Alta demanda en ${P.nombre}`, texto: `Los próximos buses podrían no tener capacidad suficiente. Sugerencia: asignar ${c.nombre} a ${S.rutas[ruta].nombre}${exp ? ' (activación fuera del horario Exprés)' : ''}.`,
          just: [`${estimacionParada(stopId).valor} personas esperando (${estimacionParada(stopId).fuente.toLowerCase()}).`,
            `Espacios estimados en buses que llegan en 15 min: ${capacidadEn(stopId, 900)}.`,
            `Proyección a 15 min: ~${f.valor} personas sin espacio (confianza ${f.confianza.toLowerCase()}, reglas de simulación).`,
            `${c.nombre} disponible: ${c.puertas} puerta${c.puertas > 1 ? 's' : ''}, capacidad configurada ${c.capacidad}. Se priorizan unidades de dos puertas en hora pico.`] });
      } else {
        const donante = S.buses.filter(b => b.ruta === 'completa' && b.estado === 'recorrido' && !b.rutaPendiente).sort((x, y) => x.ocup - y.ocup)[0];
        const cob = S.buses.filter(b => b.ruta === 'completa' && b.estado !== 'fuera').length;
        if (!donante || ruta === 'completa' || cob - 1 < S.params.coberturaMinCompleta) continue;
        S.recs.unshift({ id: 'R' + S.nextId++, key: a.key, t: S.reloj, estado: 'nueva', tipo: 'reasignar', ruta, stopId, busId: donante.id,
          titulo: `Alta demanda en ${P.nombre}`, texto: `No hay unidades disponibles. Reasignar ${donante.nombre} a ${S.rutas[ruta].nombre} al llegar a Garita.`,
          just: [`Sin unidades disponibles.`, `${donante.nombre} es la unidad de Ruta Completa con menor ocupación.`, `La cobertura mínima de Ruta Completa se mantiene.`] });
      }
    }
    if (S.recs.length > 12) S.recs.length = 12;
  }

  /** What-if: compara situación actual vs. propuesta (sin modificar la operación). */
  function whatIf(rec) {
    const stopId = rec.stopId === 'garita' ? 'fcsh' : rec.stopId;
    const P = S.paradas[stopId];
    const W = estimacionParada(stopId).valor;
    const lista = proximos(stopId, 10).filter(x => x.eta <= 900).map(x => ({ eta: x.eta, cap: espaciosAlLlegar(x.b, stopId) }));
    const tiempoLimpiar = arr => { let acc = 0; for (const x of arr.sort((a, b) => a.eta - b.eta)) { acc += x.cap; if (acc >= W) return x.eta; } return null; };
    const capA = lista.reduce((a, x) => a + x.cap, 0);
    const b = S.buses.find(x => x.id === rec.busId);
    const R = S.rutas[rec.ruta];
    const st = R.orden.find(o => o.id === stopId);
    let etaNuevo = null;
    if (st) etaNuevo = (rec.tipo === 'reasignar' ? eta(b, 'garita') || 0 : 0) + st.s / vel() + (R.orden.indexOf(st) - 1) * S.params.esperaParadaEstimadaS;
    const llega = etaNuevo != null && etaNuevo <= 900;
    const capNueva = rec.tipo === 'reasignar' ? b.capacidad : b.capacidad - b.ocup;
    const listaB = llega ? lista.concat([{ eta: etaNuevo, cap: capNueva }]) : lista;
    const capB = capA + (llega ? capNueva : 0);
    const tA = tiempoLimpiar([...lista]), tB = tiempoLimpiar([...listaB]);
    let otras = 'Sin afectación: la unidad estaba disponible.';
    if (rec.tipo === 'reasignar') {
      const n = S.buses.filter(x => x.ruta === 'completa' && x.estado !== 'fuera').length;
      const ciclo = cicloS('completa');
      otras = `Ruta Completa pasa de ${n} a ${n - 1} unidades: frecuencia efectiva de ~${Math.round(ciclo / n / 60)} a ~${Math.round(ciclo / (n - 1) / 60)} min.`;
    }
    return {
      parada: P.nombre, esperando: W,
      actual: { espacios: capA, pendientes: Math.max(0, W - capA), espera: tA },
      propuesta: { espacios: capB, pendientes: Math.max(0, W - capB), espera: tB, etaNuevo, llega },
      otras,
    };
  }
  function cicloS(ruta) {
    const R = S.rutas[ruta];
    return R.L / vel() + (R.orden.length - 1) * S.params.esperaParadaEstimadaS + 240;
  }

  function aplicarRec(id) {
    const r = S.recs.find(x => x.id === id); if (!r) return;
    const b = S.buses.find(x => x.id === r.busId);
    r.estado = 'aplicada';
    const al = S.alertas.find(a => a.key === r.key); if (al) al.atendida = true;
    // otras recomendaciones que proponían la misma unidad se retiran (se regeneran con otra unidad si siguen vigentes)
    S.recs = S.recs.filter(x => !(x !== r && x.estado === 'nueva' && x.busId === r.busId));
    if (r.tipo === 'asignar') {
      b.instruccion = { tipo: 'asignacion', ruta: r.ruta, texto: `Nueva asignación: ${S.rutas[r.ruta].nombre}`, detalle: `Dirigirse a ${S.paradas[r.stopId].nombre} por el recorrido autorizado.`, t: S.reloj, confirmada: false };
      if (r.fueraHorario) b.expresAutorizada = true;
    } else {
      b.rutaPendiente = r.ruta; b.estado = 'recorrido';
      b.instruccion = { tipo: 'reasignacion', ruta: r.ruta, texto: `Reasignación: ${S.rutas[r.ruta].nombre}`, detalle: 'Aplicar al llegar a Garita (punto de transición autorizado). No recoger pasajeros en el retorno.', t: S.reloj, confirmada: false };
      b.expresAutorizada = true;
    }
    S.decisiones.unshift({ t: S.reloj, texto: `${r.tipo === 'asignar' ? 'Asignación' : 'Reasignación'} aprobada: ${b.nombre} → ${S.rutas[r.ruta].nombre}`, por: 'Servicios Generales' });
    store.fire('decision', r);
  }
  function descartarRec(id) { const r = S.recs.find(x => x.id === id); if (r) { r.estado = 'descartada'; r.t = S.reloj; } store.emit(); }

  /** El conductor confirma la instrucción (con la unidad detenida). */
  function confirmarInstruccion(busId) {
    const b = S.buses.find(x => x.id === busId); if (!b || !b.instruccion) return;
    b.instruccion.confirmada = true; b.instruccion.tConf = S.reloj;
    if (b.instruccion.tipo === 'asignacion') {
      b.ruta = b.instruccion.ruta; b.estado = 'recorrido'; b.s = 0.5; b.sigIdx = 1; b.fase = null; b.donde = null;
      b.stats.inicioCiclo = S.reloj; b.nota = 'Salida por asignación de Servicios Generales';
      if (b.ruta === 'expres') b.expresAutorizada = true;
      notificarRutaReforzada(b);
    }
    S.decisiones.unshift({ t: S.reloj, texto: `${b.nombre} confirmó: ${b.instruccion.texto}`, por: 'Conductor' });
    setTimeout(() => { if (b.instruccion && b.instruccion.confirmada) { b.instruccion = null; store.emit(); } }, 4000);
    store.fire('confirmacion', b.id);
  }

  /** Reasignación manual desde Flota y rutas. */
  function reasignar(busId, ruta) {
    const b = S.buses.find(x => x.id === busId); if (!b) return;
    if (b.estado === 'disponible') {
      b.instruccion = { tipo: 'asignacion', ruta, texto: `Nueva asignación: ${S.rutas[ruta].nombre}`, detalle: 'Iniciar recorrido desde Garita.', t: S.reloj, confirmada: false };
      if (ruta === 'expres') b.expresAutorizada = true;
    } else if (b.ruta !== ruta) {
      b.rutaPendiente = ruta;
      b.instruccion = { tipo: 'reasignacion', ruta, texto: `Reasignación: ${S.rutas[ruta].nombre}`, detalle: 'Se aplica al llegar a Garita.', t: S.reloj, confirmada: false };
      if (ruta === 'expres') b.expresAutorizada = true;
    }
    S.decisiones.unshift({ t: S.reloj, texto: `Reasignación manual: ${b.nombre} → ${S.rutas[ruta].nombre}`, por: 'Servicios Generales' });
    store.emit();
  }
  function setFuera(busId, fuera) { const b = S.buses.find(x => x.id === busId); if (!b) return; if (fuera) { S.colaGarita = S.colaGarita.filter(i => i !== b.id); aparcar(b, 'fuera'); } else aparcar(b, 'disponible'); posicionar(b); store.emit(); }

  /* ---------- Estudiante ---------- */
  function notificar(key, titulo, detalle, icono = 'bell') {
    const E = S.estudiante;
    if (E.vistos[key]) return;
    E.vistos[key] = S.reloj;
    const n = { id: S.nextId++, titulo, detalle, icono, t: S.reloj, leida: false };
    E.notifs.unshift(n); if (E.notifs.length > 30) E.notifs.pop();
    store.fire('notif', n);
  }
  function notificarRutaReforzada(b) {
    const E = S.estudiante;
    if (S.rutas[b.ruta].paradas.includes(E.parada)) notificar('add-' + b.id + Math.floor(S.reloj / 600), 'Bus adicional asignado', `${b.nombre} se incorporó a ${S.rutas[b.ruta].nombre} hacia ${S.paradas[E.parada].nombre}.`, 'bus');
  }
  function notifEstudiante() {
    const E = S.estudiante; if (!E.alertasActivas) return;
    const paradas = new Set([E.parada, ...E.favoritos]);
    const prox = proximos(E.parada, 2);
    if (prox[0]) {
      const x = prox[0];
      if (x.eta <= 200 && x.eta > 60) notificar(`eta3-${x.b.id}-${E.parada}-${x.b.stats.ciclos}`, `Tu bus está a ${Math.max(1, Math.round(x.eta / 60))} min`, `${S.rutas[x.b.ruta].nombre} hacia ${S.paradas[E.parada].nombre}`, 'clock');
      if (x.b.ruta === 'expres' && x.eta <= 60) notificar(`lleg-${x.b.id}-${E.parada}-${x.b.stats.ciclos}`, 'Ruta Exprés llegando', `A ${S.paradas[E.parada].nombre}`, 'bus');
    }
    for (const id of paradas) {
      const est = estimacionParada(id).valor;
      if (est >= S.params.umbrales.alta) notificar(`dem-${id}-${Math.floor(S.reloj / 1800)}`, `Alta demanda en ${S.paradas[id].nombre}`, `${est} personas esperando`, 'users');
    }
    if (S.congestion) notificar(`delay-${Math.floor(S.reloj / 1800)}`, 'Demora en el recorrido', 'Los tiempos de llegada se actualizaron', 'clock');
    if (E.espera && S.reloj - E.espera.inicio > S.params.esperaMaxMin * 60) finEspera('tiempo');
  }

  function iniciarEspera() {
    const E = S.estudiante;
    if (E.espera) return { ok: false, motivo: 'duplicado' };
    if (!E.permiso) return { ok: false, motivo: 'sin-ubicacion' };
    const P = S.paradas[E.parada];
    const d = geo.dist(E.ubicacion, P.ll);
    if (d > S.params.radioValidacionM) return { ok: false, motivo: 'lejos', d };
    E.espera = { parada: E.parada, inicio: S.reloj, yoContado: true };
    P.esperando++; P.app++;
    S.decisiones.unshift({ t: S.reloj, texto: `Nueva sesión de espera registrada en ${P.nombre} (app)`, por: 'Estudiante' });
    store.fire('espera', E.espera);
    return { ok: true };
  }
  function finEspera(motivo, bus) {
    const E = S.estudiante; if (!E.espera) return;
    const P = S.paradas[E.espera.parada];
    if (motivo !== 'abordaje') { P.esperando = Math.max(0, P.esperando - 1); }
    P.app = Math.max(0, P.app - 1);
    E.espera = null;
    if (motivo === 'abordaje' && bus) notificar('sub-' + S.reloj, 'Abordaste el bus', `${bus.nombre} · ${S.rutas[bus.ruta].nombre}. Sesión de espera finalizada.`, 'check');
    if (motivo === 'tiempo') notificar('fin-' + S.reloj, 'Sesión de espera finalizada', `Pasaron ${S.params.esperaMaxMin} min sin confirmar.`, 'clock');
    store.emit();
  }

  /* ---------- Bucle principal ---------- */
  let last = performance.now();
  let acum = 0;
  function frame() {
    const now = performance.now();
    const dtReal = Math.min(5, (now - last) / 1000); last = now;
    if (S && S.corriendo) {
      let dt = dtReal * S.velocidad;
      while (dt > 0) {
        const h = Math.min(dt, 0.5); dt -= h;
        S.reloj += h;
        for (const P of Object.values(S.paradas)) {
          P.acc += tasa(P.id, S.reloj) * h / 60 * (0.6 + 0.8 * rnd());
          while (P.acc >= 1) { P.acc--; P.esperando++; if (rnd() < 0.35) P.app++; }
        }
        for (const b of S.buses) { stepBus(b, h); if (b.gps) b.ultimaAct = S.reloj; }
        acum += h;
        if (acum >= 1) {
          acum = 0; evaluar(); S.tick++;
          if (S.tick % 60 === 0) muestreo();
          for (const k of Object.keys(S.bici)) if (rnd() < 0.02) S.bici[k].disp = Math.max(0, Math.min(S.bici[k].total, S.bici[k].disp + (rnd() < 0.5 ? -1 : 1)));
        }
      }
      store.emit();
    }
  }
  function muestreo() {
    const activos = S.buses.filter(b => b.ruta && b.estado === 'recorrido');
    S.historial.push({ t: S.reloj, esperando: Object.fromEntries(Object.values(S.paradas).map(p => [p.id, p.esperando])), ocup: activos.length ? activos.reduce((a, b) => a + b.ocup / b.capacidad, 0) / activos.length : 0 });
    if (S.historial.length > 600) S.historial.shift();
  }

  /* ---------- KPI ---------- */
  function kpis() {
    const activos = S.buses.filter(b => b.ruta && b.estado !== 'fuera' && b.estado !== 'disponible');
    const esperando = Object.values(S.paradas).reduce((a, p) => a + estimacionParada(p.id).valor, 0);
    const enRec = activos.filter(b => b.estado === 'recorrido');
    const ocup = enRec.length ? enRec.reduce((a, b) => a + b.ocup / b.capacidad, 0) / enRec.length : 0;
    // espera promedio: ETA del primer bus con espacio, ponderado por personas
    let num = 0, den = 0;
    for (const P of Object.values(S.paradas)) {
      if (!P.esperando) continue;
      const pr = proximos(P.id, 5).find(x => espaciosAlLlegar(x.b, P.id) > 0);
      if (pr) { num += pr.eta * P.esperando; den += P.esperando; }
    }
    return { activos: activos.length, total: S.buses.filter(b => b.estado !== 'fuera').length, esperando, espera: den ? num / den : null, ocup };
  }

  MS.ESCENARIOS = ESCENARIOS;
  MS.state = () => S;
  MS.sim = {
    init, eta, proximos, pronostico, estimacionParada, espaciosAlLlegar, capacidadEn, whatIf, cicloS, kpis, tasa,
    aplicarRec, descartarRec, confirmarInstruccion, reasignar, setFuera, iniciarEspera, finEspera, notificar, candidatos,
    setVelocidad(v) { S.velocidad = v; store.emit(); },
    toggle() { S.corriendo = !S.corriendo; store.emit(); },
    reiniciar() { init(S.escenario); },
    escenario(id) { init(id); },
    congestion(on) { S.congestion = on; store.emit(); },
    demanda(stopId, factor) { if (stopId) S.extraDemanda[stopId] = factor; else S.params.factorDemanda = factor; store.emit(); },
    agregarPersonas(stopId, n) { S.paradas[stopId].esperando += n; S.paradas[stopId].app += Math.round(n * 0.35); evaluar(); store.emit(); },
    gps(busId, on) { const b = S.buses.find(x => x.id === busId); if (b) b.gps = on; store.emit(); },
    camara(stopId, on) { const P = S.paradas[stopId]; if (P.cam) P.cam.online = on; evaluar(); store.emit(); },
    atenderAlerta(key) { const a = S.alertas.find(x => x.key === key); if (a) a.atendida = true; store.emit(); },
    ocupacionManual(busId, delta) { const b = S.buses.find(x => x.id === busId); if (!b) return; if (delta > 0) subir(b, S.rutas[b.ruta || 'completa'], 0); else { const d = Object.keys(b.abordo).find(k => b.abordo[k] > 0); if (d) bajar(b, d); else { b.sensor.inconsistencias++; logSensor(b, 'B→A', 'salida ignorada (ocupación 0)'); } } store.emit(); },
    posicionar,
  };
  // setInterval (no requestAnimationFrame) para que el reloj siga avanzando con la pestaña en segundo plano
  last = performance.now();
  setInterval(frame, 100);
})(window.MS);
