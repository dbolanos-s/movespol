/* MoveSpol Control — Servicios Generales: Centro de operaciones, Flota y rutas, Reportes, Configuración. */
window.MS = window.MS || {};
(function (MS) {
  const { ui, sim, store } = MS;
  const I = ui.icon;
  const MODS = [['ops', 'grid', 'Centro de operaciones'], ['flota', 'bus', 'Flota y rutas'], ['reportes', 'chart', 'Reportes'], ['config', 'sliders', 'Configuración']];
  const ESTADOS = { recorrido: 'En recorrido', abordaje: 'En abordaje', espera: 'En espera', disponible: 'Disponible', retornando: 'Retornando', fuera: 'Fuera de servicio' };
  const NIVEL = { crit: ['var(--lleno)', 'rgba(220,38,38,.1)', 'alert'], adv: ['var(--alta)', 'rgba(249,115,22,.12)', 'alert'], info: ['var(--azul-2)', 'rgba(0,92,169,.1)', 'info'] };

  const estadoBus = b => b.rutaPendiente ? 'retornando' : b.estado;

  class AdminApp {
    constructor(root) {
      this.root = root;
      this.mod = 'ops';
      this.collapsed = false;
      this.sel = null;          // {t:'stop'|'bus', id}
      this.layersOpen = false;
      this.wide = false;
      this.drawer = null;       // 'asistente' | 'alertas'
      this.modal = null;        // {t, ...}
      this.chat = [];
      this.fleetView = 'cards';
      this.filtros = { q: '', ruta: '', estado: '', puertas: '' };
      this.rep = { franja: 'dia', ruta: '' };
      this.demo = false;
      this.camDet = true;
      this.openRec = null;
      this.last = 0;
      this.build();
      store.subscribe(() => this.tick());
      store.events.addEventListener('alerta', () => this.flashBell());
    }
    S() { return MS.state(); }

    build() {
      this.root.innerHTML = `<div class="adm">
        <aside class="adm-side" data-r="side"></aside>
        <div class="adm-main">
          <header class="adm-head" data-r="head"></header>
          <div class="adm-body" data-r="body">
            <section data-r="ops" style="height:100%"></section>
            <section data-r="other" class="hidden"></section>
          </div>
        </div>
        <div data-r="drawer"></div>
        <button class="fab-ai" data-a="asistente">${I('sparkles', 's16')}Asistente</button>
        <div data-r="modal"></div>
        <div class="adm-login" data-r="login">
          <div class="box">
            ${ui.logo(64)}
            <h2>Centro de control de movilidad</h2>
            <p>Servicios Generales · Campus Gustavo Galindo</p>
            <button class="btn btn-primary btn-block" data-a="ingresar">Ingresar con cuenta institucional</button>
            <small>Acceso de prueba</small>
          </div>
        </div>
      </div>`;
      this.$ = s => this.root.querySelector(`[data-r=${s}]`);
      this.root.addEventListener('click', e => this.onClick(e));
      this.root.addEventListener('change', e => this.onChange(e));
      this.root.addEventListener('input', e => this.onInput(e));
      this.root.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.r === 'ask') this.ask(e.target.value); });
      this.buildOps();
      this.renderSide(); this.renderHead();
      this.render(true);
    }

    /* ---------------- Estructura ---------------- */
    renderSide() {
      this.$('side').className = 'adm-side' + (this.collapsed ? ' collapsed' : '');
      this.$('side').innerHTML = `<div class="side-brand">${ui.iso(26)}${this.collapsed ? '' : '<span><b>MoveSpol</b><small>Servicios Generales</small></span>'}</div>
        ${MODS.map(([k, ic, l]) => `<button class="nav-it ${this.mod === k ? 'on' : ''}" data-a="mod" data-v="${k}" title="${l}">${I(ic)}<span class="lbl">${l}</span></button>`).join('')}
        <div class="spacer"></div>
        <button class="nav-it" data-a="colapsar" title="${this.collapsed ? 'Expandir menú' : 'Contraer menú'}">${I(this.collapsed ? 'right' : 'left')}<span class="lbl">Contraer menú</span></button>`;
    }
    renderHead() {
      const S = this.S();
      const t = MODS.find(m => m[0] === this.mod)[2];
      const warn = S.alertas.some(a => !a.cerrada && !a.atendida && a.nivel === 'crit');
      const pend = S.alertas.filter(a => !a.cerrada && !a.atendida).length;
      this.$('head').innerHTML = `<div><h1>${t}</h1><div class="campus">Campus Gustavo Galindo · ESPOL</div></div>
        <div class="right">
          ${S.velocidad !== 1 ? `<span class="chip sim">Modo acelerado ${S.velocidad}x</span>` : ''}
          ${!S.corriendo ? '<span class="chip neutral">Simulación en pausa</span>' : ''}
          ${sim.enPlanEntrada(S.reloj) ? '<span class="chip neutral">Entrada: Completa y Exprés alternadas</span>' : ''}
          <span class="mode-chip" title="Servicios Generales revisa y aprueba cada reasignación">${I('user', 's14')}Analista en turno</span>
          <span class="sys-status ${warn ? 'warn' : ''}"><i></i>${warn ? 'Atención requerida' : 'Sistema operativo'}</span>
          <span class="time" data-r="clock">${ui.fmtClock(S.reloj)}</span>
          <button class="icon-btn" data-a="alertas" aria-label="Notificaciones" data-r="bell">${I('bell')}${pend ? '<span class="badge-dot"></span>' : ''}</button>
          <span class="avatar" title="Servicios Generales">SG</span>
        </div>`;
    }
    flashBell() { const b = this.$('bell'); if (b) { b.classList.remove('flash'); void b.offsetWidth; b.classList.add('flash'); } }

    /* ---------------- Centro de operaciones ---------------- */
    buildOps() {
      this.$('ops').innerHTML = `
        <div class="kpis" data-r="kpis"></div>
        <div class="ops" data-r="opsgrid">
          <div class="map-card">
            <div class="lmap" data-r="lmap"></div>
            <div data-r="caso"></div>
            <div class="map-tools">
              <div><button class="icon-btn" data-a="capas" title="Capas">${I('layers')}</button><div data-r="layers"></div></div>
            </div>
            <div class="map-tools-r">
              <button class="icon-btn" data-a="zoom" data-v="1" title="Acercar">${I('plus')}</button>
              <button class="icon-btn" data-a="zoom" data-v="-1" title="Alejar">${I('minus')}</button>
              <button class="icon-btn" data-a="ancho" title="Ampliar mapa">${I('swap')}</button>
            </div>
            <div class="map-legend"><div class="row"><span class="line" style="background:#005CA9"></span>Ruta Completa</div><div class="row"><span class="line" style="background:#D62828"></span>Ruta Exprés · 06:45–09:15</div>
              <div class="row" style="margin-top:4px;gap:8px">Personas esperando: <span class="lg-dot" style="background:#16A34A"></span>poca <span class="lg-dot" style="background:#EAB308"></span>varias <span class="lg-dot" style="background:#F97316"></span>mucha <span class="lg-dot" style="background:#DC2626"></span>aglomeración</div></div>
          </div>
          <aside class="ctx" data-r="ctx"></aside>
        </div>`;
      this.map = new MS.CampusMap(this.$('lmap'), {
        admin: true, fit: true, zoom: 16, center: [-2.1483, -79.9620],
        onStop: id => this.select('stop', id), onBus: id => this.select('bus', id), onCam: id => this.openModal({ t: 'cam', id }),
        onBlank: () => { if (this.sel) { this.sel = null; this.map.select(null, null); this.render(true); } },
      });
      this.map.invalidate();
    }
    select(t, id) {
      this.sel = { t, id };
      this.map.select(t === 'stop' ? id : null, t === 'bus' ? id : null);
      if (this.wide) this.toggleWide();
      this.render(true);
    }
    toggleWide() { this.wide = !this.wide; this.$('opsgrid').classList.toggle('wide', this.wide); this.map.invalidate(); }

    renderLayers() {
      const c = this.map.capas;
      const box = this.$('layers');
      if (!this.layersOpen) { box.innerHTML = ''; return; }
      const row = (k, l, ic) => `<label><input type="checkbox" data-capa="${k}" ${c[k] ? 'checked' : ''}/>${I(ic, 's16')}${l}</label>`;
      box.innerHTML = `<div class="layers-pop fade-in" style="margin-top:8px">
        ${row('buses', 'Buses', 'bus')}${row('rutas', 'Rutas', 'route')}${row('concentracion', 'Concentración de estudiantes', 'heat')}
        <div class="muted" style="font-size:11px;padding:0 0 4px 34px">Conteo de cámaras · procesado en ESPOL911</div>
        ${c.concentracion ? `<label style="padding-left:34px"><input type="checkbox" data-capa="demanda" ${c.demanda ? 'checked' : ''}/>Proyección</label>
          ${c.demanda ? `<div class="forecast-sel"><div class="seg2">${[[0, 'Ahora'], [5, '5 min'], [15, '15 min'], [30, '30 min']].map(([v, l]) => `<button class="${this.map.horizonte === v ? 'on' : ''}" data-a="horizonte" data-v="${v}">${l}</button>`).join('')}</div>
          <div class="muted" style="font-size:11px;margin-top:6px">Contorno discontinuo = proyección a partir del conteo. Confianza ${this.map.horizonte <= 5 ? 'alta' : this.map.horizonte <= 15 ? 'media' : 'baja'}.</div></div>` : ''}` : ''}
        ${row('camaras', 'Puntos de conteo (Garita · Terminal)', 'camera')}
      </div>`;
    }

    renderKpis() {
      const k = sim.kpis();
      const S = this.S();
      const card = (ic, l, v, s) => `<div class="kpi"><div class="kh"><span class="ki">${I(ic, 's16')}</span>${l}</div><div class="kv2">${v}</div><div class="ks">${s}</div></div>`;
      const totalCap = S.buses.filter(b => b.estado === 'recorrido').reduce((a, b) => a + b.capacidad, 0);
      this.$('kpis').innerHTML =
        card('bus', 'Buses activos', k.activos, `de ${k.total} unidades operativas`) +
        card('users', 'Estudiantes esperando', k.esperando, 'estimado en todas las paradas') +
        card('clock', 'Tiempo promedio de espera', k.espera == null ? '—' : `${Math.round(k.espera / 60)}<span style="font-size:18px"> min</span>`, 'hasta el primer bus con espacio') +
        card('chart', 'Ocupación promedio', `${Math.round(k.ocup * 100)}<span style="font-size:18px">%</span>`, `buses en recorrido · ${totalCap} plazas`);
    }

    renderCtx() {
      const S = this.S();
      const box = this.$('ctx'); const st = box.querySelector('.ctx-body') ? box.querySelector('.ctx-body').scrollTop : 0;
      let html = '';
      if (!this.sel) html = this.ctxDefault();
      else if (this.sel.t === 'stop') html = this.ctxStop(this.sel.id);
      else html = this.ctxBus(this.sel.id);
      box.innerHTML = html;
      const b = box.querySelector('.ctx-body'); if (b) b.scrollTop = st;
    }

    alertRow(a, compact) {
      const S = this.S(); const [c, bg, ic] = NIVEL[a.nivel] || NIVEL.info;
      return `<div class="alert-row"><span class="ai" style="background:${bg};color:${c}">${I(ic, 's16')}</span><div class="grow"><b>${a.titulo}</b><small>${a.detalle} · ${ui.ago(S.reloj, a.t)}</small>
        <div class="acts">${a.stopId ? `<button class="btn btn-sm btn-secondary" data-a="sel" data-t="stop" data-v="${a.stopId}">Ver</button>` : a.busId ? `<button class="btn btn-sm btn-secondary" data-a="sel" data-t="bus" data-v="${a.busId}">Ver</button>` : ''}<button class="btn btn-sm btn-ghost" data-a="atender" data-v="${a.key}">Marcar atendida</button></div></div></div>`;
    }
    recCard(r) {
      const S = this.S();
      const open = this.openRec === r.id;
      return `<div class="rec"><div class="rh"><span class="smart" style="padding:0;border:0;background:none;margin:0"><span class="si">${I('sparkles', 's16')}</span></span><div style="flex:1"><b>${r.titulo}</b><p>${r.texto}</p></div></div>
        ${open ? `<div class="just">${r.porque ? `<div class="porque"><b>Por qué se propone</b>${r.porque}</div>` : ''}<b style="font-size:12px">Datos considerados</b><ul style="margin:4px 0 0;padding-left:16px">${r.just.map(j => `<li>${j}</li>`).join('')}</ul></div>` : ''}
        ${r.estado === 'aplicada' ? this.resultado(r) :
        `<div class="acts"><button class="btn btn-sm btn-secondary" data-a="just" data-v="${r.id}">${open ? 'Ocultar justificación' : 'Ver justificación'}</button><button class="btn btn-sm btn-secondary" data-a="whatif" data-v="${r.id}">Simular impacto</button><button class="btn btn-sm btn-primary" data-a="aplicar" data-v="${r.id}">Aplicar</button><button class="btn btn-sm btn-ghost" data-a="descartar" data-v="${r.id}">Descartar</button></div>`}</div>`;
    }

    /* Resultado de una decisión autorizada: qué cambió y qué falta. */
    confirmada(r) {
      const S = this.S(); const b = S.buses.find(x => x.id === r.busId);
      return !!b && S.decisiones.some(d => d.por === 'Unidad' && d.t >= (r.tApl || 0) && d.texto.startsWith(b.nombre + ' recibió'));
    }
    resultado(r) {
      const S = this.S(); const b = S.buses.find(x => x.id === r.busId); if (!b) return '';
      const R = S.rutas[r.ruta]; const conf = this.confirmada(r);
      const fila = (ok, t, d) => `<div class="res-row ${ok ? 'ok' : 'pend'}"><i>${I(ok ? 'check' : 'clock', 's14')}</i><div><b>${t}</b><small>${d}</small></div></div>`;
      return `<div class="res-list">
        ${fila(true, 'Decisión autorizada', `${b.nombre} → ${R.nombre}${r.tipo === 'asignar' && r.stopId === 'garita' ? ' · fila de salida de Garita' : r.tipo === 'reasignar' ? ' · se aplica al llegar a Garita' : ''}`)}
        ${fila(conf, 'Instrucción a la unidad', conf ? 'Recibida por la unidad' : 'Enviando a la unidad…')}
        ${fila(true, 'Operación actualizada', `Registrada en el Centro de Control · ${ui.fmtClock(r.tApl || r.t)}${r.por ? ` · ${r.por}` : ''}`)}
        <div class="acts" style="margin-top:8px"><button class="btn btn-sm btn-ghost" data-a="alertas">Ver registro</button></div></div>`;
    }

    /* Caso guiado «Pedro»: los pasos se derivan del estado real de la simulación. */
    casoRec() {
      const S = this.S(); if (!S.caso) return null;
      return S.recs.find(r => r.stopId === 'garita' && r.t >= S.caso.t0 && (r.estado === 'nueva' || r.estado === 'aplicada')) || null;
    }
    iniciarCaso() {
      sim.casoPedro();
      this.mod = 'ops'; this.drawer = null; this.modal = null; this.openRec = null;
      if (this.wide) this.toggleWide();
      this.renderSide(); this.renderDrawer(); this.renderModal();
      this.select('stop', 'garita');
      this.map.userMoved = true; this.map.focus(this.S().paradas.garita.ll, 16);
    }
    renderCaso() {
      const box = this.$('caso'); const S = this.S();
      if (!box) return;
      if (!S.caso || this.mod !== 'ops') { box.innerHTML = ''; return; }
      const r = this.casoRec(); const b = r && S.buses.find(x => x.id === r.busId);
      const conf = r && r.estado === 'aplicada' && this.confirmada(r);
      const paso = !r ? 0 : r.estado === 'nueva' ? (this.modal && this.modal.t === 'whatif' ? 1 : 0) : (conf ? 3 : 2);
      const est = sim.estimacionParada('garita').valor, w = r ? sim.whatIf(r) : null;
      let msg, act = '';
      if (paso === 0) {
        msg = `<b>La demanda aumenta. ¿Tenemos suficiente capacidad para atenderla?</b><span>${est} personas en la fila de Garita${w ? ` y ~${w.esperando - est} más en 15 min · ${w.actual.espacios} espacios en los buses de ese lapso` : ''}</span>`;
        act = r ? `<button class="btn btn-sm btn-secondary" data-a="just" data-v="${r.id}">${this.openRec === r.id ? 'Ocultar justificación' : 'Ver justificación'}</button><button class="btn btn-sm btn-primary" data-a="whatif" data-v="${r.id}">Simular impacto</button>` : '<span class="muted" style="font-size:12px">Sin recomendación: la capacidad prevista alcanza.</span>';
      } else if (paso === 1) msg = '<b>Compara la situación actual con la propuesta antes de decidir.</b><span>La operación no cambia hasta que autorices.</span>';
      else if (paso === 2) {
        msg = `<b>Decisión autorizada: ${b.nombre} → ${S.rutas[r.ruta].nombre}.</b><span>Enviando la instrucción a la unidad…</span>`;
      } else msg = `<b>${b.nombre} recibió la instrucción.</b><span>La operación y la app del estudiante ya están actualizadas.</span>`;
      const pasos = ['Identificar demanda', 'Simular impacto', 'Autorizar decisión', 'Instrucción a la unidad'];
      const hecho = i => i < paso || (i === 3 && conf);
      box.innerHTML = `<div class="caso-bar">
        <div class="ct"><span class="tag-sim">Caso Pedro · simulación 08:30</span>
          <div class="steps">${pasos.map((l, i) => `<span class="${hecho(i) ? 'done' : ''} ${i === paso && !hecho(i) ? 'cur' : ''}"><i>${hecho(i) ? I('check', 's14') : i + 1}</i>${l}</span>`).join('')}</div>
          <button class="cb" data-a="casoPedro" title="Reiniciar el caso">${I('reset', 's14')}Reiniciar</button><button class="cb" data-a="casoSalir" title="Salir del caso">${I('x', 's14')}</button></div>
        <div class="cm"><div class="tx">${msg}</div><div class="acts">${act}</div></div></div>`;
    }

    ctxDefault() {
      const S = this.S();
      const prio = Object.values(S.paradas).map(p => ({ p, e: sim.estimacionParada(p.id).valor })).sort((a, b) => b.e - a.e).slice(0, 4);
      const alertas = S.alertas.filter(a => !a.cerrada && !a.atendida).sort((a, b) => ({ crit: 0, adv: 1, info: 2 }[a.nivel] - { crit: 0, adv: 1, info: 2 }[b.nivel])).slice(0, 3);
      const recs = S.recs.filter(r => r.estado === 'nueva' || r.estado === 'aplicada').slice(0, 2);
      return `<div class="ctx-head"><div style="flex:1"><h3>Atención prioritaria</h3></div></div>
        <div class="ctx-body">
          <div class="sec-label" style="margin-top:0">Paradas prioritarias</div>
          ${prio.map(({ p, e }) => { const lv = ui.demandLevel(e); const pr = sim.proximos(p.id, 1)[0];
            return `<button class="prio" data-a="sel" data-t="stop" data-v="${p.id}"><span class="lv" style="background:${lv.color}"></span><span class="grow"><b>${p.nombre}</b><small>${pr ? `Próximo bus ${ui.fmtEta(pr.eta).v} ${ui.fmtEta(pr.eta).u}` : 'Sin buses próximos'}</small></span><span style="text-align:right"><b class="num" style="font-size:22px">${e}</b><small style="display:block">esperando</small></span></button>`; }).join('')}
          ${recs.length ? `<div class="sec-label">Recomendaciones</div>${recs.map(r => this.recCard(r)).join('')}` : ''}
          <div class="sec-label">Alertas importantes <button class="btn-ghost" style="font-size:12px;font-weight:700" data-a="alertas">Ver todas</button></div>
          ${alertas.length ? alertas.map(a => this.alertRow(a)).join('') : '<div class="muted" style="font-size:13px">Sin alertas activas.</div>'}
        </div>`;
    }

    ctxStop(id) {
      const S = this.S(); const P = S.paradas[id];
      const est = sim.estimacionParada(id); const lv = ui.demandLevel(est.valor);
      const prox = sim.proximos(id, 4);
      const cap15 = sim.capacidadEn(id, 900);
      const fc = [5, 15, 30].map(m => ({ m, ...sim.pronostico(id, m) }));
      const rec = S.recs.find(r => r.stopId === id && (r.estado === 'nueva' || r.estado === 'aplicada'));
      const primero = prox[0];
      const head = `<div class="ctx-head"><div style="flex:1"><h3>${P.nombre}</h3><small>${P.nota}${P.aprox ? ' · ubicación aproximada' : ''}${P.cam ? ` · conteo de cámara ${P.cam.online ? 'recibiendo datos' : 'sin datos recientes'}` : ''}</small></div><button class="icon-btn" style="box-shadow:none" data-a="desel" aria-label="Cerrar">${I('x', 's16')}</button></div>`;
      if (!P.subida) {
        const enRuta = S.buses.filter(b => b.ruta && S.rutas[b.ruta].paradas.includes(id) && b.estado === 'recorrido');
        const bajan = enRuta.reduce((a, b) => a + (b.abordo[id] || 0), 0);
        return `${head}<div class="ctx-body"><div class="note" style="margin-top:0">${P.base ? 'Base operativa: aquí se estacionan las unidades disponibles. No es una parada de abordaje.' : 'Parada de descenso: la app no permite esperar aquí para subir.'}</div>
          ${P.base ? `<div class="sec-label">Unidades en UPC</div>${S.buses.filter(b => !b.ruta && b.donde === 'upc').map(b => `<button class="prio" data-a="unidad" data-v="${b.id}"><span class="lv" style="background:${b.estado === 'fuera' ? '#94A3B8' : '#16A34A'}"></span><span class="grow"><b>${b.nombre}</b><small>${ESTADOS[b.estado]}</small></span></button>`).join('')}` :
          `<div class="mini-stat"><div><small>Pasajeros que bajarán aquí</small><b>${bajan}</b><small>buses en recorrido</small></div><div><small>Próximo bus</small><b>${primero ? ui.fmtEta(primero.eta).v : '—'}</b><small>${primero ? ui.fmtEta(primero.eta).u : ''}</small></div></div>`}</div>`;
      }
      return `${head}
        <div class="ctx-body">
          ${lv.key === 'lleno' ? `<div class="aglo-banner">${I('alert', 's16')}Aglomeración en ${P.corto || P.nombre}</div>` : ''}
          ${(a => a ? `<div class="cap-alert">${I('alert', 's16')}<div><b>${a.titulo}</b><small>${a.detalle} · estimado por el simulador</small></div></div>` : '')(S.alertas.find(x => x.key === 'cap:' + id && !x.cerrada && !x.atendida))}
          <div class="mini-stat">
            <div><small>Personas esperando</small><b>${est.valor}</b><small>${est.fuente}</small></div>
            <div><small>Concentración</small><b class="t" style="color:${lv.text || lv.color}">${lv.gente}</b></div>
            <div><small>Próximo bus</small><b>${primero ? ui.fmtEta(primero.eta).v : '—'}</b><small>${primero ? `${ui.fmtEta(primero.eta).u} · ${S.rutas[primero.b.ruta].corto}` : 'sin buses'}</small></div>
            <div><small>Capacidad disponible (15 min)</small><b>${cap15}</b><small>espacios estimados</small></div>
          </div>
          <div class="sec-label" style="margin-top:0">Demand Forecast <span class="tag-sim">ESTIMADO</span></div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:12px">${fc.map(f => `<div style="border:1px dashed var(--borde);border-radius:12px;padding:8px 10px"><small class="muted" style="font-size:11px">En ${f.m} min</small><div class="num" style="font-size:20px;font-weight:600;color:${ui.demandLevel(f.valor).text || ui.demandLevel(f.valor).color}">≈${f.valor}</div><small class="muted" style="font-size:10px">confianza ${f.confianza.toLowerCase()}</small></div>`).join('')}</div>
          ${rec ? this.recCard(rec) : ''}
          <div class="sec-label">Próximos buses</div>
          ${prox.length ? prox.map(x => `<button class="prio" data-a="sel" data-t="bus" data-v="${x.b.id}"><span class="lv" style="background:${S.rutas[x.b.ruta].color}"></span><span class="grow"><b>${x.b.nombre} · ${S.rutas[x.b.ruta].corto}</b><small>${sim.espaciosAlLlegar(x.b, id)} espacios al llegar</small></span><span class="num" style="font-size:20px;font-weight:600">${ui.fmtEta(x.eta).v}<small style="font-size:11px;font-family:Manrope"> ${ui.fmtEta(x.eta).u}</small></span></button>`).join('') : '<div class="muted" style="font-size:13px">Ningún bus se dirige a esta parada.</div>'}
          <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
            ${P.cam ? `<button class="btn btn-secondary btn-sm" data-a="cam" data-v="${id}">${I('camera', 's16')}Ver cámara</button>` : ''}
            ${id === 'garita' ? `<button class="btn btn-secondary btn-sm" data-a="garita">${I('users', 's16')}Ver abordaje</button>` : ''}
            <button class="btn btn-ghost btn-sm" data-a="asignarAqui" data-v="${id}">${I('plus', 's16')}Asignar unidad</button>
          </div>
        </div>`;
    }

    ctxBus(id) {
      const S = this.S(); const b = S.buses.find(x => x.id === id); if (!b) return this.ctxDefault();
      const R = b.ruta ? S.rutas[b.ruta] : null;
      const sig = R && b.estado === 'recorrido' ? R.orden[Math.min(b.sigIdx, R.orden.length - 1)] : null;
      const e = estadoBus(b);
      return `<div class="ctx-head"><div style="flex:1"><h3>${b.nombre}</h3><small>${R ? R.nombre : 'Sin ruta asignada'} · ${b.puertas} puerta${b.puertas > 1 ? 's' : ''}</small></div><button class="icon-btn" style="box-shadow:none" data-a="desel" aria-label="Cerrar">${I('x', 's16')}</button></div>
        <div class="ctx-body">
          <div class="ctx-bus">${ui.fleetSvg(b)}</div>
          <div class="occ-box" style="margin-top:0">${ui.busTop(b.ocup, b.capacidad, 52)}<div style="flex:1"><small class="muted" style="font-weight:700">Ocupación estimada</small><div class="big">${b.ocup}<span style="font-size:15px;color:var(--txt-2)"> / ${b.capacidad}</span></div>${ui.occChip(b.ocup, b.capacidad)}</div></div>
          <div class="kv">
            <div><small>Tipo</small><b>${{ urbano: 'Bus urbano', coach: 'Bus tipo coach', buseta: 'Buseta' }[b.clase]}</b></div>
            <div><small>Estado</small><b>${ESTADOS[e]}</b></div>
            <div><small>Próxima parada</small><b>${sig ? S.paradas[sig.id].nombre : b.estado === 'recorrido' ? 'Garita' : '—'}</b></div>
            <div><small>GPS</small><b style="color:${b.gps ? 'var(--ok)' : 'var(--lleno)'}">${b.gps ? 'Conectado' : 'Sin señal'}</b></div>
          </div>
          ${b.nota ? `<div class="note" style="margin-top:4px">${b.nota}</div>` : ''}${b.aviso ? `<div class="note" style="margin-top:4px">${b.aviso}</div>` : ''}
          ${b.instruccion ? `<div class="note" style="border:1px solid rgba(0,59,113,.2)"><b>${b.instruccion.texto}</b><br>${b.instruccion.confirmada ? 'Recibida por la unidad' : 'Enviando a la unidad…'}</div>` : ''}
          <div style="display:flex;gap:8px;margin-top:12px"><button class="btn btn-primary btn-sm" data-a="unidad" data-v="${b.id}">Ver detalle</button><button class="btn btn-secondary btn-sm" data-a="reasignar" data-v="${b.id}">Reasignar</button></div>
        </div>`;
    }

    /* ---------------- Flota y rutas ---------------- */
    renderFlota() {
      const S = this.S(); const f = this.filtros;
      const cnt = fn => S.buses.filter(fn).length;
      let list = S.buses.filter(b => (!f.q || b.nombre.toLowerCase().includes(f.q.toLowerCase()) || b.id.toLowerCase().includes(f.q.toLowerCase()))
        && (!f.ruta || b.ruta === f.ruta) && (!f.estado || estadoBus(b) === f.estado) && (!f.puertas || String(b.puertas) === f.puertas));
      const C = this.conductores(); const condN = b => { const c = C.find(x => x.bus && x.bus.id === b.id); return c ? c.nombre : '<span class="muted">Sin conductor asignado</span>'; };
      const cards = list.map(b => {
        const R = b.ruta ? S.rutas[b.ruta] : null; const lv = ui.occLevel(b.ocup, b.capacidad);
        return `<button class="fcard" data-a="unidad" data-v="${b.id}">
          <div class="img">${ui.fleetSvg(b)}</div>
          <div class="fh"><b>${b.nombre}</b><span class="chip ${b.estado === 'fuera' ? 'neutral' : b.estado === 'disponible' ? 'neutral' : 'ok'}">${ESTADOS[estadoBus(b)]}</span></div>
          <div class="muted" style="font-size:11px;margin-top:-4px">${b.verif}</div>
          <div style="font-size:12px;display:flex;align-items:center;gap:6px">${I('user', 's14')}${condN(b)}</div>
          <div class="meta">${R ? `<span class="chip ${R.id}">${R.nombre}</span>` : `<span class="chip neutral">${b.donde === 'upc' ? 'En UPC' : 'Sin ruta'}</span>`}<span class="chip neutral">${I('door', 's14')}${b.puertas} puerta${b.puertas > 1 ? 's' : ''}</span><span class="chip neutral" title="${b.ref}">Cupo ${b.capacidad}</span></div>
          <div style="display:flex;justify-content:space-between;font-size:12px" class="muted"><span>Ocupación</span><span class="num" style="color:var(--txt);font-weight:600">${b.ocup}/${b.capacidad}</span></div>
          <div class="bar"><i style="width:${Math.min(100, b.ocup / b.capacidad * 100)}%;background:${lv.color}"></i></div>
        </button>`;
      }).join('');
      const table = `<table class="tbl"><thead><tr><th>Unidad</th><th>Ruta</th><th>Estado</th><th>Puertas</th><th>Capacidad</th><th>Ocupación</th><th>GPS</th></tr></thead><tbody>
        ${list.map(b => `<tr class="clickable" data-a="unidad" data-v="${b.id}"><td><b>${b.nombre}</b></td><td>${b.ruta ? `<span class="chip ${b.ruta}">${S.rutas[b.ruta].corto}</span>` : '—'}</td><td>${ESTADOS[estadoBus(b)]}</td><td>${b.puertas}</td><td class="num">${b.capacidad}</td><td>${ui.occChip(b.ocup, b.capacidad)} <span class="num muted">${b.ocup}</span></td><td>${b.gps ? '<span style="color:var(--ok)">●</span> OK' : '<span style="color:var(--lleno)">●</span> Sin señal'}</td></tr>`).join('')}</tbody></table>`;
      const rutas = Object.values(S.rutas).map(R => {
        const u = S.buses.filter(b => b.ruta === R.id && b.estado !== 'fuera' && b.estado !== 'disponible');
        const ciclo = sim.cicloS(R.id);
        const dem = R.paradas.reduce((a, id) => a + sim.estimacionParada(id).valor, 0);
        const oc = u.length ? u.reduce((a, b) => a + b.ocup / b.capacidad, 0) / u.length : 0;
        const enHorario = R.id === 'completa' || (S.reloj >= S.params.expresInicio && S.reloj <= S.params.expresFin);
        return `<div class="route-card"><div class="rh"><span class="route-dot ${R.id}" style="width:14px;height:14px"></span><b>${R.nombre}</b><span class="chip ${u.length ? 'ok' : 'neutral'}" style="margin-left:auto">${u.length ? 'Operando' : enHorario ? 'Sin unidades' : 'Fuera de horario'}</span></div>
          <div class="muted" style="font-size:12px;margin:-6px 0 10px">${R.paradas.map(id => S.paradas[id].nombre).join(' → ')} → Garita · ${(R.L / 1000).toFixed(1)} km${R.id === 'expres' ? ` · ${ui.fmtClock(S.params.expresInicio)}–${ui.fmtClock(S.params.expresFin)}` : ''}</div>
          <div class="stats"><div><small>Unidades asignadas</small><b>${u.length}</b></div><div><small>Ciclo estimado</small><b>${Math.round(ciclo / 60)} min</b></div><div><small>Frecuencia efectiva</small><b>${u.length ? Math.round(ciclo / u.length / 60) + ' min' : '—'}</b></div><div><small>Demanda (esperando)</small><b>${dem}</b></div><div><small>Ocupación media</small><b>${Math.round(oc * 100)}%</b></div><div><small>Unidades</small><b style="font-size:13px;font-family:Manrope">${u.map(b => b.id).join(', ') || '—'}</b></div></div>
          <div style="margin-top:10px;display:flex;gap:8px"><button class="btn btn-sm btn-secondary" data-a="reasignar" data-ruta="${R.id}">${I('swap', 's16')}Asignar o reasignar</button></div></div>`;
      }).join('');
      return `<div class="summary-row">
          <div><small>${I('bus', 's14')}Unidades activas</small><b>${cnt(b => b.ruta && b.estado !== 'disponible' && b.estado !== 'fuera')}</b></div>
          <div><small>${I('check', 's14')}Disponibles</small><b>${cnt(b => b.estado === 'disponible')}</b></div>
          <div><small><span class="route-dot completa"></span>Ruta Completa</small><b>${cnt(b => b.ruta === 'completa' && b.estado !== 'disponible')}</b></div>
          <div><small><span class="route-dot expres"></span>Ruta Exprés</small><b>${cnt(b => b.ruta === 'expres' && b.estado !== 'disponible')}</b></div>
          <div><small>${I('x', 's14')}Fuera de servicio</small><b>${cnt(b => b.estado === 'fuera')}</b></div>
        </div>
        <div class="cond-strip" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 14px"><b style="font-size:13px;margin-right:4px">Conductores</b>
          ${C.map(c => { const col = { disponible: 'var(--ok)', turno: '#2563EB', descanso: '#94A3B8' }[c.disp]; return `<span class="chip neutral" style="gap:6px"><i style="width:8px;height:8px;border-radius:50%;background:${col};display:inline-block"></i>${c.nombre} · ${{ disponible: 'Disponible', turno: 'En turno' + (c.bus ? ' (' + c.bus.id + ')' : ''), descanso: 'En descanso' }[c.disp]}</span>`; }).join('')}
        </div>
        <div class="toolbar">
          <input data-f="q" placeholder="Buscar unidad" value="${ui.esc(f.q)}" style="width:200px"/>
          <select data-f="ruta"><option value="">Todas las rutas</option><option value="completa" ${f.ruta === 'completa' ? 'selected' : ''}>Ruta Completa</option><option value="expres" ${f.ruta === 'expres' ? 'selected' : ''}>Ruta Exprés</option></select>
          <select data-f="estado"><option value="">Todos los estados</option>${Object.entries(ESTADOS).map(([k, v]) => `<option value="${k}" ${f.estado === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
          <select data-f="puertas"><option value="">Puertas</option><option value="1" ${f.puertas === '1' ? 'selected' : ''}>1 puerta</option><option value="2" ${f.puertas === '2' ? 'selected' : ''}>2 puertas</option></select>
          <div class="seg2" style="margin-left:auto;box-shadow:none"><button class="${this.fleetView === 'cards' ? 'on' : ''}" data-a="fv" data-v="cards">${I('grid', 's16')}</button><button class="${this.fleetView === 'table' ? 'on' : ''}" data-a="fv" data-v="table">${I('table', 's16')}</button></div>
        </div>
        ${this.fleetView === 'cards' ? `<div class="fleet-grid">${cards}</div>` : table}
        <div class="sec-label" style="font-size:14px;margin-top:22px">Gestión de recorridos</div>
        <div class="routes">${rutas}</div>`;
    }

    /* ---------------- Reportes (datos simulados) ---------------- */
    renderReportes() {
      const S = this.S();
      let seed = 42 + (this.rep.franja === 'manana' ? 1 : this.rep.franja === 'tarde' ? 2 : 0) + (this.rep.ruta === 'expres' ? 5 : this.rep.ruta === 'completa' ? 9 : 0);
      const r = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
      const horas = this.rep.franja === 'manana' ? [6, 7, 8, 9, 10, 11] : this.rep.franja === 'tarde' ? [12, 13, 14, 15, 16, 17] : [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
      const espera = horas.map(h => ({ l: h + 'h', v: 2 + (h === 7 || h === 8 ? 7 : h === 15 || h === 16 ? 8 : 2) * (0.7 + r() * .5) }));
      const dem = Object.values(S.paradas).map(p => ({ l: p.nombre, v: Math.round((p.id === 'garita' ? 420 : p.id === 'fcsh' || p.id === 'terminal' ? 260 : 90) * (0.7 + r() * .6)) })).sort((a, b) => b.v - a.v);
      const st = p => { const bs = S.buses.filter(b => b.puertas === p && b.stats.paradas > 0); const n = bs.reduce((a, b) => a + b.stats.paradas, 0); return n >= 8 ? bs.reduce((a, b) => a + b.stats.permanencia, 0) / n : null; };
      const p1 = st(1), p2 = st(2);
      const puertas = [{ l: 'Ascenso por persona (s)', a: S.params.ascensoPorPersonaS[1], b: S.params.ascensoPorPersonaS[2] }, { l: 'Descenso por persona (s)', a: S.params.descensoPorPersonaS[1], b: S.params.descensoPorPersonaS[2] }, { l: 'Permanencia media en parada (s)', a: p1 != null ? +p1.toFixed(0) : 41, b: p2 != null ? +p2.toFixed(0) : 31 }];
      const ciclos = Object.values(S.rutas).filter(R => !this.rep.ruta || R.id === this.rep.ruta).map(R => ({ l: R.nombre, v: Math.round(sim.cicloS(R.id) / 60), c: R.color }));
      const kp = (l, v, s) => `<div class="kpi"><div class="kh">${l}</div><div class="kv2">${v}</div><div class="ks">${s}</div></div>`;
      const avgEsp = espera.reduce((a, x) => a + x.v, 0) / espera.length;
      return `<div class="toolbar"><input type="date" value="2026-11-27"/>
        <select data-rep="franja"><option value="dia" ${this.rep.franja === 'dia' ? 'selected' : ''}>Todo el día</option><option value="manana" ${this.rep.franja === 'manana' ? 'selected' : ''}>Mañana (06–12)</option><option value="tarde" ${this.rep.franja === 'tarde' ? 'selected' : ''}>Tarde (12–18)</option></select>
        <select data-rep="ruta"><option value="">Todas las rutas</option><option value="completa" ${this.rep.ruta === 'completa' ? 'selected' : ''}>Ruta Completa</option><option value="expres" ${this.rep.ruta === 'expres' ? 'selected' : ''}>Ruta Exprés</option></select>
        <span class="chip sim" style="margin-left:auto">${I('info', 's14')}Resultados simulados · no son datos institucionales</span></div>
        <div class="rep-kpis">${kp('Tiempo promedio de espera', `${avgEsp.toFixed(1)}<span style="font-size:16px"> min</span>`, 'simulado')}${kp('Duración de recorrido', `${ciclos[0] ? ciclos[0].v : '—'}<span style="font-size:16px"> min</span>`, ciclos[0] ? ciclos[0].l : '')}${kp('Frecuencia efectiva', `${Math.round(sim.cicloS('completa') / 60 / 4)}<span style="font-size:16px"> min</span>`, 'Ruta Completa con 4 unidades')}${kp('Ocupación promedio', `${Math.round(58 + r() * 12)}<span style="font-size:16px">%</span>`, 'simulado')}</div>
        <div class="rep-grid">
          <div class="rep-card"><h4>Tiempo promedio de espera por hora</h4><div class="sub">Minutos · picos de ingreso y salida</div><div class="chart">${this.lineChart(espera)}</div></div>
          <div class="rep-card"><h4>Demanda por parada</h4><div class="sub">Personas registradas en la jornada</div><div class="chart">${this.barChart(dem, '#003B71')}</div></div>
          <div class="rep-card"><h4>Rendimiento por ruta</h4><div class="sub">Duración estimada del ciclo (min)</div><div class="chart">${this.barChart(ciclos.map(c => ({ l: c.l, v: c.v, c: c.c })))}</div></div>
          <div class="rep-card"><h4>Buses de una y dos puertas</h4><div class="sub">Tiempos por persona y permanencia en parada${p1 != null || p2 != null ? ' (simulación)' : ''}</div><div class="chart">${this.pairChart(puertas)}</div></div>
        </div>`;
    }
    barChart(d, color) {
      const W = 520, H = 220, m = { l: 90, r: 40, t: 8, b: 8 }; const max = Math.max(...d.map(x => x.v)) || 1; const bh = (H - m.t - m.b) / d.length;
      return `<svg viewBox="0 0 ${W} ${H}">${d.map((x, i) => { const w = (W - m.l - m.r) * x.v / max; const y = m.t + i * bh; return `<text x="${m.l - 8}" y="${y + bh / 2 + 4}" text-anchor="end">${x.l}</text><rect x="${m.l}" y="${y + bh * .18}" width="${w}" height="${bh * .64}" rx="5" fill="${x.c || color}" opacity=".9"/><text x="${m.l + w + 6}" y="${y + bh / 2 + 4}" style="font-family:Space Grotesk;fill:#1E293B;font-weight:600">${x.v}</text>`; }).join('')}</svg>`;
    }
    lineChart(d) {
      const W = 520, H = 220, m = { l: 30, r: 10, t: 14, b: 24 }; const max = Math.max(...d.map(x => x.v)) * 1.15;
      const X = i => m.l + i * (W - m.l - m.r) / (d.length - 1), Y = v => H - m.b - v / max * (H - m.t - m.b);
      const pts = d.map((x, i) => `${X(i)},${Y(x.v)}`).join(' ');
      return `<svg viewBox="0 0 ${W} ${H}">${[0, .5, 1].map(f => `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(max * f / 1.15)}" y2="${Y(max * f / 1.15)}" stroke="#E2E8F0"/><text x="${m.l - 6}" y="${Y(max * f / 1.15) + 4}" text-anchor="end">${(max * f / 1.15).toFixed(0)}</text>`).join('')}
        <polygon points="${X(0)},${H - m.b} ${pts} ${X(d.length - 1)},${H - m.b}" fill="#005CA9" opacity=".08"/><polyline points="${pts}" fill="none" stroke="#005CA9" stroke-width="2.5" stroke-linejoin="round"/>
        ${d.map((x, i) => `<circle cx="${X(i)}" cy="${Y(x.v)}" r="3" fill="#fff" stroke="#005CA9" stroke-width="2"/><text x="${X(i)}" y="${H - 6}" text-anchor="middle">${x.l}</text>`).join('')}</svg>`;
    }
    pairChart(d) {
      const W = 520, H = 220; const max = Math.max(...d.flatMap(x => [x.a, x.b])) * 1.1; const rowH = 62;
      return `<svg viewBox="0 0 ${W} ${H}"><circle cx="300" cy="8" r="5" fill="#94A3B8"/><text x="310" y="12">1 puerta</text><circle cx="380" cy="8" r="5" fill="#003B71"/><text x="390" y="12">2 puertas</text>
        ${d.map((x, i) => { const y = 30 + i * rowH; const w = v => (W - 40) * v / max; return `<text x="0" y="${y + 6}" style="fill:#1E293B;font-weight:600">${x.l}</text><rect x="0" y="${y + 12}" width="${w(x.a)}" height="14" rx="4" fill="#94A3B8"/><text x="${w(x.a) + 6}" y="${y + 24}" style="font-family:Space Grotesk">${x.a}</text><rect x="0" y="${y + 30}" width="${w(x.b)}" height="14" rx="4" fill="#003B71"/><text x="${w(x.b) + 6}" y="${y + 42}" style="font-family:Space Grotesk">${x.b}</text>`; }).join('')}</svg>`;
    }

    /* ---------------- Configuración ---------------- */
    renderConfig() {
      const S = this.S(), p = S.params;
      const num = (path, l, step = 1, extra = '') => `<label class="field"><span>${l}</span><input type="number" step="${step}" data-p="${path}" value="${path.split('.').reduce((o, k) => o[k], p)}" ${extra}/></label>`;
      const time = (path, l) => `<label class="field"><span>${l}</span><input type="time" data-pt="${path}" value="${ui.fmtClock(p[path])}"/></label>`;
      const acc = (ic, t, body, open) => `<details class="acc" ${open ? 'open' : ''}><summary>${I(ic)}${t}<span class="chev">${I('right', 's16')}</span></summary>${body}</details>`;
      return `<div class="cfg">
        ${acc('clock', 'Horarios operativos', `<div class="fields">${time('expresInicio', 'Inicio Ruta Exprés')}${time('expresFin', 'Fin Ruta Exprés')}<div class="muted" style="font-size:12px;grid-column:1/-1">Después del cierre, las unidades Exprés terminan su vuelta y pasan a UPC.</div></div>`, true)}
        ${acc('bus', 'Capacidades de buses', `<div class="fields">${S.buses.map(b => `<label class="field"><span>${b.nombre} · ${b.puertas} puerta${b.puertas > 1 ? 's' : ''} · ${b.ref}</span><input type="number" min="1" data-cap="${b.id}" value="${b.capacidad}"/></label>`).join('')}</div>`)}
        ${acc('route', 'Configuración de recorridos', `<div style="padding-bottom:16px;font-size:13px">${Object.values(S.rutas).map(R => `<div style="margin-bottom:8px"><b style="color:${R.color}">${R.nombre}</b> · ${(R.L / 1000).toFixed(2)} km · ${R.paradas.map(id => S.paradas[id].nombre).join(' → ')}</div>`).join('')}<div class="note">${MS.config.fuente}.</div></div>`)}
        ${acc('users', 'Umbrales de demanda', `<div class="fields">${num('umbrales.moderada', 'Demanda moderada desde (personas)')}${num('umbrales.alta', 'Demanda alta desde')}${num('umbrales.aglomeracion', 'Aglomeración desde')}</div>`)}
        ${acc('bell', 'Preferencias de alertas', `<div class="fields">${num('esperaMaxMin', 'Fin automático de sesión de espera (min)')}${num('radioValidacionM', 'Radio de validación GPS (m)')}</div>`)}
        ${acc('flag', 'Cobertura mínima', `<div class="fields">${num('coberturaMinCompleta', 'Unidades mínimas en Ruta Completa')}</div>`)}
        ${acc('cpu', 'Parámetros de simulación', `<div class="fields">${num('velocidadKmh', 'Velocidad media (km/h)')}${num('tiempoPuertasS', 'Apertura y cierre de puertas (s)')}${num('ascensoPorPersonaS.1', 'Ascenso por persona · 1 puerta (s)', .1)}${num('ascensoPorPersonaS.2', 'Ascenso por persona · 2 puertas (s)', .1)}${num('descensoPorPersonaS.1', 'Descenso por persona · 1 puerta (s)', .1)}${num('descensoPorPersonaS.2', 'Descenso por persona · 2 puertas (s)', .1)}${num('revisionAbiertoS', 'Revisión en Garita · carné abierto (s)', .5)}${num('revisionAbrirS', 'Revisión en Garita · debe abrirse (s)', .5)}${num('pctAbierto', 'Proporción con carné abierto (0–1)', .05)}${num('salidaMaxEsperaMin', 'Salida por excepción tras (min)')}${num('esperaParadaEstimadaS', 'Permanencia estimada por parada (s)')}${num('factorDemanda', 'Factor de demanda', .1)}</div>`)}
        <label class="list-item" style="cursor:pointer"><span class="li-ic">${I('play')}</span><span class="grow"><b>Controles de demostración</b><small>Velocidad, escenarios y eventos de prueba</small></span><input type="checkbox" data-a="demoToggle" ${this.demo ? 'checked' : ''}/></label>
        ${this.demo ? MS.demoPanelHtml() : ''}
      </div>`;
    }

    _dk() { const k = this._shown === this.drawer ? "" : " enter"; this._shown = this.drawer; return k; }
    /* ---------------- Drawer: asistente / alertas ---------------- */
    renderDrawer() {
      const box = this.$('drawer');
      if (!this.drawer) { box.innerHTML = ''; this._shown = null; return; }
      const S = this.S();
      if (this.drawer === 'alertas') {
        const act = S.alertas.filter(a => !a.cerrada && !a.atendida);
        const hist = S.alertas.filter(a => a.cerrada || a.atendida).slice(0, 8);
        box.innerHTML = `<div class="drawer${this._dk()}"><div class="dh">${I('bell')}<b style="flex:1">Alertas operativas</b><button class="icon-btn" style="box-shadow:none" data-a="cerrarDrawer">${I('x', 's16')}</button></div>
          <div class="db">${act.length ? act.map(a => this.alertRow(a)).join('') : '<div class="muted">Sin alertas activas.</div>'}
          ${hist.length ? `<div class="sec-label">Atendidas o resueltas</div>${hist.map(a => `<div class="alert-row" style="opacity:.6"><span class="ai" style="background:#F1F5F9">${I('check', 's16')}</span><div class="grow"><b>${a.titulo}</b><small>${a.atendida ? 'Atendida' : 'Resuelta'} · ${ui.fmtClock(a.tCierre || a.t)}</small></div></div>`).join('')}` : ''}
          ${S.decisiones.length ? `<div class="sec-label">Registro de decisiones</div>${S.decisiones.slice(0, 8).map(d => `<div style="font-size:12px;padding:6px 0;border-bottom:1px dashed var(--borde)"><span class="num muted">${ui.fmtClock(d.t)}</span> · ${d.texto} <span class="muted">(${d.por})</span></div>`).join('')}` : ''}</div></div>`;
        return;
      }
      const recs = S.recs.filter(r => r.estado === 'nueva' || r.estado === 'aplicada').slice(0, 3);
      const db = box.querySelector('.db'); const st = db ? db.scrollTop : null;
      box.innerHTML = `<div class="drawer${this._dk()}"><div class="dh"><span class="si" style="width:32px;height:32px;border-radius:10px;background:var(--azul);color:#fff;display:grid;place-items:center">${I('sparkles', 's16')}</span><div style="flex:1"><b>Asistente operativo</b><div class="muted" style="font-size:12px">Nada se aplica sin tu aprobación</div></div><button class="icon-btn" style="box-shadow:none" data-a="cerrarDrawer">${I('x', 's16')}</button></div>
        <div class="db">
          ${recs.length ? `<div class="sec-label" style="margin-top:0">Recomendaciones activas</div>${recs.map(r => this.recCard(r)).join('')}` : '<div class="muted" style="font-size:13px;margin-bottom:12px">No hay recomendaciones activas en este momento.</div>'}
          <div class="sec-label">Consultas rápidas</div>
          <div class="qchips">${['¿Dónde hay mayor demanda?', '¿Qué buses están disponibles?', '¿Conviene activar la Ruta Exprés?', '¿Qué parada podría presentar aglomeración?', '¿Qué unidades de dos puertas están disponibles?', '¿Qué ruta presenta retrasos?'].map(q => `<button data-a="q" data-v="${q}">${q}</button>`).join('')}</div>
          ${this.chat.map(m => `<div class="msg ${m.r}">${m.t}</div>`).join('')}
        </div>
        <div class="df"><input data-r="ask" placeholder="Pregunta sobre la operación…"/><button class="btn btn-primary btn-sm" data-a="send">${I('send', 's16')}</button></div></div>`;
      const nd = box.querySelector('.db'); if (nd) nd.scrollTop = st != null && !this._scrollEnd ? st : nd.scrollHeight; this._scrollEnd = false;
    }

    ask(q) {
      if (!q || !q.trim()) return;
      const S = this.S(); const n = q.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      let a;
      const est = Object.values(S.paradas).map(p => ({ p, e: sim.estimacionParada(p.id).valor })).sort((x, y) => y.e - x.e);
      const disp = sim.candidatos();
      if (n.includes('dos puertas') || n.includes('2 puertas')) {
        const d2 = disp.filter(b => b.puertas === 2);
        a = d2.length ? `Unidades de dos puertas disponibles: <b>${d2.map(b => `${b.nombre} (cap. ${b.capacidad})`).join(', ')}</b>.` : 'No hay unidades de dos puertas disponibles en este momento.';
      } else if (n.includes('mayor demanda') || n.includes('demanda')) {
        a = `Mayor demanda: <b>${est[0].p.nombre}</b> con ${est[0].e} personas, seguida de ${est[1].p.nombre} (${est[1].e}) y ${est[2].p.nombre} (${est[2].e}). Fuente: ${sim.estimacionParada(est[0].p.id).fuente}.`;
      } else if (n.includes('disponible')) {
        a = disp.length ? `Disponibles: <b>${disp.map(b => `${b.nombre} (${b.puertas}p, cap. ${b.capacidad})`).join(', ')}</b>.` : 'No hay unidades disponibles; todas están en operación o fuera de servicio.';
      } else if (n.includes('expres')) {
        const sector = ['fiec', 'fcsh'].reduce((x, id) => x + sim.estimacionParada(id).valor, 0);
        const enH = S.reloj >= S.params.expresInicio && S.reloj <= S.params.expresFin;
        const activos = S.buses.filter(b => b.ruta === 'expres' && b.estado !== 'disponible').length;
        a = `Sector Gimnasio Bienestar/FCSH: <b>${sector}</b> personas esperando. Ruta Exprés ${enH ? 'dentro' : 'fuera'} de su horario (${ui.fmtClock(S.params.expresInicio)}–${ui.fmtClock(S.params.expresFin)}) con ${activos} unidad(es). ` +
          (sector >= S.params.umbrales.alta ? (disp.length ? `Conviene activarla con ${disp[0].nombre}${enH ? '' : ' como excepción autorizada'}. Usa "Simular impacto" antes de aplicar.` : 'Convendría activarla, pero no hay unidades disponibles.') : 'Con la demanda actual no es necesario activarla.');
      } else if (n.includes('aglomer')) {
        const f = Object.values(S.paradas).map(p => ({ p, f: sim.pronostico(p.id, 15) })).sort((x, y) => y.f.valor - x.f.valor)[0];
        a = `En 15 min, <b>${f.p.nombre}</b> podría tener ~${f.f.valor} personas sin espacio (estimado, confianza ${f.f.confianza.toLowerCase()}). ${f.f.valor >= S.params.umbrales.aglomeracion ? 'Riesgo de aglomeración.' : f.f.valor >= S.params.umbrales.alta ? 'Demanda alta prevista.' : 'Sin aglomeración prevista.'}`;
      } else if (n.includes('retras')) {
        a = S.congestion ? 'Hay <b>retraso en el tramo de retorno a Garita</b> en ambas rutas por congestión. Los ETA ya incluyen la reducción de velocidad.' : 'No se detectan retrasos significativos en las rutas.';
      } else a = 'Puedo responder sobre demanda, unidades disponibles, Ruta Exprés, aglomeraciones y retrasos.';
      this.chat.push({ r: 'user', t: ui.esc(q) }, { r: 'bot', t: a });
      this._scrollEnd = true;
      const i = this.$('drawer').querySelector('[data-r=ask]'); if (i) i.value = '';
      this.renderDrawer();
    }

    /* ---------------- Modales ---------------- */
    openModal(m) { this.modal = m; this.renderModal(); this.renderCaso(); }
    renderModal() {
      const box = this.$('modal');
      if (!this.modal) { box.innerHTML = ''; return; }
      const S = this.S(); const m = this.modal;
      let inner = '';
      if (m.t === 'cam') inner = this.modalCam(m.id);
      else if (m.t === 'garita') inner = this.modalGarita();
      else if (m.t === 'whatif') inner = this.modalWhatIf(m.id);
      else if (m.t === 'unidad') inner = this.modalUnidad(m.id);
      else if (m.t === 'reasignar') inner = this.modalReasignar(m);
      const prev = box.querySelector('.modal'); const st = prev ? prev.scrollTop : 0;
      const openTech = box.querySelector('details.tech') ? box.querySelector('details.tech').open : false;
      const cls = `modal ${m.t === 'unidad' || m.t === 'garita' ? 'wide' : ''}`;
      if (prev && prev.dataset.t === m.t + (m.id || '')) { prev.className = cls; prev.innerHTML = inner; }
      else box.innerHTML = `<div class="modal-bg" data-a="bg"><div class="${cls}" data-t="${m.t + (m.id || '')}">${inner}</div></div>`;
      const nm = box.querySelector('.modal'); nm.scrollTop = st;
      const t = box.querySelector('details.tech'); if (t && openTech) t.open = true;
    }
    modalCam(id) {
      // Punto de conteo: MoveSpol solo recibe el número de personas que calcula ESPOL911; no recibe video ni imágenes.
      const S = this.S(); const P = S.paradas[id]; const c = P.cam;
      const n = c.online ? c.conteo : 0; const lv = ui.demandLevel(n);
      return `<div class="mh">${I('camera', 's24')}<div style="flex:1"><h3>Punto de conteo · ${P.nombre}</h3><small>Conteo de personas procesado por ESPOL911</small></div><button class="icon-btn" style="box-shadow:none" data-a="cerrarModal">${I('x', 's16')}</button></div>
        <div class="mb">
          <div style="display:flex;align-items:center;gap:18px;padding:18px;border-radius:14px;background:var(--bg-2,#F1F5F9);margin-bottom:12px">
            <div style="width:64px;height:64px;border-radius:50%;background:${c.online ? lv.color : '#94A3B8'};opacity:.85;flex:none"></div>
            <div style="flex:1"><small class="muted" style="font-weight:700">Personas esperando en ${P.nombre}</small>
              <div style="font-size:40px;font-weight:800;line-height:1.1">${c.online ? n : '—'}</div>
              <small class="muted">${c.online ? 'Nivel: ' + lv.label.toLowerCase() : 'Sin datos recientes: se usa la estimación del modelo'}</small></div>
          </div>
          <div class="mini-stat" style="grid-template-columns:repeat(4,1fr)"><div><small>Estado</small><b class="t" style="color:${c.online ? 'var(--ok)' : 'var(--lleno)'}">${c.online ? 'Recibiendo datos' : 'Sin datos'}</b></div><div><small>Fuente</small><b class="t">ESPOL911</b></div><div><small>Dato recibido</small><b class="t">Solo el número</b></div><div><small>Última actualización</small><b class="t">${c.online ? ui.fmtClockS(c.act) : '—'}</b></div></div>
          <div class="note">El video y las grabaciones permanecen en ESPOL911. MoveSpol no recibe imágenes: solo el número estimado de personas.</div>
        </div>`;
    }
    modalGarita() {
      const S = this.S(); const g = S.paradas.garita;
      const cola = S.colaGarita.map(id => S.buses.find(b => b.id === id));
      const head = cola[0];
      const tpp = head ? Math.max(S.params.ascensoPorPersonaS[head.puertas], S.params.pctAbierto * S.params.revisionAbiertoS + (1 - S.params.pctAbierto) * S.params.revisionAbrirS) : 0;
      const falta = head ? head.capacidad - head.ocup : 0;
      const tasaG = sim.tasa("garita", S.reloj);
      const llenado = head ? (g.esperando >= falta ? falta * tpp : tasaG > 0.2 ? Math.max(falta * tpp, (falta - g.esperando) / tasaG * 60) : null) : null;
      const n = Math.min(g.esperando, 60);
      let fila = '';
      for (let i = 0; i < n; i++) { const row = Math.floor(i / 20), col = i % 20; const x = row % 2 ? 560 - col * 22 : 120 + col * 22; fila += `<circle cx="${x}" cy="${250 + row * 22}" r="7" fill="#64748B"/>`; }
      const buses = cola.map((b, i) => { const x = 120 + i * 170; const p = b.ocup / b.capacidad; const lv = ui.occLevel(b.ocup, b.capacidad);
        return `<g><rect x="${x}" y="70" width="150" height="56" rx="12" fill="#fff" stroke="${i === 0 ? '#003B71' : '#CBD5E1'}" stroke-width="${i === 0 ? 2.5 : 1}"/><rect x="${x + 6}" y="76" width="${138 * p}" height="44" rx="8" fill="${lv.color}" opacity=".3"/><text x="${x + 12}" y="96" font-size="13" font-weight="800" fill="#1E293B" font-family="Manrope">${b.nombre}</text><text x="${x + 12}" y="114" font-size="11" fill="#64748B" font-family="Manrope">${S.rutas[b.ruta].corto} · ${b.ocup}/${b.capacidad}</text><text x="${x + 75}" y="60" text-anchor="middle" font-size="11" font-weight="700" fill="${i === 0 ? '#003B71' : '#64748B'}" font-family="Manrope">${i === 0 ? '1º · En abordaje' : (i + 1) + 'º · En espera'}</text></g>`; }).join('');
      return `<div class="mh">${I('users', 's24')}<div style="flex:1"><h3>Operación de Garita · abordaje</h3><small>Fila única · buses ordenados por llegada</small></div><button class="icon-btn" style="box-shadow:none" data-a="cerrarModal">${I('x', 's16')}</button></div>
        <div class="mb"><div class="garita"><svg viewBox="0 0 700 330"><rect x="20" y="150" width="660" height="40" rx="10" fill="#E2E8F0"/><text x="30" y="175" font-size="12" font-weight="700" fill="#64748B" font-family="Manrope">Andén · sentido de salida →</text>
          ${buses || '<text x="120" y="100" font-size="13" fill="#64748B" font-family="Manrope">No hay buses en Garita</text>'}
          <rect x="70" y="212" width="36" height="28" rx="6" fill="#003B71"/><text x="88" y="230" text-anchor="middle" font-size="10" fill="#fff" font-weight="700" font-family="Manrope">REV</text><text x="30" y="210" font-size="11" fill="#64748B" font-family="Manrope">Revisión académica</text>
          ${fila}<text x="120" y="${250 + Math.ceil(n / 20) * 22 + 10}" font-size="11" fill="#64748B" font-family="Manrope">Fila única · ${g.esperando} personas</text></svg></div>
          <div class="mini-stat" style="grid-template-columns:repeat(3,1fr);margin-top:12px">
            <div><small>Bus en abordaje</small><b class="t">${head ? head.nombre + ' · ' + S.rutas[head.ruta].corto : '—'}</b></div>
            <div><small>Capacidad restante</small><b>${head ? falta : '—'}</b></div>
            <div><small>Personas esperando</small><b>${g.esperando}</b></div>
            <div><small>Tiempo estimado de llenado</small><b class="t">${head ? (llenado != null ? `${Math.ceil(llenado / 60)} min` : `Saldrá por excepción en ≤ ${Math.max(0, Math.ceil(S.params.salidaMaxEsperaMin - (S.reloj - head.esperaDesde) / 60))} min`) : '—'}</b></div>
            <div><small>Orden de salida</small><b class="t">${cola.map(b => b.id).join(' → ') || '—'}</b></div>
            <div><small>Revisión por persona</small><b class="t">${S.params.revisionAbiertoS} s abierto · ${S.params.revisionAbrirS} s si debe abrirse</b></div>
          </div>
          <div class="note">Fila única. El bus sale al completar su cupo o por excepción autorizada.</div></div>`;
    }
    modalWhatIf(id) {
      const S = this.S(); const r = S.recs.find(x => x.id === id); if (!r) return '';
      const w = sim.whatIf(r); const b = S.buses.find(x => x.id === r.busId);
      const t = v => v == null ? '<span class="nc">No calculable con la capacidad prevista</span>' : `${Math.max(1, Math.round(v / 60))} min`;
      const dif = (a, c, menosEsMejor) => { if (a === c) return ''; const d = c - a; const bien = menosEsMejor ? d < 0 : d > 0; return `<em class="${bien ? 'up' : 'down'}">${d > 0 ? '+' : '−'}${Math.abs(d)}</em>`; };
      const row = (l, v, cls = '', extra = '') => `<div class="row ${cls}"><span>${l}</span><b>${v}${extra}</b></div>`;
      const ok = w.veredicto === 'ok'; const cob = w.cobertura;
      return `<div class="mh">${I('sparkles', 's24')}<div style="flex:1"><h3>Simular impacto</h3><small>${r.titulo} · la operación no cambia hasta que autorices</small></div><button class="icon-btn" style="box-shadow:none" data-a="cerrarModal">${I('x', 's16')}</button></div>
        <div class="mb"><div class="compare">
          <div><h4>Situación actual</h4>
            ${row('Personas que podrían permanecer esperando', w.actual.pendientes, w.actual.pendientes ? 'bad' : '')}
            ${row('Espacios disponibles en los próximos 15 min', w.actual.espacios)}
            ${row('Tiempo estimado de espera', t(w.actual.espera))}
            <div class="foot">${w.esperando} personas previstas en ${w.parada} en 15 min</div></div>
          <div class="prop"><h4>Situación propuesta</h4>
            ${row(r.tipo === 'asignar' ? 'Unidad adicional' : 'Unidad reasignada', `<span style="font-family:Manrope">${b.nombre}</span>`)}
            ${row('Espacios disponibles después de la decisión', w.propuesta.espacios, w.propuesta.espacios !== w.actual.espacios ? 'hl' : '', dif(w.actual.espacios, w.propuesta.espacios, false))}
            ${row('Personas que podrían permanecer esperando', w.propuesta.pendientes + (w.propuesta.llega ? '' : '*'), w.propuesta.pendientes !== w.actual.pendientes ? 'hl' : w.propuesta.pendientes ? 'bad' : '', dif(w.actual.pendientes, w.propuesta.pendientes, true))}
            ${row('Cobertura de Ruta Completa', `${cob.antes} → ${cob.despues} <small>(mín. ${cob.min})</small>`, cob.cumple ? '' : 'bad')}
            <div class="foot">${w.otras}</div></div>
        </div>
        <div class="concl ${ok ? 'ok' : 'warn'}">${I(ok ? 'check' : 'alert', 's16')}<span>${w.conclusion}</span></div>
        <div class="note" style="margin-top:10px">Valores estimados por el motor de simulación · llegada de la unidad: ${w.propuesta.etaNuevo != null ? `~${Math.max(1, Math.round(w.propuesta.etaNuevo / 60))} min ${r.tipo === 'asignar' ? 'hasta Garita' : 'vía Garita'}` : 'no calculable'}${w.propuesta.llega ? '' : ' · *no llegaría dentro de 15 min'}.</div></div>
        <div class="mf">${ok ? `<button class="btn btn-secondary" data-a="cerrarModal">Cancelar</button>` : `<button class="btn btn-ghost" data-a="descartar" data-v="${r.id}">Descartar</button><button class="btn btn-secondary" data-a="revisar" data-v="${r.id}">Revisar unidad</button>`}
          <button class="btn btn-primary" data-a="aplicar" data-v="${r.id}" ${cob.cumple ? '' : 'disabled'}>Aplicar decisión</button></div>`;
    }
    modalUnidad(id) {
      const S = this.S(); const b = S.buses.find(x => x.id === id); if (!b) return '';
      const R = b.ruta ? S.rutas[b.ruta] : null;
      const sig = R && b.estado === 'recorrido' ? R.orden[Math.min(b.sigIdx, R.orden.length - 1)] : null;
      const mods = b.puertas === 2 ? ['Módulo puerta delantera (M1)', 'Módulo puerta trasera (M2)'] : ['Módulo puerta (M1)'];
      return `<div class="mh"><div style="flex:1"><h3>${b.nombre}</h3><small>Ficha de unidad</small></div><button class="icon-btn" style="box-shadow:none" data-a="cerrarModal">${I('x', 's16')}</button></div>
        <div class="mb"><div class="unit-sheet">
          <div class="unit-hero">${ui.fleetSvg(b)}<span class="tag-sim" style="position:absolute;left:12px;bottom:12px">${b.verif}</span></div>
          <div>
            <div class="kv" style="margin-top:0">
              <div><small>Placa</small><b>${b.placa}</b></div><div><small>Tipo</small><b>${{ urbano: 'Bus urbano', coach: 'Bus tipo coach', buseta: 'Buseta' }[b.clase]}</b></div>
              <div><small>Ruta</small><b>${R ? R.nombre : 'Sin ruta'}</b></div><div><small>Estado</small><b>${ESTADOS[estadoBus(b)]}</b></div>
              <div><small>Cupo de referencia</small><b>${b.capacidad} <span class="muted" style="font-weight:500;font-size:11px">${b.ref}</span></b></div><div><small>Puertas</small><b>${b.puertas}</b></div>
              <div><small>Próxima parada</small><b>${sig ? S.paradas[sig.id].nombre : '—'}</b></div><div><small>Estado GPS</small><b style="color:${b.gps ? 'var(--ok)' : 'var(--lleno)'}">${b.gps ? 'Conectado' : 'Sin señal'}</b></div>
            </div>
            <div class="occ-box">${ui.busTop(b.ocup, b.capacidad, 54)}<div style="flex:1"><small class="muted" style="font-weight:700">Smart Occupancy</small><div class="big">${b.ocup}<span style="font-size:15px;color:var(--txt-2)"> de ${b.capacidad}</span></div><div style="margin-top:4px">${ui.occChip(b.ocup, b.capacidad)} <span class="muted" style="font-size:12px">${Math.max(0, b.capacidad - b.ocup)} espacios</span></div></div></div>
          </div>
        </div>
        <details class="tech"><summary>${I('cpu', 's16')}Detalles técnicos</summary>
          <div class="hw"><div><b>ESP32</b>Microcontrolador · ${b.gps ? 'en línea' : 'sin enlace'}</div><div><b>2 × HC-SR04</b>Sensores A y B por puerta</div><div><b>GPS NEO-6M</b>${b.lat.toFixed(5)}, ${b.lon.toFixed(5)}</div><div><b>Módem 4G + SIM</b>Envío de ubicación y ocupación · ${b.gps ? 'conectado' : 'sin señal'}</div><div><b>Batería portátil</b>Alimentación del módulo</div></div>
          <div class="mini-stat" style="grid-template-columns:repeat(4,1fr)"><div><small>Entradas (A→B)</small><b>${b.sensor.entradas}</b></div><div><small>Salidas (B→A)</small><b>${b.sensor.salidas}</b></div><div><small>Ocupación estimada</small><b>${b.ocup}</b></div><div><small>Última actualización</small><b class="t">${ui.fmtClockS(b.ultimaAct)}</b></div></div>
          <div class="muted" style="font-size:12px;margin-bottom:6px">${mods.join(' · ')}${b.puertas === 2 ? ' · conteo consolidado' : ''}</div>
          <div class="log">${b.sensor.log.slice(0, 14).map(l => `<div>${l}</div>`).join('') || '<div>Sin eventos todavía</div>'}</div>
          ${b.sensor.inconsistencias ? `<div class="alert-row"><span class="ai" style="background:rgba(249,115,22,.12);color:var(--alta)">${I('alert', 's16')}</span><div class="grow"><b>${b.sensor.inconsistencias} inconsistencia(s) detectada(s)</b><small>Salida registrada con ocupación 0: se ignoró para no generar valores negativos.</small></div></div>` : ''}
          <div style="display:flex;gap:8px;margin-bottom:12px"><button class="btn btn-sm btn-secondary" data-a="sensor" data-v="${b.id}" data-d="1">Simular A→B (entrada)</button><button class="btn btn-sm btn-secondary" data-a="sensor" data-v="${b.id}" data-d="-1">Simular B→A (salida)</button></div>
        </details></div>
        <div class="mf"><button class="btn btn-ghost" data-a="fuera" data-v="${b.id}">${b.estado === 'fuera' ? 'Habilitar unidad' : 'Marcar fuera de servicio'}</button><button class="btn btn-primary" data-a="reasignar" data-v="${b.id}">Asignar o reasignar</button></div>`;
    }
    /* Conductores: "En turno" si manejan una unidad en servicio; si no, su estado base (disponible / descanso). */
    conductores() {
      const S = this.S(); const C = MS.config.conductores || [];
      const activos = S.buses.filter(b => b.estado !== 'disponible' && b.estado !== 'fuera');
      for (const b of activos) if (!b.conductor) { const libre = C.find(c => c.estado !== 'descanso' && !S.buses.some(x => x.conductor === c.id)); if (libre) b.conductor = libre.id; }
      return C.map(c => { const bus = S.buses.find(b => b.conductor === c.id && b.estado !== 'fuera');
        const enServicio = bus && bus.estado !== 'disponible';
        return { ...c, bus, disp: c.estado === 'descanso' ? 'descanso' : enServicio ? 'turno' : 'disponible' }; });
    }

    modalReasignar(m) {
      const S = this.S();
      const conds = this.conductores();
      const ruta = m.ruta || 'expres';
      const opciones = S.buses.filter(b => b.estado !== 'fuera').sort((a, b) => (a.estado === 'disponible' ? -1 : 1) - (b.estado === 'disponible' ? -1 : 1) || (b.puertas - a.puertas) || (b.capacidad - a.capacidad));
      const busId = m.busId || (opciones[0] && opciones[0].id);
      const b = S.buses.find(x => x.id === busId);
      const pico = (S.reloj >= 7 * 3600 && S.reloj <= 9 * 3600) || (S.reloj >= 15 * 3600 && S.reloj <= 17 * 3600);
      const cob = S.buses.filter(x => x.ruta === 'completa' && x.estado !== 'fuera' && x.estado !== 'disponible').length;
      const quitaCompleta = b && b.ruta === 'completa' && ruta !== 'completa';
      const DISP = { disponible: 'Disponible', turno: 'En turno', descanso: 'En descanso' };
      const ordC = { disponible: 0, turno: 1, descanso: 2 };
      const condSorted = conds.slice().sort((x, y) => ordC[x.disp] - ordC[y.disp]);
      const propio = b && conds.find(c => c.bus && c.bus.id === b.id);
      const condId = m.cond || (propio && b.estado !== 'disponible' ? propio.id : (condSorted.find(c => c.disp === 'disponible') || {}).id);
      const cSel = conds.find(c => c.id === condId);
      return `<div class="mh">${I('swap', 's24')}<div style="flex:1"><h3>Asignar o reasignar unidad</h3><small>Se ejecuta en un punto de transición autorizado (Garita)</small></div><button class="icon-btn" style="box-shadow:none" data-a="cerrarModal">${I('x', 's16')}</button></div>
        <div class="mb"><div class="fields" style="padding:0">
          <label class="field"><span>Unidad</span><select data-ra="bus">${opciones.map(o => `<option value="${o.id}" ${o.id === busId ? 'selected' : ''}>${o.nombre} · ${o.puertas}p · cap. ${o.capacidad} · ${ESTADOS[estadoBus(o)]}</option>`).join('')}</select></label>
          <label class="field"><span>Conductor</span><select data-ra="cond">${condSorted.map(c => `<option value="${c.id}" ${c.id === condId ? 'selected' : ''} ${c.disp === 'descanso' ? 'disabled' : ''}>${c.nombre} · ${DISP[c.disp]}${c.disp === 'turno' && c.bus ? ' (' + c.bus.nombre + ')' : ''}</option>`).join('')}</select></label>
          <label class="field"><span>Ruta destino</span><select data-ra="ruta"><option value="completa" ${ruta === 'completa' ? 'selected' : ''}>Ruta Completa</option><option value="expres" ${ruta === 'expres' ? 'selected' : ''}>Ruta Exprés</option></select></label></div>
          <div class="note"><b>Consideraciones</b><br>
            • Conductor: ${cSel ? `${cSel.nombre} · ${DISP[cSel.disp]}${cSel.disp === 'turno' && cSel.bus && (!b || cSel.bus.id !== b.id) ? ` · <b style="color:var(--alta)">ya está a cargo de ${cSel.bus.nombre}</b>` : ''}` : '—'}<br>
            • Disponibilidad de la unidad: ${b ? ESTADOS[estadoBus(b)] : '—'}${b && b.estado !== 'disponible' ? ' (se aplicará al llegar a Garita)' : ''}<br>
            • Capacidad y puertas: ${b ? `${b.capacidad} · ${b.puertas} puerta${b.puertas > 1 ? 's' : ''}` : '—'}${pico && b && b.puertas === 1 ? ' · <b style="color:var(--alta)">en hora pico se priorizan unidades de dos puertas</b>' : ''}<br>
            • Demanda en ${S.rutas[ruta].nombre}: ${S.rutas[ruta].paradas.reduce((a, id) => a + sim.estimacionParada(id).valor, 0)} personas esperando<br>
            • Tiempo de recorrido: ciclo estimado ${Math.round(sim.cicloS(ruta) / 60)} min<br>
            ${quitaCompleta ? `• Cobertura Ruta Completa: ${cob} → ${cob - 1} (mínimo ${S.params.coberturaMinCompleta})${cob - 1 < S.params.coberturaMinCompleta ? ' · <b style="color:var(--lleno)">no cumple la cobertura mínima</b>' : ''}` : ''}
          </div></div>
        <div class="mf"><button class="btn btn-secondary" data-a="cerrarModal">Cancelar</button><button class="btn btn-primary" data-a="confirmarRea" ${quitaCompleta && cob - 1 < S.params.coberturaMinCompleta ? 'disabled' : ''}>Confirmar</button></div>`;
    }

    /* ---------------- Eventos ---------------- */
    onClick(e) {
      const t = e.target.closest('[data-a]'); if (!t) return;
      const a = t.dataset.a, v = t.dataset.v; const S = this.S();
      if (a === 'bg' && e.target !== t) return;
      switch (a) {
        case 'mod': this.mod = v; this.renderSide(); this.render(true); if (v === 'ops') this.map.invalidate(); break;
        case 'colapsar': this.collapsed = !this.collapsed; this.renderSide(); this.map.invalidate(); break;
        case 'capas': this.layersOpen = !this.layersOpen; this.renderLayers(); break;
        case 'horizonte': this.map.horizonte = +v; this.renderLayers(); this.map.update(); break;
        case 'zoom': this.map.userMoved = true; this.map.map.setZoom(this.map.map.getZoom() + (+v)); break;
        case 'ancho': this.toggleWide(); break;
        case 'sel': this.map.userMoved = true; this.mod = 'ops'; this.renderSide(); this.drawer = this.drawer === 'alertas' ? null : this.drawer; this.renderDrawer(); this.select(t.dataset.t, v); { const ll = t.dataset.t === 'stop' ? S.paradas[v].ll : (b => [b.lat, b.lon])(S.buses.find(x => x.id === v)); this.map.focus(ll, 17); } break;
        case 'desel': this.sel = null; this.map.select(null, null); this.render(true); break;
        case 'atender': sim.atenderAlerta(v); this.render(true); break;
        case 'just': this.openRec = this.openRec === v ? null : v; this.render(true); break;
        case 'whatif': this.openModal({ t: 'whatif', id: v }); break;
        case 'aplicar': sim.aplicarRec(v); this.modal = null; this.openRec = null; this.renderModal(); this.render(true); break;
        case 'descartar': sim.descartarRec(v); this.modal = null; this.renderModal(); this.render(true); break;
        case 'revisar': { const r = S.recs.find(x => x.id === v); if (r) this.openModal({ t: 'reasignar', busId: r.busId, ruta: r.ruta }); break; }
        case 'casoPedro': this.iniciarCaso(); break;
        case 'casoSalir': sim.salirCaso(); this.render(true); break;
        case 'asistente': this.drawer = this.drawer === 'asistente' ? null : 'asistente'; this.renderDrawer(); break;
        case 'alertas': this.drawer = this.drawer === 'alertas' ? null : 'alertas'; this.renderDrawer(); break;
        case 'cerrarDrawer': this.drawer = null; this.renderDrawer(); break;
        case 'q': this.ask(v); break;
        case 'send': this.ask(this.$('drawer').querySelector('[data-r=ask]').value); break;
        case 'cam': this.openModal({ t: 'cam', id: v }); break;
        case 'camDet': this.camDet = v === '1'; this.renderModal(); break;
        case 'garita': this.openModal({ t: 'garita' }); break;
        case 'unidad': this.openModal({ t: 'unidad', id: v }); break;
        case 'reasignar': this.openModal({ t: 'reasignar', busId: v, ruta: t.dataset.ruta || (v && S.buses.find(b => b.id === v).ruta === 'expres' ? 'completa' : 'expres') }); break;
        case 'asignarAqui': { const c = sim.candidatos()[0]; this.openModal({ t: 'reasignar', busId: c ? c.id : undefined, ruta: S.rutas.expres.paradas.includes(v) && v !== 'garita' ? 'expres' : 'completa' }); break; }
        case 'confirmarRea': {
          const q = s => this.$('modal').querySelector(s);
          const busId = this.modal.busId || q('[data-ra=bus]').value, cond = this.modal.cond || (q('[data-ra=cond]') || {}).value;
          if (cond) { S.buses.forEach(x => { if (x.conductor === cond && x.id !== busId && x.estado === 'disponible') x.conductor = null; }); const bb = S.buses.find(x => x.id === busId); if (bb) bb.conductor = cond; }
          sim.reasignar(busId, this.modal.ruta || 'expres');
          const bb = S.buses.find(x => x.id === busId), c = (MS.config.conductores || []).find(x => x.id === cond);
          if (bb && bb.instruccion && c) bb.instruccion.conductor = c.nombre;
          this.modal = null; this.renderModal(); this.render(true); break; }
        case 'cerrarModal': case 'bg': this.modal = null; this.renderModal(); this.renderCaso(); break;
        case 'fuera': sim.setFuera(v, S.buses.find(b => b.id === v).estado !== 'fuera'); this.renderModal(); break;
        case 'sensor': sim.ocupacionManual(v, +t.dataset.d); this.renderModal(); break;
        case 'fv': this.fleetView = v; this.render(true); break;
        case 'demoToggle': this.demo = t.checked; this.render(true); break;
        case 'modo': sim.setModo(S.modo === 'auto' ? 'analista' : 'auto'); this.render(true); break;
        case 'ingresar': this.$('login').classList.add('out'); setTimeout(() => { this.$('login').remove(); this.map.invalidate(); }, 300); break;
        default: if (MS.demoAction(a, v, t)) this.render(true);
      }
    }
    onChange(e) {
      const t = e.target; const S = this.S();
      if (t.dataset.f) { this.filtros[t.dataset.f] = t.value; this.render(true); }
      if (t.dataset.rep) { this.rep[t.dataset.rep] = t.value; this.render(true); }
      if (t.dataset.capa) { this.map.setCapa(t.dataset.capa, t.checked); if (t.dataset.capa === 'concentracion' && !t.checked) this.map.setCapa('demanda', false); if (t.dataset.capa === 'demanda' && !t.checked) this.map.horizonte = 0; this.renderLayers(); }
      if (t.dataset.ra) { this.modal[{ bus: 'busId', ruta: 'ruta', cond: 'cond' }[t.dataset.ra]] = t.value; if (t.dataset.ra === 'bus') this.modal.cond = null; this.renderModal(); }
      if (t.dataset.p) { const ks = t.dataset.p.split('.'); let o = S.params; while (ks.length > 1) o = o[ks.shift()]; o[ks[0]] = parseFloat(t.value) || 0; store.emit(); }
      if (t.dataset.pt) { const [h, m] = t.value.split(':').map(Number); S.params[t.dataset.pt] = h * 3600 + m * 60; store.emit(); }
      if (t.dataset.cap) { const b = S.buses.find(x => x.id === t.dataset.cap); b.capacidad = Math.max(1, parseInt(t.value) || b.capacidad); store.emit(); }
      if (t.dataset.demo) MS.demoAction('demoChange', t.value, t) && this.render(true);
    }
    onInput(e) { const t = e.target; if (t.dataset.f === 'q') { this.filtros.q = t.value; clearTimeout(this._q); this._q = setTimeout(() => { this.render(true); const i = this.root.querySelector('[data-f=q]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 250); } }

    /* ---------------- Ciclo de render ---------------- */
    tick() {
      if (this.mod === 'ops') this.map.update();
      const now = performance.now();
      if (now - this.last > 700 && !MS.hold) this.render();
    }
    render(force) {
      this.last = performance.now();
      const S = this.S(); if (!S) return;
      this.renderHead();
      const ops = this.$('ops'), other = this.$('other');
      if (this.mod === 'ops') {
        ops.classList.remove('hidden'); other.classList.add('hidden');
        this.renderKpis(); this.renderCtx(); this.renderCaso();
        if (force) this.renderLayers();
      } else {
        ops.classList.add('hidden'); other.classList.remove('hidden');
        const active = document.activeElement;
        const typing = active && other.contains(active) && (active.tagName === 'INPUT' || active.tagName === 'SELECT');
        if (force || (!typing && this.mod !== 'config' && this.mod !== 'reportes')) {
          const st = this.$('body').scrollTop;
          const openAcc = [...other.querySelectorAll('details.acc')].map(d => d.open);
          other.innerHTML = this.mod === 'flota' ? this.renderFlota() : this.mod === 'reportes' ? this.renderReportes() : this.renderConfig();
          other.querySelectorAll('details.acc').forEach((d, i) => { if (openAcc[i] != null) d.open = openAcc[i]; });
          this.$('body').scrollTop = st;
        } else if (this.mod === 'config' && this.demo) {
          const dp = other.querySelector('.demo-panel'); if (dp && !dp.contains(active)) dp.outerHTML = MS.demoPanelHtml();
        }
      }
      if (this.drawer && (force || this.drawer === 'alertas' || !this.$('drawer').contains(document.activeElement))) this.renderDrawer();
      if (this.modal && this.modal.t !== 'reasignar' && this.modal.t !== 'whatif' && !(this.$('modal').contains(document.activeElement) && document.activeElement.tagName === 'SELECT')) this.renderModal();
    }
  }

  /* ---------- Panel de demostración (Configuración o activación manual) ---------- */
  MS.demoPanelHtml = function () {
    const S = MS.state();
    return `<div class="demo-panel"><h4>Panel de demostración</h4>
      <div class="row"><button class="btn btn-sm btn-secondary" data-a="demoRun">${I(S.corriendo ? 'pause' : 'play', 's16')}${S.corriendo ? 'Pausar' : 'Reanudar'}</button><button class="btn btn-sm btn-secondary" data-a="demoReset">${I('reset', 's16')}Reiniciar</button>
        <span class="muted" style="font-size:12px;margin-left:8px">Velocidad</span><div class="seg2" style="box-shadow:none">${[1, 2, 5, 10].map(v => `<button class="${S.velocidad === v ? 'on' : ''}" data-a="demoSpeed" data-v="${v}">${v}x</button>`).join('')}</div></div>
      <div class="row"><span class="muted" style="font-size:12px">Escenario</span><select data-demo="esc" style="height:34px;border:1px solid var(--borde);border-radius:10px;padding:0 8px">${Object.entries(MS.ESCENARIOS).map(([k, e]) => `<option value="${k}" ${S.escenario === k ? 'selected' : ''}>${e.nombre} (${e.rango})</option>`).join('')}</select></div>
      <div class="row"><button class="btn btn-sm ${S.caso ? 'btn-primary' : 'btn-secondary'}" data-a="casoPedro">${I(S.caso ? 'reset' : 'play', 's16')}${S.caso ? 'Reiniciar caso Pedro' : 'Caso Pedro: alta demanda en Garita'}</button>${S.caso ? '<button class="btn btn-sm btn-ghost" data-a="casoSalir">Salir del caso</button>' : ''}<span class="muted" style="font-size:11px">Simulación guiada · 08:30</span></div>
      <div class="row"><button class="btn btn-sm btn-secondary" data-a="demoGente" data-v="garita">+40 en Garita</button><button class="btn btn-sm btn-secondary" data-a="demoGente" data-v="fcsh">+40 en FCSH</button><button class="btn btn-sm btn-secondary" data-a="demoGente" data-v="terminal">+40 en Terminal</button><button class="btn btn-sm btn-secondary" data-a="demoDem">Demanda ×${S.params.factorDemanda >= 1.5 ? '1' : '1.5'}</button></div>
      <div class="row"><button class="btn btn-sm ${S.congestion ? 'btn-primary' : 'btn-secondary'}" data-a="demoCong">${S.congestion ? 'Quitar congestión' : 'Simular congestión'}</button><button class="btn btn-sm btn-secondary" data-a="demoGps">GPS GEA-5568 ${S.buses.find(b => b.id === '5568').gps ? 'desconectar' : 'reconectar'}</button><button class="btn btn-sm btn-secondary" data-a="demoCam">Cámara Terminal ${S.paradas.terminal.cam.online ? 'desconectar' : 'reconectar'}</button></div>
      <div class="muted" style="font-size:11px">${S.velocidad !== 1 ? `<b style="color:var(--alta)">Acelerado ${S.velocidad}x</b>` : 'Tiempo real (1x)'}</div></div>`;
  };
  MS.demoAction = function (a, v, t) {
    const S = MS.state();
    switch (a) {
      case 'demoRun': sim.toggle(); return true;
      case 'demoReset': sim.reiniciar(); return true;
      case 'demoSpeed': sim.setVelocidad(+v); return true;
      case 'demoGente': sim.agregarPersonas(v, 40); return true;
      case 'demoDem': sim.demanda(null, S.params.factorDemanda >= 1.5 ? 1 : 1.5); return true;
      case 'demoCong': sim.congestion(!S.congestion); return true;
      case 'demoGps': sim.gps('5568', !S.buses.find(b => b.id === '5568').gps); return true;
      case 'demoCam': sim.camara('terminal', !S.paradas.terminal.cam.online); return true;
      case 'demoChange': if (t.dataset.demo === 'esc') sim.escenario(v); return true;
      case 'casoPedro': if (MS.cerrarDemo) MS.cerrarDemo(); MS.apps.admin.iniciarCaso(); return true;
      case 'casoSalir': sim.salirCaso(); return true;
    }
    return false;
  };

  MS.AdminApp = AdminApp;
})(window.MS);
