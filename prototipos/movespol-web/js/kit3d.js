/* Modelo 3D del equipo del bus. 1 unidad = 1 cm. y = 0 es la superficie donde se apoyan los módulos.
   - montaje(): el equipo que se armó y probó (reporte final, figura 12).
   - instalacion(): la versión en gabinete que propone el reporte (sección 3.5).
   Cada función devuelve { group, parts, cables }: parts = [{ id, obj, ancla, sale }]. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const P = 0.254; // paso entre pines

/* ---------- Materiales ---------- */
const mat = (color, rough = .6, metal = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });
const NEGRO = () => mat('#15171A', .55), PLATA = () => mat('#C9CED4', .28, .95), ORO = () => mat('#D9B04A', .3, .95), LATA = () => mat('#B9BEC4', .38, .85);

/* ---------- Piezas básicas ---------- */
const add = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
const caja = (g, w, h, d, m, x, y, z) => add(g, new THREE.BoxGeometry(w, h, d), m, x, y, z);
const redonda = (g, w, h, d, r, m, x, y, z) => add(g, new RoundedBoxGeometry(w, h, d, 5, r), m, x, y, z);
const cil = (g, r, h, m, x, y, z, seg = 36) => add(g, new THREE.CylinderGeometry(r, r, h, seg), m, x, y, z);
function pines(g, lista, w, h, m) {
  const o = new THREE.InstancedMesh(new THREE.BoxGeometry(w, h, w), m, lista.length), M = new THREE.Matrix4();
  lista.forEach(([x, y, z], i) => o.setMatrixAt(i, M.makeTranslation(x, y, z)));
  o.castShadow = true; g.add(o); return o;
}

/* ---------- Serigrafía de las placas ---------- */
function lienzo(w, h, fondo, dibuja, px = 220) {
  const c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(h * px);
  const x = c.getContext('2d'); x.scale(px, px); x.fillStyle = fondo; x.fillRect(0, 0, w, h);
  const azar = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(Math.round(w * 977 + h * 331));
  const api = {
    x, w, h, azar,
    pistas(color, n) { x.strokeStyle = color; x.lineWidth = .028; for (let i = 0; i < n; i++) { let a = azar() * w, b = azar() * h; x.beginPath(); x.moveTo(a, b); for (let k = 0; k < 3; k++) { const L = (azar() - .5) * 1.1; if (k % 2) a += L; else b += L; x.lineTo(a, b); } x.stroke(); } },
    texto(t, a, b, tam, color = '#fff', giro = 0, al = 'center') { x.save(); x.translate(a, b); x.rotate(giro); x.scale(.01, .01); x.fillStyle = color; x.font = `700 ${tam * 100}px Arial`; x.textAlign = al; x.textBaseline = 'middle'; x.fillText(t, 0, 0); x.restore(); },
    pad(a, b, r = .07, hueco = .035) { x.fillStyle = '#D9B04A'; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); x.fillStyle = '#1a1a1a'; x.beginPath(); x.arc(a, b, hueco, 0, 7); x.fill(); },
    marco(a, b, c2, d, color = 'rgba(255,255,255,.8)') { x.strokeStyle = color; x.lineWidth = .025; x.strokeRect(a, b, c2, d); },
  };
  dibuja(api);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
/* Placa con la cara superior impresa. Coordenadas del dibujo: origen arriba a la izquierda vista desde +y (x → derecha, z → abajo). */
function placa(g, w, d, color, dibuja, y = 0, esp = .16) {
  const lado = mat(color, .5), cara = new THREE.MeshStandardMaterial({ map: lienzo(w, d, color, dibuja), roughness: .42, metalness: .08 });
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, esp, d), [lado, lado, cara, lado, lado, lado]);
  o.position.y = y; o.castShadow = o.receiveShadow = true; g.add(o); return o;
}
const smd = (g, y, lista) => lista.forEach(([x, z, w = .16, d = .09, c = '#B7A27A']) => caja(g, w, .07, d, mat(c, .6), x, y + .035, z));
function chip(g, w, d, x, y, z, txt, patas = 0) {
  caja(g, w, .16, d, mat('#1B1D20', .5), x, y + .1, z);
  if (txt) { const p = add(g, new THREE.PlaneGeometry(w * .9, d * .8), new THREE.MeshStandardMaterial({ map: lienzo(w * .9, d * .8, '#1B1D20', a => a.texto(txt, a.w / 2, a.h / 2, Math.min(a.h * .42, a.w / txt.length * 1.5), '#A9AEB5'), 200), roughness: .5 }), x, y + .1815, z); p.rotation.x = -Math.PI / 2; p.castShadow = false; }
  const m = PLATA(); for (let i = 0; i < patas; i++) for (const s of [-1, 1]) caja(g, .05, .04, .12, m, x - w / 2 + (i + .5) * w / patas, y + .03, z + s * (d / 2 + .04));
}
function led(g, x, y, z, color) { const m = mat(color, .4, 0, { emissive: color, emissiveIntensity: 2.2 }); caja(g, .16, .08, .1, m, x, y + .04, z); return m; }

