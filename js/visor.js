/* Visor 3D interactivo del equipo del bus */
import * as THREE from 'three';
import { OrbitControls } from '../vendor/OrbitControls.js';
import { crearEscena } from './escena.js';
import * as K from './kit3d.js';

const $ = id => document.getElementById(id), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Textos. Montaje: reporte final (figura 12) y pines del firmware. Instalación: reporte final, sección 3.5. */
const INFO = {
  montaje: {
    nota: 'Se armó y se probó en la puerta de un bus el 26 de noviembre.',
    vista: [[-15, 12, 27], [1.2, .4, 0]],
    piezas: {
      esp32: ['ESP32 DevKit V1', 'Es el cerebro. Lee los sensores y el GPS, calcula cuántas personas van a bordo y envía los datos por WiFi.', [['Envío', 'Cada 3 segundos'], ['Energía', 'USB, 5 V']]],
      sensorA: ['Sensor ultrasónico A · HC‑SR04', 'Va hacia la parte exterior de la puerta. Si se activa antes que el B, una persona está entrando.', [['TRIG', 'GPIO 18, cable amarillo'], ['ECHO', 'GPIO 19, cable verde']]],
      sensorB: ['Sensor ultrasónico B · HC‑SR04', 'Va hacia el interior. Si se activa antes que el A, una persona está saliendo.', [['TRIG', 'GPIO 21, cable azul'], ['ECHO', 'GPIO 22, cable blanco']]],
      gps: ['Módulo GPS NEO‑6M', 'Calcula la posición y la velocidad del bus. Su luz azul indica que está encendido.', [['Modelo', 'GY‑GPS6MV2'], ['TX', 'GPIO 16, cable violeta'], ['RX', 'GPIO 17, cable gris']]],
      antena: ['Antena cerámica del GPS', 'Recibe la señal de los satélites. Necesita mirar al cielo: bajo techo no encuentra señal.', [['Conexión', 'Cable coaxial al módulo GPS']]],
      protoboard: ['Protoboard', 'Une todos los módulos sin soldar. Sus rieles reparten la energía.', [['Tamaño', '400 puntos'], ['Riel rojo', '5 V'], ['Riel azul', 'Tierra (GND)']]],
      bateria: ['Banco de baterías', 'Alimenta el equipo sin conectarlo al bus ni a la red eléctrica. También sirve de base.', [['Salida', 'USB, 5 V']]],
    },
  },
  instalacion: {
    nota: 'Es la propuesta del reporte final. Todavía no se ha armado.',
    vista: [[-17, 25, 34], [1.6, 0, 4]],
    piezas: {
      esp32: ['ESP32', 'Une los conteos con la posición del GPS y los envía por la red celular.', []],
      sensorA: ['Sensor S1 · VL53L1X', 'Sensor láser de distancia. Es más estable que el ultrasónico en espacios estrechos. S1 y luego S2: sube una persona.', [['Ubicación', 'A un lado de la puerta']]],
      sensorB: ['Sensor S2 · VL53L1X', 'S2 y luego S1: baja una persona. La separación entre ambos se calibra en el bus.', [['Ubicación', 'A un lado de la puerta']]],
      s0: ['Sensor S0 · contacto magnético', 'Avisa que la puerta se abrió y activa el conteo. No suma pasajeros.', [['Ubicación', 'En la puerta']]],
      gps: ['GPS con antena', 'Ubica el bus durante el recorrido.', []],
      lte: ['Módem 4G LTE · A7670', 'Envía los datos sin depender del WiFi de un celular.', [['Red', 'LTE Cat‑1, o un módem equivalente']]],
      antena4g: ['Antena 4G', 'Sale del gabinete para tener mejor señal.', []],
      rtc: ['Reloj de tiempo real', 'Pone la hora correcta a cada registro, aunque no haya señal.', []],
      microsd: ['Memoria microSD', 'Guarda los registros si se pierde la conexión.', []],
      imu: ['IMU', 'Mide el movimiento del bus.', []],
      dcdc: ['Convertidor DC‑DC', 'Baja el voltaje del bus al que necesita el equipo.', []],
      fusible: ['Fusible', 'Protege el equipo si hay una falla eléctrica.', []],
      placabase: ['Placa de montaje', 'Reemplaza a la protoboard: aquí los módulos quedan fijos.', []],
      gabinete: ['Gabinete IP65', 'Protege del polvo y del agua. Los cables entran por prensaestopas y se puede retirar del bus.', []],
      tapa: ['Tapa', 'Cierra el gabinete. Aquí se muestra transparente para ver el interior.', []],
    },
  },
};
const CORTO = { esp32: 'ESP32', sensorA: 'Sensor A', sensorB: 'Sensor B', gps: 'GPS', antena: 'Antena GPS', protoboard: 'Protoboard', bateria: 'Baterías', s0: 'S0', lte: 'Módem 4G', antena4g: 'Antena 4G', rtc: 'Reloj', microsd: 'microSD', imu: 'IMU', dcdc: 'DC‑DC', fusible: 'Fusible', gabinete: 'Gabinete', tapa: 'Tapa', placabase: 'Placa' };

