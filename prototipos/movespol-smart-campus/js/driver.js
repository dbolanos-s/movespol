/* Interfaz del conductor — pantalla horizontal, alto contraste, mínima interacción */
window.MS = window.MS || {};
(function (MS) {
  const { ui, sim, store, geo } = MS;
  const I = ui.icon;

  class DriverApp {
    constructor(root) {
      this.root = root;
      this.busId = 'U01';
      this.auto = true;
      this.last = 0;
      root.addEventListener('click', e => this.onClick(e));
      root.addEventListener('change', e => { if (e.target.dataset.r === 'unidad') { this.busId = e.target.value; this.auto = false; this.render(); } });
      store.subscribe(() => { const n = performance.now(); if (n - this.last > 500 && !MS.hold) this.render(); });
      this.render();
    }
    onClick(e) {
      const t = e.target.closest('[data-a]'); if (!t) return;
      if (t.dataset.a === 'confirmar') { sim.confirmarInstruccion(this.busId); this.render(); }
    }
    detenido(b) { return b.estado !== 'recorrido' || !!b.fase; }
    render() {
      this.last = performance.now();
      const S = MS.state(); if (!S) return;
      // seguir automáticamente a la unidad con instrucción pendiente
      if (this.auto) { const p = S.buses.find(b => b.instruccion && !b.instruccion.confirmada); if (p) this.busId = p.id; }
      const b = S.buses.find(x => x.id === this.busId);
      const sel = document.activeElement && this.root.contains(document.activeElement) && document.activeElement.tagName === 'SELECT';
      if (sel) return;
      const R = b.ruta ? S.rutas[b.ruta] : null;
      const c = R ? R.color : '#64748B';
      const lv = ui.occLevel(b.ocup, b.capacidad);
      const espacios = Math.max(0, b.capacidad - b.ocup);
      const top = `<div class="drv-top">
        <span class="rt"><i style="background:${c}"></i>${R ? R.nombre : 'Sin ruta asignada'}</span>
        <div class="right">
          <select data-r="unidad" aria-label="Unidad">${S.buses.map(x => `<option value="${x.id}" ${x.id === b.id ? 'selected' : ''}>${x.nombre}</option>`).join('')}</select>
          <span class="gps ${b.gps ? '' : 'off'}">${I(b.gps ? 'signal' : 'signalOff', 's16')}GPS ${b.gps ? 'activo' : 'sin señal'}</span>
          <span class="num" style="color:#fff;font-size:18px">${ui.fmtClock(S.reloj)}</span>
        </div></div>`;
      let mid, strip = '';
      if (!R || b.estado === 'disponible' || b.estado === 'fuera') {
        mid = `<div class="drv-idle" style="grid-column:1/-1"><div><div style="font-size:40px;font-weight:800;color:#fff">${b.estado === 'fuera' ? 'Fuera de servicio' : 'Unidad disponible'}</div><div style="margin-top:10px;font-size:18px">${b.donde === 'upc' ? 'En UPC' : 'En Garita'} · esperando instrucciones de Servicios Generales</div></div></div>`;
      } else {
        const enGarita = b.estado === 'abordaje' || b.estado === 'espera';
        const sigIdx = enGarita ? 1 : Math.min(b.sigIdx, R.orden.length);
        const sig = R.orden[sigIdx];
        const sigNombre = b.fase ? S.paradas[b.paradaActual].nombre : sig ? S.paradas[sig.id].nombre : 'Garita';
        const dist = b.fase ? 0 : sig ? Math.max(0, sig.s - b.s) : Math.max(0, R.L - b.s);
        const label = b.fase ? 'En parada' : enGarita ? (b.estado === 'abordaje' ? 'En abordaje · Garita' : 'En espera · Garita') : 'Próxima parada';
        mid = `<div class="drv-next"><small>${label}</small><div class="stop">${enGarita ? 'Garita' : sigNombre}</div>
            <div class="dist">${enGarita ? `Luego: ${S.paradas[R.orden[1].id].nombre}` : b.fase ? (b.fase === 'descenso' ? 'Descenso de pasajeros' : b.fase === 'ascenso' ? 'Ascenso de pasajeros' : 'Puertas') : ui.fmtDist(dist)}</div>
            <div class="dir">${I('nav', 's24')}${enGarita ? 'Salida hacia el circuito' : 'Circuito → retorno a Garita'}</div></div>
          <div class="drv-occ"><div class="lbl">Ocupación actual</div><div class="big">${b.ocup}<span style="font-size:26px;color:#94A3B8"> / ${b.capacidad}</span></div>
            <div class="barw"><i style="width:${Math.min(100, b.ocup / b.capacidad * 100)}%;background:${lv.color}"></i></div>
            <div style="display:flex;justify-content:space-between;font-size:20px"><span style="color:${lv.color};font-weight:800">${lv.label}</span><span><b class="num" style="font-size:28px">${espacios}</b> <span style="color:#94A3B8">espacios</span></span></div></div>`;
        const cur = enGarita ? 0 : sigIdx;
        strip = `<div class="drv-strip" style="--c:${c}">${R.orden.map((o, i) => `<div class="st ${i < cur ? 'done' : ''} ${i === cur ? 'next' : ''}"><i></i>${S.paradas[o.id].nombre}</div>`).join('')}<div class="st ${cur >= R.orden.length ? 'next' : ''}"><i></i>Garita</div></div>`;
      }
      let msg = '';
      const ins = b.instruccion;
      if (ins && !ins.confirmada) {
        const det = this.detenido(b);
        msg = `<div class="drv-msg"><span class="mi" style="background:${S.rutas[ins.ruta].color}1f;color:${S.rutas[ins.ruta].color}">${I('bus', 's24')}</span>
          <div style="flex:1"><b>${ins.texto}</b><small>${ins.detalle}</small><div style="font-size:13px;color:${det ? 'var(--ok)' : 'var(--alta)'};margin-top:6px;font-weight:700">${det ? 'Unidad detenida: puedes confirmar' : 'Confirma cuando la unidad esté detenida en condiciones seguras · radio institucional disponible'}</div></div>
          <button class="btn btn-primary" style="font-size:18px;padding:16px 22px" data-a="confirmar" ${det ? '' : 'disabled'}>Confirmar</button></div>`;
      }
      const instr = ins && ins.confirmada ? `<div class="drv-instr"><small>Instrucción de Servicios Generales</small>${ins.texto} · confirmada</div>` : '';
      this.root.innerHTML = `<div class="drv">${top}<div class="drv-mid">${mid}</div>${strip || '<div class="drv-strip"></div>'}${msg}${instr}</div>`;
    }
  }
  MS.DriverApp = DriverApp;
})(window.MS);