/* ---------- Módulos (origen en el centro de la cara superior de la placa) ---------- */
export const PIN_DER = ['23', '22', 'TX0', 'RX0', '21', '19', '18', '5', '17', '16', '4', '2', '15', 'GND', '3V3'];
export const PIN_IZQ = ['EN', '36', '39', '34', '35', '32', '33', '25', '26', '27', '14', '12', '13', 'GND', 'VIN'];
/* ESP32 DevKit V1 (30 pines): largo en x, USB hacia +x. */
export const pinESP = n => { const d = PIN_DER.indexOf(n); return d >= 0 ? V(-1.778 + d * P, 0, -1.2) : V(-1.778 + PIN_IZQ.indexOf(n) * P, 0, 1.2); };
export function esp32() {
  const g = new THREE.Group(), w = 5.15, d = 2.83;
  placa(g, w, d, '#16181B', a => {
    a.pistas('#24282D', 60);
    for (let i = 0; i < 15; i++) { const x = w / 2 - 1.778 + i * P; a.pad(x, d / 2 - 1.2); a.pad(x, d / 2 + 1.2); a.texto(PIN_DER[i], x, d / 2 - .99, .085, '#E8EAED', -Math.PI / 2); a.texto(PIN_IZQ[i], x, d / 2 + .99, .085, '#E8EAED', -Math.PI / 2); }
    a.texto('ESP32', 3.55, d / 2 + .72, .16, '#E8EAED'); a.texto('DEVKIT V1', 2.72, d / 2 + .76, .1, '#E8EAED');
    for (const [p, q] of [[.17, .17], [w - .17, .17], [.17, d - .17], [w - .17, d - .17]]) a.pad(p, q, .15, .11);
  }, -.08);
  // Módulo WROOM-32 con su blindaje y la antena impresa
  caja(g, 2.55, .08, 1.8, mat('#1E2226', .5), -1.28, .04, 0);
  redonda(g, 1.75, .26, 1.58, .05, LATA(), -.9, .2, 0);
  const t = add(g, new THREE.PlaneGeometry(1.45, 1.2), new THREE.MeshStandardMaterial({ map: lienzo(1.45, 1.2, '#B4B9BF', a => { a.texto('ESP-WROOM-32', .72, .4, .16, '#4A4F55'); a.texto('WiFi + BT', .72, .68, .13, '#4A4F55'); a.texto('FCC · CE', .72, .9, .1, '#5A6066'); }), roughness: .42, metalness: .7 }), -.9, .3315, 0); t.rotation.x = -Math.PI / 2; t.castShadow = false;
  const ant = ORO(); for (let i = 0; i < 6; i++) { caja(g, .05, .02, .5, ant, -2.42 + i * .11, .09, -.3); if (i < 5) caja(g, .11, .02, .05, ant, -2.365 + i * .11, .09, i % 2 ? -.06 : -.54); }
  chip(g, .5, .5, .65, 0, -.12, 'CP2102'); chip(g, .4, .65, 1.5, 0, .45, '1117', 3);
  smd(g, 0, [[.35, .5], [.35, .7], [.65, .5], [.95, .6, .12, .16], [1.15, -.2], [1.15, 0], [1.5, -.3, .2, .12, '#3A3D42'], [.3, -.55, .12, .12], [1.0, -.62]]);
  led(g, .95, 0, .85, '#FF3B30');
  for (const z of [-.72, .72]) { caja(g, .4, .16, .3, PLATA(), 2.2, .08, z); cil(g, .08, .12, NEGRO(), 2.2, .2, z, 16); }
  caja(g, .55, .27, .78, PLATA(), 2.4, .135, 0); caja(g, .02, .16, .6, NEGRO(), 2.68, .13, 0);
  const am = mat('#F2C21B', .5); for (const z of [-1.2, 1.2]) caja(g, 15 * P, .25, .24, am, 0, -.285, z);
  const l = []; for (let i = 0; i < 15; i++) for (const z of [-1.2, 1.2]) l.push([-1.778 + i * P, -.66, z]); pines(g, l, .064, 1.1, ORO());
  return g;
}

/* HC-SR04: placa vertical, mira hacia +z. Origen en el borde inferior, en el centro de la placa. */
export function hcsr04(letra) {
  const g = new THREE.Group(), w = 4.5, h = 2, f = new THREE.Group(); f.rotation.x = Math.PI / 2; f.position.y = h / 2; g.add(f);
  placa(f, w, h, '#12408C', a => { a.pistas('#1B52AB', 46); a.texto('HC-SR04', w / 2, 1.28, .2); a.texto('T', .98, .13, .15); a.texto('R', w - .98, .13, .15); ['Vcc', 'Trig', 'Echo', 'Gnd'].forEach((t, i) => a.texto(t, w / 2 + (i - 1.5) * P, 1.63, .085, '#fff', -Math.PI / 2)); for (const [p, q] of [[.15, .15], [w - .15, .15], [.15, h - .15], [w - .15, h - .15]]) a.pad(p, q, .11, .08); });
  const al = mat('#D3D7DB', .3, .9), reja = new THREE.MeshStandardMaterial({ map: lienzo(1.4, 1.4, '#23262A', a => { a.x.strokeStyle = '#555B62'; a.x.lineWidth = .03; for (let i = 0; i < 1.4; i += .1) { a.x.beginPath(); a.x.moveTo(i, 0); a.x.lineTo(i, 1.4); a.x.moveTo(0, i); a.x.lineTo(1.4, i); a.x.stroke(); } }), roughness: .6, metalness: .5 });
  const ojos = [];
  for (const s of [-1, 1]) {
    const perfil = [[.62, 0], [.8, 0], [.8, .1], [.77, .14], [.77, 1.12], [.8, 1.16], [.8, 1.24], [.66, 1.24], [.64, 1.1]].map(p => new THREE.Vector2(...p));
    add(f, new THREE.LatheGeometry(perfil, 48), al, s * 1.3, .08, 0);
    const r = add(f, new THREE.CircleGeometry(.66, 40), reja, s * 1.3, 1.14, 0); r.rotation.x = -Math.PI / 2; ojos.push(r);
  }
  redonda(f, .9, .32, .36, .12, PLATA(), 0, .24, -.55); // cristal
  const at = new THREE.Group(); at.rotation.x = Math.PI; at.position.y = -.08; f.add(at); // reverso con los integrados
  chip(at, .9, .4, -1.2, 0, 0, null, 7); chip(at, .9, .4, 0, 0, 0, null, 7); chip(at, .55, .4, 1.25, 0, 0, null, 4);
  smd(at, 0, [[-1.9, .3], [-.6, .5], [-.6, -.5], [.6, .5], [.6, -.5], [1.8, .4], [1.8, -.4]]);
  caja(g, 4 * P, .25, .25, NEGRO(), 0, -.02, -.2);
  pines(g, [0, 1, 2, 3].map(i => [(i - 1.5) * P, -.4, -.2]), .064, .8, PLATA());
  g.userData.ojos = ojos; g.userData.letra = letra;
  return g;
}