const visor = $('visor'), lienzo = $('lienzo');
let E;
try { E = crearEscena(lienzo, { ancho: visor.clientWidth, alto: visor.clientHeight, dpr: Math.min(devicePixelRatio, 2), sombra: innerWidth < 720 ? 1024 : 2048 }); }
catch (err) { visor.insertAdjacentHTML('beforeend', '<div class="sin3d"><p>Este navegador no puede mostrar el modelo 3D. Puedes ver las piezas en el video del inicio.</p></div>'); }

const kits = {}; let kit, cual, sel = null, paso, sep = 0, ver = { cables: 1 }, marcha = null, aBordo = 0, reloj = 0, viaje = null;
const ctl = E && new OrbitControls(E.cam, lienzo);
if (ctl) {
  Object.assign(ctl, { enableDamping: true, dampingFactor: .08, enablePan: false, enableZoom: false, minDistance: 9, maxDistance: 75, maxPolarAngle: 1.53, autoRotateSpeed: .9, autoRotate: !quieto });
  lienzo.style.touchAction = 'pan-y'; // en el celular, deslizar hacia arriba o abajo sigue moviendo la página
  ctl.addEventListener('start', () => { viaje = null; girar(false); });
}
const girar = on => { $('girar').checked = on; ctl.autoRotate = on; };
if (quieto) $('girar').checked = false;
const factor = () => E.cam.aspect < 1 ? 2.3 - 1.05 * E.cam.aspect : E.cam.aspect < 1.35 ? 1.12 : 1; // pantallas angostas: más lejos

