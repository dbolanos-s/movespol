/* Luz, entorno y render comunes a la página y al video. */
import * as THREE from 'three';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';

export function crearEscena(canvas, { ancho, alto, dpr = 1, sombra = 2048, conservar = false }) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: conservar });
  r.setPixelRatio(dpr); r.setSize(ancho, alto, false);
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = .82;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const s = new THREE.Scene(), pm = new THREE.PMREMGenerator(r);
  s.environment = pm.fromScene(new RoomEnvironment(r), .04).texture; pm.dispose();
  const l = new THREE.DirectionalLight('#FFFFFF', 2.3); l.position.set(7, 24, 13); l.castShadow = true;
  l.shadow.mapSize.set(sombra, sombra); Object.assign(l.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 80 });
  l.shadow.bias = -.0006; l.shadow.normalBias = .03; s.add(l);
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.ShadowMaterial({ color: '#0B2A4A', opacity: .22 }));
  piso.rotation.x = -Math.PI / 2; piso.position.y = -2.72; piso.receiveShadow = true; s.add(piso);
  const cam = new THREE.PerspectiveCamera(30, ancho / alto, .5, 300);
  return { r, s, cam, piso, l };
}