/* GPS NEO-6M (GY-GPS6MV2): el conector queda en +z y el módulo se extiende hacia −z. Origen sobre los pines. */
export function gps() {
  const g = new THREE.Group(), w = 2.6, d = 3.6, c = new THREE.Group(); c.position.z = -d / 2 + .22; g.add(c);
  placa(c, w, d, '#125AA8', a => {
    a.pistas('#1B6BC2', 44); a.texto('GY-GPS6MV2', .2, 1.7, .17, '#fff', -Math.PI / 2);
    ['VCC', 'RX', 'TX', 'GND'].forEach((t, i) => { a.pad(w / 2 + (i - 1.5) * P, d - .22, .09); a.texto(t, w / 2 + (i - 1.5) * P, d - .5, .11, '#fff', -Math.PI / 2); });
    for (const [p, q] of [[.25, .25], [w - .25, .25], [.25, d - .25], [w - .25, d - .25]]) a.pad(p, q, .2, .15);
  }, -.08);
  caja(c, 1.2, .06, 1.6, mat('#E9E4D4', .6), .1, .03, -.15);
  const can = redonda(c, 1.14, .22, 1.5, .04, LATA(), .1, .15, -.15); can.castShadow = true;
  const e = add(c, new THREE.PlaneGeometry(1.02, 1.36), new THREE.MeshStandardMaterial({ map: lienzo(1.02, 1.36, '#E8EAED', a => { a.x.fillStyle = '#D7263D'; a.x.beginPath(); a.x.arc(.16, .2, .07, 0, 7); a.x.fill(); a.texto('u-blox', .58, .2, .19, '#24282D'); a.texto('NEO-6M-0-001', .51, .46, .12, '#24282D'); a.x.fillStyle = '#24282D'; for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) if (a.azar() > .45) a.x.fillRect(.46 + i * .05, .72 + j * .05, .05, .05); a.texto('GPS', .24, .95, .14, '#24282D'); }), roughness: .5 }), .1, .2615, -.15); e.rotation.x = -Math.PI / 2; e.castShadow = false;
  smd(c, 0, [[-.85, .95], [-.6, .95], [-.85, 1.15, .22, .16, '#2A2D31'], [.5, .95, .24, .2, '#2A2D31'], [.9, .9], [.9, 1.1], [-.95, -.6], [-.95, -.4]]);
  const L = led(c, -.95, 0, .35, '#2F7BFF');
  cil(c, .13, .12, ORO(), .75, .06, -1.35, 20); // conector u.FL
  caja(g, 4 * P, .25, .25, NEGRO(), 0, -.285, 0);
  pines(g, [0, 1, 2, 3].map(i => [(i - 1.5) * P, -.42, 0]), .064, .9, PLATA());
  g.userData.led = L; g.userData.ufl = V(.75, .14, -d / 2 + .22 - 1.35);
  return g;
}
export function antenaCeramica() {
  const g = new THREE.Group();
  redonda(g, 2.3, .3, 2.3, .06, LATA(), 0, .15, 0);
  placa(g, 2.5, 2.5, '#1E7A4B', a => a.pistas('#2A9460', 12), .37, .12);
  redonda(g, 2.5, .42, 2.5, .05, mat('#D9C3A0', .75), 0, .64, 0);
  caja(g, 1.8, .02, 1.8, mat('#D9DDE1', .25, .95), 0, .862, 0);
  cil(g, .1, .04, mat('#AEB3B8', .4, .9), .25, .885, .2, 18);
  return g;
}