function vista(animar) {
  const [p, m] = INFO[cual].vista, mira = new THREE.Vector3(...m), pos = new THREE.Vector3(...p).sub(mira).multiplyScalar(factor() * (1 + sep * .3)).add(mira);
  if (animar && !quieto) viaje = { t: 0, p0: E.cam.position.clone(), m0: ctl.target.clone(), p1: pos, m1: mira }; else { E.cam.position.copy(pos); ctl.target.copy(mira); }
}
function elegir(nombre) {
  cual = nombre; if (kit) { E.s.remove(kit.group); E.s.remove(paso.group); }
  if (!kits[cual]) { kits[cual] = K[cual](); K.individualizar(kits[cual]); kits[cual].group.updateMatrixWorld(true); for (const p of kits[cual].parts) { p.k = 1; p.et = document.createElement('span'); p.et.textContent = cual === 'instalacion' && p.id === 'sensorA' ? 'S1' : cual === 'instalacion' && p.id === 'sensorB' ? 'S2' : CORTO[p.id]; } kits[cual].paso = K.pasoPersona(kits[cual]); }
  kit = kits[cual]; paso = kit.paso; E.s.add(kit.group, paso.group); E.piso.position.y = cual === 'montaje' ? -2.72 : -1.6;
  $('etiquetas').replaceChildren(...kit.parts.map(p => p.et)); $('notaKit').textContent = INFO[cual].nota;
  document.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === cual));
  $('lista').replaceChildren(...Object.entries(INFO[cual].piezas).map(([id, [n]]) => { const b = document.createElement('button'); b.textContent = n; b.dataset.p = id; b.setAttribute('aria-pressed', false); b.onclick = () => marcar(sel === id ? null : id); return b; }));
  marcha = null; aBordo = 0; $('cnt').textContent = 0; $('evento').textContent = ''; $('contador').hidden = true; botones(false); marcar(null); vista();
}
function marcar(id) {
  sel = id; $('lista').querySelectorAll('button').forEach(b => { const on = b.dataset.p === id; b.setAttribute('aria-pressed', on); if (on && b.parentElement.scrollHeight > b.parentElement.clientHeight) b.parentElement.scrollTop = b.offsetTop - b.parentElement.offsetTop - 60; });
  const d = id && INFO[cual].piezas[id];
  $('detalle').innerHTML = d ? `<h3>${d[0]}</h3><p>${d[1]}</p>${d[2].length ? `<dl>${d[2].map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>` : ''}`
    : `<h3>${cual === 'montaje' ? 'Siete piezas, un equipo' : 'Más estable y cerrado'}</h3><p>Toca una pieza del modelo o de la lista.</p>`;
}
const botones = on => { $('entra').disabled = on; $('sale').disabled = on || aBordo === 0; };
function cruzar(d) { if (marcha) return; marcar(null); girar(false); $('separar').value = 0; marcha = { t: 0, d, contado: false }; botones(true); $('contador').hidden = false; $('evento').textContent = d > 0 ? 'Alguien sube…' : 'Alguien baja…'; viaje = null;
  const s = kit.sensores.A.getWorldPosition(new THREE.Vector3()), m = new THREE.Vector3(cual === 'montaje' ? -2 : -1, 1, s.z * .6 + 1), f = factor(); viaje = { t: 0, p0: E.cam.position.clone(), m0: ctl.target.clone(), p1: new THREE.Vector3(-6 * f, 11 * f, s.z + 30 * f), m1: m }; if (quieto) { E.cam.position.copy(viaje.p1); ctl.target.copy(m); viaje = null; } }

if (E) {
  elegir('montaje');
  document.querySelectorAll('[data-k]').forEach(b => b.onclick = () => elegir(b.dataset.k));
  $('separar').oninput = () => { if (!marcha) girar(false); };
  $('cables').onchange = e => { ver.cables = e.target.checked ? 1 : 0; };
  $('girar').onchange = e => girar(e.target.checked);
  $('entra').onclick = () => cruzar(1); $('sale').onclick = () => cruzar(-1);
  const zoom = k => { viaje = null; const v = E.cam.position.clone().sub(ctl.target); v.setLength(THREE.MathUtils.clamp(v.length() * k, ctl.minDistance, ctl.maxDistance)); E.cam.position.copy(ctl.target).add(v); };
  $('mas').onclick = () => zoom(.8); $('menos').onclick = () => zoom(1.25); $('centrar').onclick = () => vista(true);
  lienzo.addEventListener('keydown', e => { const g = { ArrowLeft: [-.14, 0], ArrowRight: [.14, 0], ArrowUp: [0, -.1], ArrowDown: [0, .1] }[e.key]; if (!g) { if (e.key === '+') zoom(.8); if (e.key === '-') zoom(1.25); return; } e.preventDefault(); girar(false); viaje = null; const s = new THREE.Spherical().setFromVector3(E.cam.position.clone().sub(ctl.target)); s.theta += g[0]; s.phi = THREE.MathUtils.clamp(s.phi + g[1], .1, ctl.maxPolarAngle); E.cam.position.setFromSpherical(s).add(ctl.target); });

  // Tocar una pieza (sin confundirlo con girar)
  const ray = new THREE.Raycaster(), m2 = new THREE.Vector2(); let ab = null;
  lienzo.addEventListener('pointerdown', e => { ab = [e.clientX, e.clientY]; });
  lienzo.addEventListener('pointerup', e => { if (!ab || Math.hypot(e.clientX - ab[0], e.clientY - ab[1]) > 6) return; const r = lienzo.getBoundingClientRect(); m2.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(m2, E.cam);
    const h = ray.intersectObjects(kit.parts.filter(p => p.id !== 'tapa' || sep > .3).map(p => p.obj), true)[0]; let o = h && h.object; while (o && !o.userData.id) o = o.parent; const id = o ? o.userData.id : null; marcar(id === sel ? null : id); });

  const medir = () => { const w = visor.clientWidth, h = visor.clientHeight; if (!w || !h) return; const a = factor(); E.cam.aspect = w / h; E.cam.updateProjectionMatrix(); E.r.setSize(w, h, false); if (Math.abs(a - factor()) > .05) vista(); };
  medir(); vista(); new ResizeObserver(medir).observe(visor);

  let previo = 0, sepAntes = 0, activo = false, cuadro; const q = new THREE.Vector3();
  function ciclo(ahora) {
    const dt = Math.min(.05, (ahora - previo) / 1000 || .016); previo = ahora; reloj += dt;
    sep += (($('separar').value / 100) - sep) * Math.min(1, dt * 9);
    if (!viaje && Math.abs(sep - sepAntes) > 1e-5) E.cam.position.sub(ctl.target).multiplyScalar((1 + sep * .3) / (1 + sepAntes * .3)).add(ctl.target); sepAntes = sep;
    if (viaje) { viaje.t = Math.min(1, viaje.t + dt / .9); const u = viaje.t, k = u * u * (3 - 2 * u); E.cam.position.lerpVectors(viaje.p0, viaje.p1, k); ctl.target.lerpVectors(viaje.m0, viaje.m1, k); if (u === 1) viaje = null; }
    ctl.update();
    for (const p of kit.parts) {
      p.obj.position.copy(p.sale).multiplyScalar(sep * (p.id === 'tapa' ? 1.6 : 1));
      const meta = !sel || sel === p.id ? 1 : p.id === 'tapa' ? .1 : .16; if (Math.abs(p.k - meta) > .004) { p.k += (meta - p.k) * Math.min(1, dt * 10); K.opacidad(p.mats, p.k); }
      const ve = sel ? sel === p.id : sep > .35; p.et.className = (ve ? 'ver ' : '') + (sel === p.id ? 'sel' : '');
      if (ve) { p.obj.updateMatrixWorld(); q.copy(p.ancla).applyMatrix4(p.obj.matrixWorld).project(E.cam); p.et.style.transform = `translate(${(q.x + 1) / 2 * visor.clientWidth}px,${(1 - q.y) / 2 * visor.clientHeight - 30}px) translate(-50%,-50%)`; }
    }
    const kc = ver.cables * Math.max(0, 1 - sep * 5) * (sel ? .22 : 1); kit.cables.visible = kc > .02; if (kit.kc !== kc) { kit.kc = kc; K.opacidad(kit.matsCables, kc); }
    if (kit.led) kit.led.emissiveIntensity = reloj % 1 < .5 ? 3 : .4;
    if (marcha) {
      marcha.t += dt / 2.8; const r = paso.set(marcha.t, marcha.d, reloj);
      if (r.A && r.B && !marcha.contado) { marcha.contado = true; aBordo += marcha.d; $('cnt').textContent = aBordo; $('evento').textContent = cual === 'montaje' ? (marcha.d > 0 ? 'A → B · entra 1' : 'B → A · sale 1') : (marcha.d > 0 ? 'S1 → S2 · sube 1' : 'S2 → S1 · baja 1'); }
      if (marcha.t >= 1) { marcha = null; paso.set(0); botones(false); }
    }
    E.r.render(E.s, E.cam); if (activo) cuadro = requestAnimationFrame(ciclo);
  }
  // Solo dibuja mientras el modelo está en pantalla
  new IntersectionObserver(([e]) => { const on = e.isIntersecting; if (on && !activo) { activo = true; previo = 0; cuadro = requestAnimationFrame(ciclo); } else if (!on) { activo = false; cancelAnimationFrame(cuadro); } }).observe(visor);
  window.__visor = { elegir, marcar, punto(id) { const p = kit.parts.find(x => x.id === id), r = lienzo.getBoundingClientRect(); p.obj.updateMatrixWorld(); const v = p.ancla.clone().applyMatrix4(p.obj.matrixWorld).project(E.cam); return [r.x + (v.x + 1) / 2 * r.width, r.y + (1 - v.y) / 2 * r.height]; }, get persona() { return { aBordo, marcha: !!marcha }; } };
}
