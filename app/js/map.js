/* Campus Pulse — mapa del campus (Leaflet + OpenStreetMap) */
window.MS = window.MS || {};
MS.capaBase = function (map, extra) {
  const BASES = {
    osm: { url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', attribution: '© OpenStreetMap' },
    osmfr: { url: 'https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png', attribution: '© OpenStreetMap · OSM France' },
    esri: { url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', attribution: '© Esri · © OpenStreetMap' },
  };
  const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const elegir = location.protocol === 'file:' ? 'esri' : local ? 'osm' : 'osmfr';
  const b = BASES[elegir];
  const capa = L.tileLayer(b.url, Object.assign({ maxZoom: 19, attribution: b.attribution }, extra || {})).addTo(map);
  let fallos = 0;
  capa.on('tileerror', () => { if (elegir !== 'esri' && ++fallos === 3) { capa.setUrl(BASES.esri.url); map.attributionControl.removeAttribution(b.attribution); map.attributionControl.addAttribution(BASES.esri.attribution); } });
  return capa;
};
(function (MS) {
  const { ui } = MS;

  class CampusMap {
    constructor(el, o = {}) {
      this.o = o;
      this.capas = Object.assign({ buses: true, rutas: true, concentracion: false, camaras: false, demanda: false, bici: false }, o.capas || {});
      this.horizonte = 0;
      this.sel = { stop: null, bus: null };
      this.filtroParada = null;
      this.bounds = L.latLngBounds(MS.config.limites);
      this.map = L.map(el, { zoomControl: false, attributionControl: true, center: o.center || MS.config.centro, zoom: o.zoom || MS.config.zoom, minZoom: 15, maxZoom: 19, zoomSnap: 0.25, maxBounds: this.bounds, maxBoundsViscosity: 1 });
      MS.capaBase(this.map, { bounds: this.bounds.pad(0.08) });
      this.map.whenReady(() => this.ajustarMin());
      this.g = { rutas: L.layerGroup().addTo(this.map), halos: L.layerGroup().addTo(this.map), paradas: L.layerGroup().addTo(this.map), cams: L.layerGroup().addTo(this.map), bici: L.layerGroup().addTo(this.map), buses: L.layerGroup().addTo(this.map), me: L.layerGroup().addTo(this.map) };
      this.lines = {}; this.stopM = {}; this.busM = {}; this.halos = {}; this.camM = {}; this.biciM = {};
      this.drawStatic();
      this.map.on('click', () => o.onBlank && o.onBlank());
      this.userMoved = false;
      this.map.on('dragstart', () => { this.userMoved = true; });
      if (window.ResizeObserver) {
        let t; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => { this.map.invalidateSize(); this.ajustarMin(); if (o.fit && !this.userMoved && this.map.getSize().x > 50) this.fit(); }, 80); }).observe(el);
      }
    }
    ajustarMin() {
      const sz = this.map.getSize(); if (sz.x < 50 || sz.y < 50) return;
      const ruta = L.latLngBounds(MS.config.rutas.completa.coords).extend(MS.config.paradas.find(p => p.base).ll);
      const z = Math.max(15, Math.min(Math.ceil(this.map.getBoundsZoom(this.bounds, true) * 4) / 4, Math.floor(this.map.getBoundsZoom(ruta, false, L.point(48, 48)) * 4) / 4));
      this.map.setMinZoom(Math.min(z, 17));
      if (this.map.getZoom() < this.map.getMinZoom()) this.map.setZoom(this.map.getMinZoom(), { animate: false });
    }
    drawStatic() {
      const S = MS.state();
      this.g.rutas.clearLayers(); this.lines = {};
      for (const R of Object.values(S.rutas)) {
        const casing = L.polyline(R.coords, { color: '#fff', weight: 9, opacity: .9, lineJoin: 'round' });
        const line = L.polyline(R.coords, { color: R.color, weight: 5, opacity: .9, lineJoin: 'round', offset: 0 });
        this.lines[R.id] = { casing, line };
        this.g.rutas.addLayer(casing); this.g.rutas.addLayer(line);
      }
      this.lines.expres.line.setStyle({ dashArray: null });
      for (const P of Object.values(S.paradas)) {
        const m = L.marker(P.ll, { icon: this.stopIcon(P, false), riseOnHover: true, zIndexOffset: 500 });
        m.on('click', e => { L.DomEvent.stopPropagation(e); this.o.onStop && this.o.onStop(P.id); });
        this.stopM[P.id] = m; this.g.paradas.addLayer(m);
        if (P.cam) {
          const c = L.marker([P.ll[0] + 0.00022, P.ll[1] - 0.00018], { icon: L.divIcon({ className: '', html: `<div class="cam-marker">${ui.icon('camera')}</div>`, iconSize: [26, 26] }) });
          c.on('click', e => { L.DomEvent.stopPropagation(e); this.o.onCam && this.o.onCam(P.id); });
          this.camM[P.id] = c;
        }
      }
      for (const b of MS.config.bicipol) {
        const m = L.marker(b.ll, { icon: L.divIcon({ className: '', html: `<div class="bici-marker">${ui.icon('bike', 's16')}</div>`, iconSize: [30, 30] }) });
        m.on('click', e => { L.DomEvent.stopPropagation(e); this.o.onBici && this.o.onBici(b.id); });
        this.biciM[b.id] = m;
      }
    }
    nivelParada(P) {
      if (!this.o.admin || !P.subida) return null;
      return ui.demandLevel(MS.sim.estimacionParada(P.id).valor);
    }
    stopIcon(P, sel, dim) {
      const lv = this.nivelParada(P);
      const cls = lv && lv.key === 'lleno' ? ' aglo' : P.base ? ' base' : '';
      const name = P.corto || P.nombre;
      return L.divIcon({ className: '', iconSize: null, html: `<div class="stop-lbl${cls}${sel ? ' sel' : ''}${dim ? ' dim' : ''}"><i class="sign">${P.base ? '<b>P</b>' : ui.icon('bus')}</i><span>${name}</span></div>` });
    }
    busHtml(b, sel, dim) {
      const S = MS.state();
      const c = b.ruta ? S.rutas[b.ruta].color : '#64748B';
      const off = !b.gps;
      const lv = ui.occLevel(b.ocup, b.capacidad);
      const pip = this.o.admin && b.estado === 'recorrido' ? `<span class="occ-pip" style="background:${lv.color}"></span>` : '';
      const placa = this.o.admin ? `<span class="plate">${b.id === 'ROSA' ? 'Rosa' : b.id}</span>` : '';
      const mov = off ? '' : b.estado === 'recorrido' && !b.fase ? ' mov' : b.fase || b.estado === 'abordaje' ? ' parada' : '';
      return `<div class="bus-marker${mov}${sel ? ' sel' : ''}${dim ? ' dim' : ''}${off ? ' off' : ''}" style="--c:${c}"><div class="rot"><span class="bus-top"><i class="ws"></i><i class="ac"></i><i class="rw"></i></span></div>${off ? `<span class="nogps">${ui.icon('signalOff')}</span>` : ''}${pip}${placa}</div>`;
    }
    setCapa(k, v) { this.capas[k] = v; this.update(); }
    select(stop, bus) { this.sel = { stop, bus }; this.update(true); }
    focus(ll, z) { this.map.flyTo(ll, z || this.map.getZoom(), { duration: .4 }); }
    invalidate() { setTimeout(() => { this.map.invalidateSize(); if (this.o.fit && !this._fitted && this.map.getSize().x > 50) { this._fitted = true; this.fit(); } }, 60); }
    fit() { const b = L.latLngBounds(MS.config.rutas.completa.coords).extend(MS.config.paradas.find(p => p.base).ll); this.map.fitBounds(b, { padding: [24, 24], maxZoom: 17, animate: false }); }

    update(force) {
      const S = MS.state(); if (!S) return;
      const selBus = this.sel.bus && S.buses.find(b => b.id === this.sel.bus);
      for (const [id, l] of Object.entries(this.lines)) {
        const vis = (this.capas.rutas && (!this.rutaSel || this.rutaSel === id)) || (selBus && selBus.ruta === id);
        const dim = selBus && selBus.ruta && selBus.ruta !== id;
        const op = !vis ? 0 : dim ? .18 : .9;
        const w = id === 'completa' ? 7 : 3.5;
        l.line.setStyle({ opacity: op, weight: selBus && selBus.ruta === id ? w + 1.5 : w }); l.casing.setStyle({ opacity: vis ? (dim ? .3 : .9) : 0, weight: id === 'completa' ? 11 : 0 });
      }
      for (const [id, m] of Object.entries(this.stopM)) {
        const sel = this.sel.stop === id;
        const nv = this.nivelParada(S.paradas[id]);
        const key = `${sel}|${selBus ? 1 : 0}|${nv ? nv.key : ''}`;
        if (m._k !== key || force) { m.setIcon(this.stopIcon(S.paradas[id], sel, false)); m._k = key; }
      }
      const vis = new Set();
      const sirve = this.filtroParada ? new Set(MS.sim.proximos(this.filtroParada, 10).map(x => x.b.id)) : null;
      if (this.capas.buses) for (const b of S.buses) {
        if (!b.ruta && !this.o.admin) continue;
        if (b.estado === 'fuera') continue;
        if (this.rutaSel && b.ruta !== this.rutaSel) continue;
        if (!this.o.admin && (b.estado === 'disponible')) continue;
        vis.add(b.id);
        const sel = this.sel.bus === b.id;
        const dim = (sirve && !sirve.has(b.id)) || (selBus && !sel);
        let m = this.busM[b.id];
        const html = this.busHtml(b, sel, dim);
        if (!m) {
          m = L.marker([b.lat, b.lon], { icon: L.divIcon({ className: '', html, iconSize: [44, 52], iconAnchor: [22, 26] }), zIndexOffset: 1000 });
          m.on('click', e => { L.DomEvent.stopPropagation(e); this.o.onBus && this.o.onBus(b.id); });
          this.busM[b.id] = m; this.g.buses.addLayer(m);
        }
        m.setLatLng([b.lat, b.lon]);
        if (m._html !== html) { m.setIcon(L.divIcon({ className: '', html, iconSize: [44, 52], iconAnchor: [22, 26] })); m._html = html; }
        const el = m.getElement(); const rot = el && el.querySelector('.rot');
        if (rot) rot.style.transform = `rotate(${Math.round(b.rumbo)}deg)`;
        m.setZIndexOffset(sel ? 2000 : 1000);
      }
      for (const [id, m] of Object.entries(this.busM)) if (!vis.has(id)) { this.g.buses.removeLayer(m); delete this.busM[id]; }
      this.g.halos.clearLayers();
      if (this.capas.concentracion || this.capas.demanda) {
        for (const P of Object.values(S.paradas)) {
          // La concentración proviene solo del conteo de cámaras que envía ESPOL911 (Garita y Terminal).
          if (!P.cam) continue;
          if (!P.cam.online) { this.g.halos.addLayer(L.circle(P.ll, { radius: 34, color: '#94A3B8', weight: 2, dashArray: '4 6', fillColor: '#94A3B8', fillOpacity: .12, interactive: false })); continue; }
          const est = this.capas.demanda && this.horizonte ? MS.sim.pronostico(P.id, this.horizonte) : { valor: MS.sim.estimacionParada(P.id).valor, estimado: false };
          const n = est.valor; if (n <= 0) continue;
          const lv = ui.demandLevel(n);
          const r = 70 + Math.min(150, n * 2.6); // círculos visibles a la escala del campus
          this.g.halos.addLayer(L.circle(P.ll, { radius: r, stroke: est.estimado, color: lv.color, weight: 2, dashArray: est.estimado ? '6 6' : null, fillColor: lv.color, fillOpacity: est.estimado ? .16 : .34, interactive: false }));
          this.g.halos.addLayer(L.circle(P.ll, { radius: r * .55, stroke: false, fillColor: lv.color, fillOpacity: est.estimado ? .14 : .4, interactive: false }));
        }
      }
      for (const [id, m] of Object.entries(this.camM)) {
        const on = this.capas.camaras;
        if (on && !this.g.cams.hasLayer(m)) this.g.cams.addLayer(m);
        if (!on && this.g.cams.hasLayer(m)) this.g.cams.removeLayer(m);
        const off = !S.paradas[id].cam.online;
        const html = `<div class="cam-marker${off ? ' off' : ''}">${ui.icon('camera')}</div>`;
        if (m._html !== html) { m.setIcon(L.divIcon({ className: '', html, iconSize: [26, 26] })); m._html = html; }
      }
      for (const m of Object.values(this.biciM)) { if (this.capas.bici && !this.g.bici.hasLayer(m)) this.g.bici.addLayer(m); if (!this.capas.bici && this.g.bici.hasLayer(m)) this.g.bici.removeLayer(m); }
      if (this.o.me) {
        const E = S.estudiante;
        if (E.permiso) {
          if (!this.meM) { this.meM = L.marker(E.ubicacion, { icon: L.divIcon({ className: '', html: '<div class="me-marker"></div>', iconSize: [18, 18] }), interactive: false, zIndexOffset: 900 }); this.g.me.addLayer(this.meM); }
          this.meM.setLatLng(E.ubicacion);
        } else if (this.meM) { this.g.me.removeLayer(this.meM); this.meM = null; }
      }
    }
  }

  MS.CampusMap = CampusMap;
})(window.MS);