/* Protoboard de 400 puntos (30 columnas). Origen en el centro de la cara superior. */
export const hoyo = (col, fila) => { // fila: a–e (frente), f–j (atrás), '+f' '-f' rieles del frente, '+t' '-t' rieles de atrás
  const x = (col - 14.5) * P, i = 'abcde'.indexOf(fila), j = 'fghij'.indexOf(fila);
  const z = i >= 0 ? .381 + (4 - i) * P : j >= 0 ? -.381 - j * P : { '-f': 2.1, '+f': 2.354, '-t': -2.1, '+t': -2.354 }[fila];
  return V(x, 0, z);
};
export function protoboard() {
  const g = new THREE.Group(), w = 8.3, d = 5.5, H = .9, blanco = mat('#EDEDE8', .65);
  const cara = new THREE.MeshStandardMaterial({ roughness: .62, map: lienzo(w, d, '#F0F0EB', a => {
    const X = c => w / 2 + (c - 14.5) * P, Z = z => d / 2 + z;
    a.x.fillStyle = '#CFCFC8'; a.x.fillRect(0, Z(-.17), w, .34); a.x.fillStyle = '#BDBDB6'; a.x.fillRect(0, Z(-.17), w, .05);
    const hueco = (p, q) => { a.x.fillStyle = '#C9C9C2'; a.x.fillRect(p - .075, q - .075, .15, .15); a.x.fillStyle = '#2B2B2B'; a.x.fillRect(p - .048, q - .048, .096, .096); };
    for (let c = 0; c < 30; c++) { for (const f of 'abcdefghij') hueco(X(c), Z(hoyo(c, f).z)); if (c % 5 === 0 || c === 29) { a.texto(String(c + 1), X(c), Z(1.62), .11, '#8A8A84'); a.texto(String(c + 1), X(c), Z(-1.62), .11, '#8A8A84'); } }
    for (let c = 0; c < 30; c++) if (c % 6 !== 5) for (const f of ['-f', '+f', '-t', '+t']) hueco(X(c), Z(hoyo(c, f).z));
    for (const [z, col] of [[1.9, '#2F62C9'], [2.56, '#D7263D'], [-1.9, '#2F62C9'], [-2.56, '#D7263D']]) { a.x.fillStyle = col; a.x.fillRect(.25, Z(z) - .018, w - .5, .036); }
    for (const s of [-1, 1]) for (const p of [.14, w - .14]) { a.texto('+', p, Z(s * 2.354), .2, '#D7263D'); a.texto('–', p, Z(s * 2.1), .2, '#2F62C9'); }
    'abcde'.split('').forEach((f, i) => { a.texto(f, .24, Z(hoyo(0, f).z), .12, '#8A8A84'); a.texto('fghij'[i], .24, Z(hoyo(0, 'fghij'[i]).z), .12, '#8A8A84'); });
  }, 250) });
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, H, d), [blanco, blanco, cara, blanco, blanco, blanco]); o.position.y = -H / 2; o.castShadow = o.receiveShadow = true; g.add(o);
  for (const x of [-2.6, 2.6]) caja(g, .5, .3, .16, blanco, x, -.5, d / 2 + .07);
  caja(g, .16, .3, .5, blanco, w / 2 + .07, -.5, 1.2);
  return g;
}

export function bateria() {
  const g = new THREE.Group(), m = mat('#1A1C1F', .5, .05);
  redonda(g, 15.2, 2.6, 7.4, .75, m, 0, -1.3, 0);
  // Puertos y luz de carga en el extremo derecho
  for (const z of [-1.6, .2]) { caja(g, .06, .62, 1.36, PLATA(), 7.6, -1.3, z); caja(g, .06, .46, 1.18, NEGRO(), 7.62, -1.3, z); caja(g, .06, .16, 1.0, mat('#E8EAED', .5), 7.63, -1.4, z); }
  caja(g, .06, .3, .8, PLATA(), 7.6, -1.3, 1.8);
  const L = led(g, 6.6, -.02, 3.15, '#FF3B30'); L.emissiveIntensity = 1.4;
  g.userData.puerto = V(7.6, -1.3, -1.6);
  return g;
}
function correa() {
  const g = new THREE.Group(), m = mat('#0B0C0E', .95);
  caja(g, .85, .09, 7.1, m, 0, .045, 0); caja(g, .85, .09, 7.1, m, 0, -2.645, 0);
  for (const s of [-1, 1]) caja(g, .85, 2.6, .09, m, 0, -1.3, s * 3.745);
  for (const s of [-1, 1]) { caja(g, .85, .09, .34, m, 0, -.06, s * 3.66).rotation.x = s * .7; }
  return g;
}

/* ---------- Cables ---------- */
const COLOR = { rojo: '#D7263D', cafe: '#6B4A38', amarillo: '#F2C21B', verde: '#1FA35C', azul: '#1F55C4', blanco: '#E9EAEC', gris: '#8C929A', violeta: '#7A4CC2', negro: '#1A1C1F' };
export function cable(g, pts, color, r = .075, n = 90) {
  const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const o = add(g, new THREE.TubeGeometry(c, n, r, 10), mat(COLOR[color] || color, .45)); o.userData.curva = c; return o;
}
/* Terminal Dupont sobre un hueco de la protoboard; devuelve el punto donde sale el cable. */
function dupont(g, p) { redonda(g, .25, 1.35, .25, .03, NEGRO(), p.x, p.y + .74, p.z); return V(p.x, p.y + 1.4, p.z); }

