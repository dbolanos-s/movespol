/* Campus Pulse — mapa 2D (Leaflet + OpenStreetMap) y vista 3D conceptual */
window.MS = window.MS || {};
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
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, bounds: this.bounds.pad(0.08), attribution: '© OpenStreetMap' }).addTo(this.map);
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
      const z = Math.max(15, Math.ceil(this.map.getBoundsZoom(this.bounds, true) * 4) / 4);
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
        if (P.base && !this.o.admin) continue;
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
      if (!this.o.admin) return null;
      if (P.base) return { tag: 'Base' };
      if (!P.subida) return { tag: P.id === 'fcnm' ? 'Solo descenso' : 'Sin abordaje' };
      const n = MS.sim.estimacionParada(P.id).valor;
      return { n, lv: ui.demandLevel(n) };
    }
    stopIcon(P, sel, dim) {
      const cam = this.o.admin && P.cam ? `<span class="cam">${ui.icon('camera')}</span>` : '';
      const nv = this.nivelParada(P);
      let extra = '', cls = '';
      if (nv && nv.tag) { extra = `<span class="stag">${nv.tag}</span>`; cls = ' muted-stop'; }
      else if (nv) { extra = `<span class="cnt" style="background:${nv.lv.color}" title="${nv.lv.gente}">${nv.n}</span>${nv.lv.key === 'lleno' ? `<span class="aglo-tag">Aglomeración</span>` : ''}`; cls = ` lv-${nv.lv.key}`; }
      const name = this.o.admin ? (P.corto || P.nombre) : P.nombre;
      return L.divIcon({ className: '', iconSize: null, html: `<div class="stop-marker${cls}${sel ? ' sel' : ''}${dim ? ' dim' : ''}"><span class="pin">${ui.icon('pin')}</span>${name}${cam}${extra}</div>` });
    }
    busHtml(b, sel, dim) {
      const S = MS.state();
      const c = b.ruta ? S.rutas[b.ruta].color : '#64748B';
      const off = !b.gps;
      const lv = ui.occLevel(b.ocup, b.capacidad);
      const pip = this.o.admin && b.estado === 'recorrido' ? `<span class="occ-pip" style="background:${lv.color}"></span>` : '';
      const placa = this.o.admin ? `<span class="plate">${b.id === 'ROSA' ? 'Rosa' : b.id}</span>` : '';
      return `<div class="bus-marker${sel ? ' sel' : ''}${dim ? ' dim' : ''}${off ? ' off' : ''}" style="--c:${c}"><div class="rot" style="transform:rotate(${Math.round(b.rumbo)}deg)"><span class="arrow"></span><span class="body"></span></div><span class="upright">${ui.icon(off ? 'signalOff' : 'bus')}</span>${pip}${placa}</div>`;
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
        const vis = this.capas.rutas || (selBus && selBus.ruta === id);
        const dim = selBus && selBus.ruta && selBus.ruta !== id;
        const op = !vis ? 0 : dim ? .18 : .9;
        const w = id === 'completa' ? 7 : 3.5;
        l.line.setStyle({ opacity: op, weight: selBus && selBus.ruta === id ? w + 1.5 : w }); l.casing.setStyle({ opacity: vis ? (dim ? .3 : .9) : 0, weight: id === 'completa' ? 11 : 0 });
      }
      for (const [id, m] of Object.entries(this.stopM)) {
        const sel = this.sel.stop === id;
        const nv = this.nivelParada(S.paradas[id]);
        const key = `${sel}|${selBus ? 1 : 0}|${nv && !nv.tag ? nv.n + nv.lv.key : ''}`;
        if (m._k !== key || force) { m.setIcon(this.stopIcon(S.paradas[id], sel, false)); m._k = key; }
      }
      const vis = new Set();
      const sirve = this.filtroParada ? new Set(MS.sim.proximos(this.filtroParada, 10).map(x => x.b.id)) : null;
      if (this.capas.buses) for (const b of S.buses) {
        if (!b.ruta && !this.o.admin) continue;
        if (b.estado === 'fuera') continue;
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
        m.setZIndexOffset(sel ? 2000 : 1000);
      }
      for (const [id, m] of Object.entries(this.busM)) if (!vis.has(id)) { this.g.buses.removeLayer(m); delete this.busM[id]; }
      this.g.halos.clearLayers();
      if (this.capas.concentracion || this.capas.demanda) {
        for (const P of Object.values(S.paradas)) {
          const est = this.capas.demanda && this.horizonte ? MS.sim.pronostico(P.id, this.horizonte) : { valor: MS.sim.estimacionParada(P.id).valor, estimado: false };
          const n = est.valor; if (n <= 0) continue;
          const lv = ui.demandLevel(n);
          const r = 18 + Math.min(60, n * 1.3);
          this.g.halos.addLayer(L.circle(P.ll, { radius: r, stroke: est.estimado, color: lv.color, weight: 2, dashArray: est.estimado ? '6 6' : null, fillColor: lv.color, fillOpacity: est.estimado ? .14 : .28, interactive: false }));
          this.g.halos.addLayer(L.circle(P.ll, { radius: r * .55, stroke: false, fillColor: lv.color, fillOpacity: est.estimado ? .12 : .25, interactive: false }));
          if (this.o.admin) this.g.halos.addLayer(L.marker(P.ll, { interactive: false, icon: L.divIcon({ className: '', iconSize: null, html: `<div style="transform:translate(-50%,18px);background:#fff;border:1px solid #E2E8F0;border-radius:8px;padding:1px 6px;font:700 11px var(--num);color:${lv.color};white-space:nowrap">${est.estimado ? '≈' : ''}${n}</div>` }) }));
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

  /* ---------- Vista 3D conceptual (isométrica) ---------- */
  class Iso3D {
    constructor(el) { this.el = el; this.el.classList.add('iso-wrap'); }
    proj(ll) {
      const c = [-2.1482, -79.9605];
      const x = (ll[1] - c[1]) * 111320 * Math.cos(c[0] * Math.PI / 180);
      const y = -(ll[0] - c[0]) * 110540;
      const k = 0.56;
      return [610 + (x - y) * 0.866 * k, 400 + (x + y) * 0.5 * k];
    }
    box(ll, w, d, h, fill) {
      const [cx, cy] = this.proj(ll);
      const a = [w * .866, w * .5], b = [-d * .866, d * .5];
      const p0 = [cx - (a[0] + b[0]) / 2, cy - (a[1] + b[1]) / 2];
      const P = (i, j, z) => `${(p0[0] + a[0] * i + b[0] * j).toFixed(1)},${(p0[1] + a[1] * i + b[1] * j - z).toFixed(1)}`;
      return `<polygon points="${P(0, 1, 0)} ${P(1, 1, 0)} ${P(1, 1, h)} ${P(0, 1, h)}" fill="${fill[1]}"/>
        <polygon points="${P(1, 0, 0)} ${P(1, 1, 0)} ${P(1, 1, h)} ${P(1, 0, h)}" fill="${fill[2]}"/>
        <polygon points="${P(0, 0, h)} ${P(1, 0, h)} ${P(1, 1, h)} ${P(0, 1, h)}" fill="${fill[0]}" stroke="#CBD5E1" stroke-width=".6"/>`;
    }
    render() {
      const S = MS.state(); if (!S) return;
      const edif = { garita: [26, 18, 14], upc: [24, 20, 18], fcv: [40, 30, 26], rectorado: [50, 36, 34], fcsh: [52, 36, 34], fcnm: [44, 30, 30], fiec: [56, 36, 38], terminal: [38, 26, 18], fadcom: [44, 32, 28] };
      let s = '';
      for (const [ll, r] of [[[-2.1505, -79.9625], 170], [[-2.1455, -79.9595], 120], [[-2.1515, -79.9665], 140]]) { const [x, y] = this.proj(ll); s += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .55}" fill="#DDE7DE" opacity=".8"/>`; }
      const lake = this.proj([-2.14728, -79.96159]); s += `<ellipse cx="${lake[0]}" cy="${lake[1]}" rx="46" ry="22" fill="#D6E6F3"/>`;
      for (const R of Object.values(S.rutas)) {
        const pts = R.coords.map(c => this.proj(c).map(v => v.toFixed(1)).join(',')).join(' ');
        s += `<polyline points="${pts}" fill="none" stroke="#fff" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>`;
        s += `<polyline points="${pts}" fill="none" stroke="${R.color}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" opacity=".9"/>`;
      }
      const items = [];
      for (const P of Object.values(S.paradas)) {
        const [w, d, h] = edif[P.id] || [30, 24, 20];
        const ll = [P.ll[0] + 0.00025, P.ll[1] + 0.00028];
        items.push({ y: this.proj(ll)[1], svg: this.box(ll, w, d, h, ['#F8FAFC', '#E2E8F0', '#CBD5E1']) });
        const [x, y] = this.proj(P.ll);
        const nombre = P.corto || P.nombre;
        if (!P.subida) {
          items.push({ y: y + 1, svg: `<g><circle cx="${x}" cy="${y}" r="5" fill="#94A3B8" stroke="#fff" stroke-width="2"/><g transform="translate(${x + 8},${y - 34})"><rect width="${nombre.length * 7 + 16}" height="22" rx="8" fill="#F8FAFC" stroke="#E2E8F0"/><text x="8" y="15" font-size="11" font-weight="700" fill="#64748B" font-family="Manrope">${nombre}</text></g></g>` });
          continue;
        }
        const est = MS.sim.estimacionParada(P.id).valor; const lv = MS.ui.demandLevel(est);
        const bw = nombre.length * 7 + 36;
        items.push({ y: y + 1, svg: `<g><ellipse cx="${x}" cy="${y}" rx="${10 + Math.min(30, est)}" ry="${(10 + Math.min(30, est)) * .5}" fill="${lv.color}" opacity=".22"/><circle cx="${x}" cy="${y}" r="5" fill="#003B71" stroke="#fff" stroke-width="2"/>
          <g transform="translate(${x + 8},${y - 34})"><rect width="${bw}" height="22" rx="8" fill="#fff" stroke="${lv.key === 'lleno' ? lv.color : '#E2E8F0'}" stroke-width="${lv.key === 'lleno' ? 2 : 1}"/><text x="8" y="15" font-size="11" font-weight="700" fill="#1E293B" font-family="Manrope">${nombre}</text><text x="${bw - 24}" y="15" font-size="11" font-weight="700" fill="${lv.color}" font-family="Space Grotesk">${est}</text></g></g>` });
      }
      for (const b of S.buses) {
        if (!b.ruta || b.estado === 'fuera') continue;
        const [x, y] = this.proj([b.lat, b.lon]);
        const c = S.rutas[b.ruta].color;
        const ang = ((b.rumbo - 45) % 360 + 360) % 360;
        const flip = ang > 90 && ang < 270 ? -1 : 1;
        items.push({ y: y + 2, svg: `<g><g transform="translate(${x},${y - 8}) scale(${flip * 1.7},1.7)"><polygon points="-12,4 6,-6 14,-2 -4,8" fill="#0F172A" opacity=".12" transform="translate(2,6)"/>
          <polygon points="-12,-4 6,-14 14,-10 -4,0" fill="#F1F5F9" stroke="#CBD5E1" stroke-width=".5"/><polygon points="-12,-4 -4,0 -4,8 -12,4" fill="#E2E8F0"/><polygon points="-4,0 14,-10 14,-2 -4,8" fill="#fff" stroke="#CBD5E1" stroke-width=".5"/>
          <polygon points="-2,1 12,-7 12,-4.5 -2,3.5" fill="#22324A"/><polygon points="2,4.6 14,-2.4 14,-0.6 2,6.4" fill="#1F3A6E"/><polygon points="-12,-4 6,-14 7,-13.4 -11,-3.4" fill="${c}"/></g>
          <g transform="translate(${x - 18},${y - 44})"><rect width="36" height="14" rx="4" fill="#0F172A" opacity=".82"/><text x="18" y="10.5" text-anchor="middle" font-size="9" font-weight="700" fill="#fff" font-family="Space Grotesk">${b.id === 'ROSA' ? 'Rosa' : b.id}</text></g></g>` });
      }
      items.sort((a, b) => a.y - b.y).forEach(i => { s += i.svg; });
      this.el.innerHTML = `<svg viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid meet">${s}</svg><div class="iso-tag">Vista 3D esquemática · no a escala</div>`;
    }
  }

  MS.CampusMap = CampusMap;
  MS.Iso3D = Iso3D;
})(window.MS);
