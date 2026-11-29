/* Interfaz del conductor — tablet a bordo (1024 × 600). Sin radio en el flujo normal. */
window.MS = window.MS || {};
(function (MS) {
  const { ui, sim, store } = MS;
  const I = ui.icon;
  const PASOS = ['Asignado', 'Listo', 'En recorrido', 'En parada', 'Finalizado'];

  class DriverApp {
    constructor(root) {
      this.root = root;
      this.busId = '5093';
      this.ruta = null;
      this.iniciado = false;
      this.pantalla = 'ruta';
      this.ajustes = { brillo: true, sonido: true, texto: true };
      this.last = 0;
      root.addEventListener('click', e => this.onClick(e));
      root.addEventListener('change', e => {
        const t = e.target;
        if (t.dataset.r === 'vehiculo') { this.busId = t.value; this.ruta = null; this.render(true); }
        if (t.dataset.r === 'ruta') { this.ruta = t.value; this.render(true); }
      });
      store.subscribe(() => { const n = performance.now(); if (n - this.last > 500 && !MS.hold) this.render(); });
      this.render(true);
    }
    bus() { return MS.state().buses.find(x => x.id === this.busId); }
    onClick(e) {
      const t = e.target.closest('[data-a]'); if (!t) return;
      const a = t.dataset.a;
      if (a === 'nav') { this.pantalla = t.dataset.v; }
      if (a === 'comenzar') { this.iniciado = true; this.pantalla = 'ruta'; }
      if (a === 'cambiar') { this.iniciado = false; this.pantalla = 'ruta'; }
      if (a === 'aceptar') sim.confirmarInstruccion(this.busId);
      if (a === 'incidencia') { const b = this.bus(); MS.state().decisiones.unshift({ t: MS.state().reloj, texto: `${b.nombre} reportó una incidencia desde la cabina`, por: 'Conductor' }); this.reporte = MS.state().reloj; }
      if (a === 'aj') this.ajustes[t.dataset.v] = !this.ajustes[t.dataset.v];
      this.render(true);
    }
    detenido(b) { return b.estado !== 'recorrido' || !!b.fase; }
    paso(b) {
      if (b.estado === 'fuera') return -1;
      if (b.estado === 'disponible') return b.instruccion ? 0 : 4;
      if (b.estado === 'abordaje' || b.estado === 'espera') return 1;
      return b.fase ? 3 : 2;
    }

    render(force) {
      this.last = performance.now();
      const S = MS.state(); if (!S) return;
      const pend = S.buses.find(b => b.instruccion && !b.instruccion.confirmada);
      if (pend && pend.id !== this.busId) { this.busId = pend.id; this.ruta = null; this.iniciado = true; this.pantalla = 'ruta'; }
      if (pend && pend.id === this.busId && !this.iniciado) { this.iniciado = true; this.pantalla = 'ruta'; }
      const act = document.activeElement;
      if (!force && act && this.root.contains(act) && act.tagName === 'SELECT') return;
      const b = this.bus();
      const nav = [['ruta', 'route', 'Ruta'], ['ajustes', 'sliders', 'Ajustes'], ['estado', 'info', 'Estado']];
      let main;
      if (this.pantalla === 'ajustes') main = this.vAjustes(b);
      else if (this.pantalla === 'estado') main = this.vEstado(b);
      else main = this.iniciado ? this.vViaje(b) : this.vSeleccion(b);
      this.root.innerHTML = `<div class="tab ${this.ajustes.texto ? 'big' : ''}">
        <div class="tab-status"><span>${ui.fmtClock(S.reloj)}</span><span class="ics">${I(b.gps ? 'signal' : 'signalOff', 's14')}${I('battery', 's14')}</span></div>
        <div class="tab-body">
          <nav class="tab-rail">${ui.iso(22)}${nav.map(([k, ic, l]) => `<button class="${this.pantalla === k ? 'on' : ''}" data-a="nav" data-v="${k}"><span class="pill">${I(ic)}</span>${l}</button>`).join('')}</nav>
          <section class="tab-main">${main}</section>
        </div>
        ${this.iniciado && this.pantalla === 'ruta' ? this.vInstruccion(b) : ''}
      </div>`;
    }

    vSeleccion(b) {
      const S = MS.state();
      const asignada = b.ruta || (b.instruccion && b.instruccion.ruta) || '';
      const ruta = this.ruta != null ? this.ruta : asignada;
      const expresOk = S.reloj >= S.params.expresInicio && S.reloj <= S.params.expresFin;
      const distinta = ruta !== asignada;
      const puede = b.estado !== 'fuera' && !distinta;
      const opts = S.buses.filter(x => x.placa !== 'Por asociar');
      return `<div class="sel-wrap">
        <h1>Seleccionar ruta</h1>
        <p class="who">Conductor: turno mañana · unidad ${b.id}</p>
        <label class="ofield"><span>Ruta</span><select data-r="ruta">
          <option value="" ${ruta === '' ? 'selected' : ''}>Sin asignación</option>
          <option value="completa" ${ruta === 'completa' ? 'selected' : ''}>Ruta Completa</option>
          <option value="expres" ${ruta === 'expres' ? 'selected' : ''} ${expresOk || asignada === 'expres' ? '' : 'disabled'}>Ruta Exprés (06:45–09:15)</option></select></label>
        <label class="ofield"><span>Vehículo</span><select data-r="vehiculo">${opts.map(x => `<option value="${x.id}" ${x.id === b.id ? 'selected' : ''}>${x.placa}</option>`).join('')}</select></label>
        <button class="pill-btn" data-a="comenzar" ${puede ? '' : 'disabled'}>Comenzar</button>
        <p class="hint">${b.estado === 'fuera' ? 'Esta unidad está fuera de servicio.' : distinta ? `Servicios Generales asignó ${asignada ? S.rutas[asignada].nombre : 'ninguna ruta'} a esta unidad.` : asignada ? 'Ruta asignada por Servicios Generales.' : 'Sin ruta asignada: puedes comenzar y esperar instrucciones.'}</p>
      </div>`;
    }

    vViaje(b) {
      const S = MS.state();
      const R = b.ruta ? S.rutas[b.ruta] : null;
      const c = R ? R.color : '#64748B';
      const p = this.paso(b);
      const stepper = `<div class="stepper">${PASOS.map((l, i) => `<div class="stp ${i < p ? 'done' : ''} ${i === p ? 'cur' : ''}"><i>${i < p ? I('check', 's14') : i + 1}</i>${l}</div>`).join('<span class="ln"></span>')}</div>`;
      const head = `<div class="trip-head"><span class="rchip" style="--c:${c}"><i></i>${R ? R.nombre : 'Sin ruta asignada'}</span><span class="plate-b">${b.placa}</span><button class="txt-btn" data-a="cambiar">Cambiar vehículo</button></div>`;
      if (!R) {
        return `${head}${stepper}<div class="idle-card">${I(b.estado === 'fuera' ? 'x' : 'clock', 's24')}<div><b>${b.estado === 'fuera' ? 'Unidad fuera de servicio' : 'Esperando asignación'}</b><small>${b.donde === 'upc' ? 'En UPC' : 'En Garita'} · las instrucciones aparecen en esta pantalla</small></div></div>`;
      }
      const enGarita = b.estado === 'abordaje' || b.estado === 'espera';
      const sigIdx = enGarita ? 1 : Math.min(b.sigIdx, R.orden.length);
      const sig = R.orden[sigIdx];
      const nombre = b.fase ? S.paradas[b.paradaActual].nombre : enGarita ? 'Garita' : sig ? S.paradas[sig.id].nombre : 'Garita';
      const dist = b.fase || enGarita ? 0 : sig ? Math.max(0, sig.s - b.s) : Math.max(0, R.L - b.s);
      const lbl = b.fase ? 'En parada' : enGarita ? (b.estado === 'abordaje' ? 'Subiendo pasajeros' : 'En cola de salida') : 'Próxima parada';
      const sub = b.fase ? (b.fase === 'descenso' ? 'Bajan pasajeros' : b.fase === 'ascenso' ? 'Suben pasajeros' : 'Puertas') : enGarita ? `Luego: ${S.paradas[R.orden[1].id].nombre}` : ui.fmtDist(dist);
      const lv = ui.occLevel(b.ocup, b.capacidad);
      const cur = enGarita ? 0 : sigIdx;
      const strip = `<div class="strip" style="--c:${c}">${R.orden.map((o, i) => `<div class="s ${i < cur ? 'done' : ''} ${i === cur ? 'next' : ''}"><i></i>${S.paradas[o.id].corto || S.paradas[o.id].nombre}</div>`).join('')}<div class="s ${cur >= R.orden.length ? 'next' : ''}"><i></i>Garita</div></div>`;
      const conf = b.instruccion && b.instruccion.confirmada ? `<div class="ok-banner">${I('check', 's16')}Instrucción aceptada: ${b.instruccion.texto}</div>` : '';
      const rep = this.reporte && MS.state().reloj - this.reporte < 20 ? `<div class="ok-banner">${I('check', 's16')}Incidencia enviada a Servicios Generales</div>` : '';
      return `${head}${stepper}${conf}${rep}
        <div class="trip-grid">
          <div class="card next"><small>${lbl}</small><div class="stop">${nombre}</div><div class="sub">${sub}</div></div>
          <div class="card occ"><small>Ocupación</small><div class="big"><span class="num">${b.ocup}</span><span class="cap">/ ${b.capacidad}</span></div><div class="barw"><i style="width:${Math.min(100, b.ocup / b.capacidad * 100)}%;background:${lv.color}"></i></div><b style="color:${lv.text || lv.color}">${lv.label}</b></div>
        </div>
        ${strip}${this.avisos(b)}`;
    }

    avisos(b) {
      const S = MS.state(); const a = [];
      if (S.congestion) a.push(['alert', 'Congestión en el retorno a Garita', 'Mantén la velocidad segura; los tiempos ya se ajustaron.']);
      if (S.reloj > S.params.expresFin && b.ruta === 'expres') a.push(['info', 'Fin de la Ruta Exprés', 'Termina esta vuelta y dirígete a UPC.']);
      const g = MS.sim.estimacionParada('garita').valor;
      if (g >= S.params.umbrales.aglomeracion) a.push(['users', 'Mucha gente en Garita', `${g} personas en la fila.`]);
      if (!b.gps) a.push(['signalOff', 'GPS sin señal', 'Se conserva la última posición.']);
      return `<div class="avisos"><small>Avisos operativos</small>${a.length ? a.map(([ic, t, d]) => `<div class="av">${I(ic, 's16')}<b>${t}</b><span>${d}</span></div>`).join('') : '<div class="av none">Sin avisos de Servicios Generales</div>'}</div>`;
    }

    vInstruccion(b) {
      const ins = b.instruccion; if (!ins || ins.confirmada) return '';
      const S = MS.state(); const det = this.detenido(b); const col = S.rutas[ins.ruta].color;
      return `<div class="ins-bg"><div class="ins-card">
        <div class="ih"><span class="ii" style="background:${col}1a;color:${col}">${I('bus', 's24')}</span><div><small>Instrucción de Servicios Generales · ${ui.fmtClock(ins.t)}</small><b>${ins.texto}</b></div></div>
        <p>${ins.detalle}</p>
        <div class="state ${det ? 'ok' : 'warn'}">${I(det ? 'check' : 'alert', 's16')}${det ? 'Vehículo detenido: puedes aceptar' : 'Detén el vehículo en un lugar seguro para responder'}</div>
        <div class="acts"><button class="pill-btn ghost" data-a="incidencia" ${det ? '' : 'disabled'}>Reportar incidencia</button><button class="pill-btn" data-a="aceptar" ${det ? '' : 'disabled'}>Aceptar</button></div>
      </div></div>`;
    }

    vAjustes() {
      const row = (k, t, s) => `<div class="set-row"><div><b>${t}</b><small>${s}</small></div><button class="tgl ${this.ajustes[k] ? 'on' : ''}" data-a="aj" data-v="${k}" aria-pressed="${this.ajustes[k]}"><i></i></button></div>`;
      return `<div class="pane"><h1>Ajustes</h1>
        ${row('brillo', 'Brillo automático', 'Se adapta a la luz de la cabina')}
        ${row('sonido', 'Sonido de avisos', 'Un tono corto al llegar una instrucción')}
        ${row('texto', 'Texto grande', 'Para leer de un vistazo')}
        <div class="set-row"><div><b>Vehículo</b><small>${this.bus().placa}</small></div><button class="txt-btn" data-a="cambiar">Cambiar</button></div></div>`;
    }

    vEstado(b) {
      const S = MS.state();
      const row = (ic, t, v, ok) => `<div class="set-row"><div style="display:flex;gap:12px;align-items:center"><span class="st-ic ${ok ? 'ok' : 'bad'}">${I(ic, 's16')}</span><b>${t}</b></div><span class="${ok ? 'okt' : 'badt'}">${v}</span></div>`;
      return `<div class="pane"><h1>Estado</h1>
        ${row(b.gps ? 'signal' : 'signalOff', 'GPS', b.gps ? 'Conectado' : 'Sin señal · última posición guardada', b.gps)}
        ${row('send', 'Conexión con Servicios Generales', 'En línea', true)}
        ${row('door', `Contador de puertas (${b.puertas === 2 ? 'M1 y M2' : 'M1'})`, b.sensor.inconsistencias ? `${b.sensor.inconsistencias} lectura(s) a revisar` : 'Funcionando', !b.sensor.inconsistencias)}
        ${row('clock', 'Última sincronización', ui.fmtClockS(b.ultimaAct), true)}
        <div class="contingencia">${I('info', 's16')}<span>Sin conexión se conserva la última asignación. En una emergencia, detén la unidad y sigue el protocolo de Servicios Generales.</span></div></div>`;
    }
  }
  MS.DriverApp = DriverApp;
})(window.MS);