/* ================= Montaje de prueba ================= */
export function montaje() {
  const g = new THREE.Group(), parts = [];
  const pon = (id, obj, x, y, z, ancla, sale) => { const c = new THREE.Group(); c.add(obj); obj.position.set(x, y, z); c.userData.id = id; g.add(c); parts.push({ id, obj: c, ancla, sale }); return obj; };
  const b = new THREE.Group(); const bat = bateria(); b.add(bat); const co = correa(); co.position.x = 1.5; b.add(co);
  pon('bateria', b, 0, 0, 0, V(5.6, -1.2, 3.75), V(0, -3.4, 0));
  const PB = V(-3.2, .9, .2); pon('protoboard', protoboard(), PB.x, PB.y, PB.z, V(-7.0, .75, -1.6), V(0, 0, 0));
  const en = (c, f) => hoyo(c, f).add(PB);
  // Sensores: pines en la fila b, mirando hacia afuera
  const colA = 4, colB = 22;
  const SA = en(colA + 1.5, 'b'), SB = en(colB + 1.5, 'b');
  const A = pon('sensorA', hcsr04('A'), SA.x, .9 + .14, SA.z + .2, V(SA.x - 1.3, 2.05, SA.z + 1.5), V(-1.6, 3.2, 3.2));
  const B = pon('sensorB', hcsr04('B'), SB.x, .9 + .14, SB.z + .2, V(SB.x + 1.3, 2.05, SB.z + 1.5), V(1.2, 3.2, 3.2));
  const GP = en(11.5, 'j'); const G = pon('gps', gps(), GP.x, .9 + .42, GP.z, V(GP.x, 1.6, GP.z - 1.9), V(-.8, 4.2, -2.6));
  const E = pon('esp32', esp32(), 4.75, 1.36, 1.5, V(3.9, 1.75, 1.5), V(2.6, 3.4, 1.4));
  const AN = pon('antena', antenaCeramica(), 4.0, 0, -2.0, V(4.0, .9, -2.0), V(2.6, 3.2, -2.6));

  const cables = new THREE.Group(); g.add(cables);
  const esp = n => pinESP(n).add(E.position), lista = [];
  const baja = p => { redonda(cables, .24, .98, .24, .03, NEGRO(), p.x, .52, p.z); return V(p.x, .1, p.z); };
  // De un pin de la fila de atrás del ESP32 hasta un hueco de la protoboard
  const senal = (pin, col, fila, color, alto, dz, de, a) => {
    const p = baja(esp(pin)), t = dupont(cables, en(col, fila));
    const o = cable(cables, [p, V(p.x - .05, .14, p.z - .55), V(p.x - .6, 1.2, p.z - 1.0 - dz), V((p.x + t.x) / 2 + .7, alto, p.z - .9 - dz), V(t.x + .55, alto - .25, t.z - .25), V(t.x + .04, t.y + .75, t.z), t], color);
    lista.push({ o, de, a, pin, color });
  };
  senal('18', colA + 1, 'd', 'amarillo', 6.1, .3, 'sensorA', 'TRIG');
  senal('19', colA + 2, 'c', 'verde', 5.6, .55, 'sensorA', 'ECHO');
  senal('21', colB + 1, 'd', 'azul', 4.3, 0, 'sensorB', 'TRIG');
  senal('22', colB + 2, 'c', 'blanco', 3.9, .2, 'sensorB', 'ECHO');
  senal('16', 12, 'h', 'violeta', 5.0, 1.0, 'gps', 'TX');
  senal('17', 11, 'g', 'gris', 4.7, .8, 'gps', 'RX');
  // Alimentación: del ESP32 a los rieles de atrás
  { const p = baja(esp('GND')), t = dupont(cables, en(27, '-t')); cable(cables, [p, V(p.x, .16, p.z - .7), V(p.x - 1.2, 1.7, p.z - 1.0), V(2.4, 3.3, -1.5), V(t.x + .5, 3.3, t.z), V(t.x + .04, t.y + .5, t.z), t], 'cafe'); }
  { const p = baja(esp('VIN')), t = dupont(cables, en(25, '+t')); cable(cables, [p, V(p.x, .12, p.z + .5), V(p.x - 1.2, .16, 3.35), V(3.2, .2, 3.3), V(1.75, .25, 2.5), V(1.45, .35, .4), V(1.5, 1.6, -1.9), V(.9, 3.4, t.z - .25), V(t.x + .1, t.y + .7, t.z), t], 'rojo'); }
  // Puentes de los rieles a cada módulo
  const puente = (c1, f1, c2, f2, color, alto) => { const a = dupont(cables, en(c1, f1)), z = dupont(cables, en(c2, f2)); cable(cables, [a, V(a.x, a.y + .5, a.z + .05), V((a.x + z.x) / 2, alto, (a.z + z.z) / 2), V(z.x, z.y + .5, z.z - .05), z], color, .075, 60); };
  puente(1, '+t', colA, 'e', 'rojo', 4.1); puente(3, '-t', colA + 3, 'e', 'cafe', 3.8);
  puente(19, '+t', colB, 'e', 'rojo', 4.0); puente(21, '-t', colB + 3, 'e', 'cafe', 3.7);
  puente(18, '+t', 10, 'h', 'rojo', 3.5); puente(16, '-t', 13, 'g', 'cafe', 3.3);
  // Cable coaxial de la antena
  { const u = G.userData.ufl.clone().add(G.position); cil(cables, .15, .1, ORO(), u.x, u.y + .02, u.z, 20); cable(cables, [u.clone().add(V(0, .05, 0)), V(u.x + .7, u.y + .25, u.z - .1), V(-.6, 1.1, -3.6), V(1.2, .5, -3.4), V(2.2, .3, -2.6), V(2.85, .25, -2.1)], '#A9AEB4', .06); }
  // USB: del banco de baterías al ESP32
  {
    const u = V(E.position.x + 2.75, E.position.y + .13, E.position.z), q = bat.userData.puerto;
    redonda(cables, .4, .2, .62, .04, PLATA(), u.x + .1, u.y, u.z); redonda(cables, 1.5, .62, 1.0, .18, NEGRO(), u.x + 1.0, u.y, u.z);
    caja(cables, .8, .42, 1.14, PLATA(), q.x + .25, q.y, q.z); redonda(cables, 1.9, .8, 1.5, .2, NEGRO(), q.x + 1.4, q.y, q.z);
    cable(cables, [V(u.x + 1.7, u.y, u.z), V(u.x + 2.7, u.y + .1, u.z), V(12.3, .9, .6), V(12.5, -.5, -1.2), V(11.3, -1.3, -1.6), V(q.x + 2.3, q.y, q.z)], 'negro', .2, 70);
  }
  return { group: g, parts, cables, senales: lista, sensores: { A, B }, gps: G, alto: 6 };
}

/* ================= Versión de instalación (propuesta) ================= */
function moduloLTE() {
  const g = new THREE.Group(), w = 3.9, d = 2.9;
  placa(g, w, d, '#8E1B22', a => { a.pistas('#A62A32', 40); a.texto('A7670 · 4G LTE', w / 2, 2.6, .2); for (let i = 0; i < 8; i++) a.pad(.5 + i * P, .2); }, -.08);
  redonda(g, 2.4, .26, 2.0, .05, LATA(), -.45, .15, -.05); caja(g, .9, .18, 1.5, PLATA(), 1.35, .09, .25);
  cil(g, .14, .14, ORO(), 1.5, .07, -1.1, 20); led(g, 1.1, 0, -1.1, '#2F7BFF'); g.userData.ufl = V(1.5, .14, -1.1); return g;
}
function rtc() { const g = new THREE.Group(); placa(g, 3.8, 2.2, '#125AA8', a => { a.pistas('#1B6BC2', 26); a.texto('DS3231 · RTC', 1.0, 1.95, .16); }, -.08); cil(g, .95, .36, LATA(), .75, .18, 0); cil(g, .8, .02, PLATA(), .75, .37, 0); chip(g, .95, .7, -1.1, 0, -.2, 'DS3231', 7); return g; }
function microsd() { const g = new THREE.Group(); placa(g, 4.1, 2.4, '#125AA8', a => { a.pistas('#1B6BC2', 26); a.texto('MicroSD', 1.0, 2.1, .18); for (let i = 0; i < 6; i++) a.pad(.25, .55 + i * P); }, -.08); redonda(g, 1.5, .2, 1.5, .04, PLATA(), .9, .1, 0); caja(g, .9, .09, 1.1, NEGRO(), 1.75, .1, 0); chip(g, .5, .5, -.6, 0, .2, null, 4); return g; }
function imu() { const g = new THREE.Group(); placa(g, 2.1, 1.6, '#125AA8', a => { a.pistas('#1B6BC2', 16); a.texto('MPU-6050', 1.05, 1.2, .16); for (let i = 0; i < 8; i++) a.pad(.17 + i * P, .18, .075); }, -.08); chip(g, .45, .45, 0, 0, -.05, null); led(g, .75, 0, .1, '#22C55E'); return g; }
function dcdc() {
  const g = new THREE.Group(); placa(g, 4.3, 2.1, '#125AA8', a => { a.pistas('#1B6BC2', 22); a.texto('DC-DC', 2.15, 1.9, .17); a.texto('IN', .25, 1.9, .14); a.texto('OUT', 3.98, 1.9, .14); }, -.08);
  for (const x of [-1.5, 1.5]) { cil(g, .42, .95, mat('#C5CAD0', .35, .7), x, .48, -.2); cil(g, .43, .6, mat('#22262B', .6), x, .3, -.2); }
  redonda(g, 1.2, .6, 1.2, .18, mat('#2E3136', .8), -.2, .3, -.2); caja(g, .9, .95, .45, mat('#2458B8', .5), .05, .48, .75); cil(g, .1, .1, ORO(), .35, .98, .75, 14); return g;
}
function tof(letra) {
  const g = new THREE.Group(); // carcasa pequeña que mira hacia +z
  redonda(g, 2.6, 2.6, 1.3, .25, mat('#E4E7EB', .6), 0, 0, 0); const f = new THREE.Group(); f.rotation.x = Math.PI / 2; f.position.z = .68; g.add(f);
  placa(f, 1.9, 1.5, '#1A1C20', a => { a.texto('VL53L1X', .95, .25, .2); a.texto(letra, .95, 1.25, .26, '#F2C21B'); }, 0, .1);
  redonda(f, .62, .16, .36, .05, NEGRO(), 0, .12, 0); for (const x of [-.14, .16]) cil(f, .065, .02, mat('#6B2D8F', .2, .4), x, .205, 0, 18);
  return g;
}
function reed() { const g = new THREE.Group(); for (const [x, s] of [[-.95, 1], [.95, .8]]) { redonda(g, 1.3 * 1, 3.2, .9, .2, mat('#F1F3F5', .55), x, 0, 0); for (const y of [-1.15, 1.15]) cil(g, .16, .05, PLATA(), x, y, .46, 18).rotation.x = Math.PI / 2; } return g; }
function prensa(g, x, y, z) { const m = mat('#D5D9DE', .6); for (const [r, h, dz, s] of [[.85, .5, .25, 6], [.62, .7, .8, 28], [.8, .7, 1.4, 6]]) { const c = cil(g, r, h, m, x, y, z + dz, s); c.rotation.x = Math.PI / 2; } return V(x, y, z + 1.7); }

export function instalacion() {
  const g = new THREE.Group(), parts = [];
  const pon = (id, obj, x, y, z, ancla, sale) => { const c = new THREE.Group(); c.add(obj); obj.position.set(x, y, z); c.userData.id = id; g.add(c); parts.push({ id, obj: c, ancla, sale }); return obj; };
  // Gabinete: base, paredes y tapa transparente
  const W = 18, D = 13, H = 5.2, gris = mat('#DCE0E4', .62), gb = new THREE.Group();
  redonda(gb, W, .4, D, .18, gris, 0, -.75, 0);
  for (const s of [-1, 1]) { redonda(gb, W, H, .4, .15, gris, 0, H / 2 - .95, s * (D / 2 - .2)); redonda(gb, .4, H, D, .15, gris, s * (W / 2 - .2), H / 2 - .95, 0); }
  for (const x of [-1, 1]) for (const z of [-1, 1]) { cil(gb, .6, H - .3, gris, x * (W / 2 - .85), H / 2 - .95, z * (D / 2 - .85), 24); cil(gb, .25, .06, PLATA(), x * (W / 2 - .85), H - 1.06, z * (D / 2 - .85), 20); }
  const bocas = [-5.5, 0, 5.5].map(x => prensa(gb, x, .9, D / 2));
  pon('gabinete', gb, 0, 0, 0, V(-W / 2, 1.6, 4.2), V(0, -3.2, 0));
  const tapa = new THREE.Group(), vid = new THREE.MeshPhysicalMaterial({ color: '#EAF2F8', roughness: .12, transparent: true, opacity: .2, depthWrite: false });
  const tv = redonda(tapa, W, .5, D, .2, vid, 0, 0, 0); tv.castShadow = false; for (const x of [-1, 1]) for (const z of [-1, 1]) cil(tapa, .3, .5, PLATA(), x * (W / 2 - .85), .06, z * (D / 2 - .85), 20);
  pon('tapa', tapa, 0, H - .7, 0, V(W / 2 - 1.2, H - .4, -4), V(0, 6.2, 0));
  const base = new THREE.Group(); placa(base, 15, 10.4, '#B98D4E', a => { a.x.fillStyle = '#8A5F28'; for (let i = .3; i < a.w; i += P) for (let j = .3; j < a.h; j += P) { a.x.beginPath(); a.x.arc(i, j, .05, 0, 7); a.x.fill(); } }, -.08);
  pon('placabase', base, 0, -.2, 0, V(-7.0, -.1, 4.6), V(0, -1.2, 0));
  const y = .62;
  const E = pon('esp32', esp32(), -3.9, y + .55, -3.2, V(-4.6, y + 1, -3.2), V(-1, 2.6, -1));
  const L = pon('lte', moduloLTE(), 1.6, y, -3.1, V(1.2, y + .4, -3.1), V(.4, 2.9, -1));
  pon('dcdc', dcdc(), 5.2, y, .4, V(5.2, y + .9, .3), V(1.6, 2.3, 0));
  pon('rtc', rtc(), -4.9, y, .2, V(-4.1, y + .5, .2), V(-1.4, 2.2, 0));
  pon('microsd', microsd(), -4.8, y, 3.3, V(-3.9, y + .4, 3.3), V(-1.4, 1.9, 1));
  pon('imu', imu(), -.6, y, .3, V(-.6, y + .4, .3), V(0, 2.7, 0));
  const GPg = new THREE.Group(), G = gps(); GPg.add(G); const ac = antenaCeramica(); ac.position.set(0, .28, -1.65); ac.scale.setScalar(.86); GPg.add(ac);
  pon('gps', GPg, .6, y, 4.6, V(.6, y + 1.2, 2.9), V(0, 2.4, 1));
  const fu = new THREE.Group(); redonda(fu, 2.6, .9, .9, .2, NEGRO(), 0, .45, 0); const tu = cil(fu, .3, 1.6, new THREE.MeshPhysicalMaterial({ color: '#E8F1F6', roughness: .08, transparent: true, opacity: .55 }), 0, .95, 0, 24); tu.rotation.z = Math.PI / 2; for (const s of [-1, 1]) { const c = cil(fu, .33, .4, PLATA(), s * .85, .95, 0, 24); c.rotation.z = Math.PI / 2; }
  pon('fusible', fu, 5.4, -.1, 3.6, V(5.4, 1.2, 3.6), V(1.4, 1.8, 1));
  const an = new THREE.Group(); cil(an, .42, .7, ORO(), 0, 0, 0, 6).rotation.x = Math.PI / 2; const tubo = cil(an, .42, 7.4, NEGRO(), 0, 3.6, -.75); tubo.geometry = new THREE.CylinderGeometry(.34, .46, 7.4, 30); cil(an, .5, .9, NEGRO(), 0, -.1, -.75, 24);
  pon('antena4g', an, 3.1, 1.9, -D / 2 - .35, V(3.1, 7.2, -D / 2 - 1.1), V(0, 1.2, -2));
  const s1 = pon('sensorA', tof('S1'), -6.2, -.2, 15.5, V(-6.2, .6, 16.3), V(-1, 0, 2.4));
  const s2 = pon('sensorB', tof('S2'), .6, -.2, 15.5, V(.6, .6, 16.3), V(0, 0, 2.4));
  const s0 = pon('s0', reed(), 8.6, .1, 14.6, V(8.6, 1.2, 15.2), V(1.4, 0, 2.2));
  const cables = new THREE.Group(); g.add(cables);
  const ext = (a, b, c) => cable(cables, [V(a.x, a.y, a.z - 2.2), V(a.x, a.y, a.z - .4), a, V(a.x, a.y - .2, a.z + 1.6), V((a.x + b.x) / 2, -.6, (a.z + b.z) / 2 + .6), V(b.x, b.y - .1, b.z - 1.8), V(b.x, b.y, b.z - .5)], c, .2, 70);
  ext(bocas[0], s1.position, 'negro'); ext(bocas[1], s2.position, 'negro'); ext(bocas[2], V(s0.position.x - .95, 0, s0.position.z), '#E1E4E8');
  cable(cables, [V(5.5, .6, D / 2 - .6), V(8.2, 1.4, 4.2), V(9.6, .9, 5.2), V(12, -.2, 6.6), V(15, -.7, 6.2)], 'negro', .26, 60); // alimentación del bus
  const w = (a, b, c, al = 1.5) => cable(cables, [V(...a), V(a[0], a[1] + .6, a[2]), V((a[0] + b[0]) / 2, al, (a[2] + b[2]) / 2), V(b[0], b[1] + .6, b[2]), V(...b)], c, .055, 40);
  [['#D7263D', 0], ['#1A1C1F', .16]].forEach(([c, o]) => { w([4.2 + o, 1, 3.2], [4.0, y, .9 + o], c, 2.1); w([3.4, y, .1 + o], [1.4, y, -1.8 + o], c, 1.9); w([3.4, y, -.2 + o], [-2.1, y + .6, -1.9 + o], c, 2.5); });
  [['amarillo', -5.2, -3.2], ['verde', -4.7, -3.0], ['azul', -4.2, -2.8]].forEach(([c, x, z], i) => { w([x, y + .6, -1.95], [-6.3 + i * .2, y, -.6], c, 1.9); w([x + .7, y + .6, -1.95], [-6.4, y, 2.6 + i * .25], c, 2.2 + i * .1); });
  w([-3.2, y + .6, -1.95], [-1.1, y, -.3], 'violeta', 1.9); w([-3.0, y + .6, -1.95], [-.9, y, -.3], 'gris', 2.0); w([-2.7, y + .6, -1.95], [.45, y, 4.4], 'blanco', 2.6); w([-2.5, y + .6, -4.4], [.2, y, -4.25], 'verde', 1.9); w([-2.9, y + .6, -4.4], [.45, y, -4.25], 'amarillo', 2.0);
  { const u = L.userData.ufl.clone().add(L.position); cable(cables, [u, V(u.x, 1.6, u.z - .6), V(3.1, 1.9, -D / 2 + .6), V(3.1, 1.9, -D / 2 - .1)], '#A9AEB4', .07, 40); }
  return { group: g, parts, cables, senales: [], sensores: { A: s1, B: s2 }, gps: G, alto: 8 };
}

/* ---------- Utilidades comunes a la página y al video ---------- */
/* Da materiales propios a cada pieza para poder resaltarla o atenuarla. */
export function individualizar(kit) {
  const de = (obj, reg) => obj.traverse(o => { if (!o.isMesh) return; const u = m => { let c = reg.get(m); if (!c) { c = m.clone(); c.userData.op = m.opacity; c.userData.tr = m.transparent; reg.set(m, c); } return c; }; o.material = Array.isArray(o.material) ? o.material.map(u) : u(o.material); });
  for (const p of kit.parts) { const r = new Map(); de(p.obj, r); p.mats = [...r.values()]; }
  const r = new Map(); de(kit.cables, r); kit.matsCables = [...r.values()];
  if (kit.gps) { let led; kit.gps.traverse(o => { if (o.isMesh && !Array.isArray(o.material) && o.material.emissiveIntensity > 2) led = o.material; }); kit.led = led; }
}
export function opacidad(mats, k) { for (const m of mats) { const t = k < .995 || m.userData.tr; if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; } m.opacity = m.userData.op * k; if (!m.userData.tr) m.depthWrite = k > .5; } }

/* Figura esquemática de una persona y las ondas de los sensores (no están a escala). */
export function pasoPersona(kit) {
  const g = new THREE.Group(), azul = mat('#0B4FA8', .5, 0, { transparent: true, opacity: 0 });
  const p = new THREE.Group(); add(p, new THREE.CapsuleGeometry(.95, 2.6, 8, 24), azul, 0, 2.3, 0); add(p, new THREE.SphereGeometry(.85, 28, 20), azul, 0, 5.35, 0); g.add(p);
  const ondas = {};
  for (const k of ['A', 'B']) { const c = new THREE.Group(); const m = []; for (let i = 0; i < 4; i++) { const mt = new THREE.MeshBasicMaterial({ color: '#F59E0B', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }); const o = new THREE.Mesh(new THREE.TorusGeometry(1, .05, 8, 48), mt); c.add(o); m.push(o); } const s = kit.sensores[k].getWorldPosition(V(0, 0, 0)); c.position.set(s.x, s.y + 1, s.z + 1.4); g.add(c); ondas[k] = m; }
  const xa = ondas.A[0].parent.position.x, xb = ondas.B[0].parent.position.x, z0 = ondas.A[0].parent.position.z + 5.4;
  /* t: 0 → 1; sentido 1 = entra (A → B), −1 = sale (B → A). Devuelve qué sensores ya detectaron. */
  function set(t, sentido = 1, tiempo = 0) {
    const vis = t > 0 && t < 1, u = sentido > 0 ? t : 1 - t, x = THREE.MathUtils.lerp(xa - 6.5, xb + 6.5, u);
    p.position.set(x, -2.2, z0); p.visible = vis; azul.opacity = vis ? .8 * Math.min(1, t * 8, (1 - t) * 8) : 0;
    const cerca = k => vis ? Math.max(0, 1 - Math.abs(x - (k === 'A' ? xa : xb)) / 2.4) : 0;
    for (const k of ['A', 'B']) ondas[k].forEach((o, i) => { const f = (tiempo * .9 + i / 4) % 1; o.position.z = f * 4.6; o.scale.setScalar(.55 + f * 1.15); o.material.opacity = vis ? (1 - f) * (.28 + .7 * cerca(k)) : 0; o.material.color.set(cerca(k) > .15 ? '#16A34A' : '#F59E0B'); });
    const pa = (xa - (xa - 6.5)) / (xb - xa + 13), pb = 1 - pa; return sentido > 0 ? { A: t > pa, B: t > pb } : { B: t > 1 - pb, A: t > 1 - pa };
  }
  set(0); return { group: g, set };
}
