/* Aplicación móvil del estudiante — MoveSpol */
window.MS = window.MS || {};
(function (MS) {
  const { ui, sim, store, geo } = MS;
  const I = ui.icon;
  const SHEET = { contraido: 112, intermedio: 260, expandido: 640 };

  class StudentApp {
    constructor(root) {
      this.root = root;
      this.vista = 'bienvenida';
      this.tab = 'mapa';
      this.sheet = 'intermedio';
      this.modo = 'parada'; // parada | bus | bici
      this.busSel = null;
      this.why = null;
      this.buscando = false;
      this.q = '';
      this.lastRender = 0;
      root.innerHTML = `<div class="phone"><div class="screen" data-r="screen"></div></div>`;
      this.screen = root.querySelector('[data-r=screen]');
      this.renderShell();
      store.subscribe(() => this.tick());
      store.events.addEventListener('notif', e => this.toast(e.detail));
    }

    S() { return MS.state(); }

    renderShell() {
      const v = this.vista;
      if (v === 'bienvenida') {
        this.screen.innerHTML = `<div class="st-status"><span>9:41</span>${I('signal', 's16')}</div>
          <div class="st-view st-welcome">
            <div class="blob" style="width:520px;height:520px;left:-80px;top:150px"></div>
            <div class="blob" style="width:240px;height:240px;right:-70px;top:60px;background:rgba(0,59,113,.05)"></div>
            ${ui.logo(52)}
            <div class="hero">${ui.busIso(2)}</div>
            <h1>El campus en movimiento</h1>
            <p>Buses internos y BiciPOL en ESPOL</p>
            <button class="btn btn-primary btn-block" data-a="comenzar">Comenzar</button>
          </div>`;
      } else if (v === 'ubicacion') {
        this.screen.innerHTML = `<div class="st-status"><span>9:41</span>${I('signal', 's16')}</div>
          <div class="st-map" data-r="map" style="opacity:.6"></div>
          <div class="permission fade-in">
            <div class="pi">${I('pin', 's24')}</div>
            <h2>Encuentra tu parada más cercana</h2>
            <p>Usamos tu ubicación para mostrarte paradas cercanas y confirmar tu espera. Nunca mostramos tu ubicación individual a otras personas.</p>
            <button class="btn btn-primary btn-block" data-a="permitir">Activar ubicación</button>
            <button class="btn btn-secondary btn-block" data-a="elegir">Elegir parada</button>
            <button class="link" data-a="sinubic">Ver el mapa sin ubicación</button>
          </div>`;
        this.mountMap();
      } else {
        this.screen.innerHTML = `<div class="st-status"><span data-r="hora">9:41</span>${I('signal', 's16')}</div>
          <div class="st-map" data-r="map"></div>
          <div class="st-top">
            <span class="mini-logo">${ui.iso(20)}</span>
            <button class="search" data-a="buscar">${I('search', 's16')}<span>Buscar parada</span></button>
            <button class="icon-btn" data-a="tab" data-v="alertas" aria-label="Notificaciones">${I('bell')}<span class="badge-dot hidden" data-r="dot"></span></button>
          </div>
          <div class="st-banner hidden" data-r="banner"></div>
          <div class="st-fabs" data-r="fabs">
            <button class="icon-btn" data-a="centrar" title="Centrar ubicación">${I('locate')}</button>
            <button class="icon-btn on" data-a="capa" data-v="rutas" title="Visualizar rutas">${I('route')}</button>
            <button class="icon-btn" data-a="capa" data-v="concentracion" title="Mapa de concentración">${I('heat')}</button>
            <button class="icon-btn" data-a="tab" data-v="bicipol" title="BiciPOL">${I('bike')}</button>
          </div>
          <div class="sheet" data-r="sheet"><div class="grab" data-a="grab"><span></span></div><div class="body" data-r="body"></div></div>
          <div data-r="page"></div>
          <div data-r="search"></div>
          <nav class="st-nav" data-r="nav"></nav>
          <div data-r="toast"></div>`;
        this.mountMap();
        this.setSheet(this.sheet);
      }
      this.screen.onclick = e => this.onClick(e);
      this.render(true);
    }

    mountMap() {
      const el = this.screen.querySelector('[data-r=map]');
      const S = this.S();
      const P = S.paradas[S.estudiante.parada];
      this.map = new MS.CampusMap(el, {
        zoom: 17, center: [P.ll[0] - 0.0005, P.ll[1]], me: true,
        onStop: id => this.selStop(id), onBus: id => this.selBus(id),
        onBici: () => this.openBici(), onBlank: () => { if (this.modo !== 'parada') { this.modo = 'parada'; this.busSel = null; this.render(true); } },
      });
      this.map.filtroParada = S.estudiante.parada;
      this.map.select(S.estudiante.parada, null);
      this.map.invalidate();
    }

    onClick(e) {
      const t = e.target.closest('[data-a]'); if (!t) return;
      const a = t.dataset.a, v = t.dataset.v;
      const S = this.S(), E = S.estudiante;
      switch (a) {
        case 'comenzar': this.vista = 'ubicacion'; this.renderShell(); break;
        case 'permitir': E.permiso = true; E.parada = this.cercana().id; this.vista = 'mapa'; this.renderShell(); break;
        case 'elegir': E.permiso = false; this.vista = 'mapa'; this.renderShell(); this.buscando = true; this.render(true); break;
        case 'sinubic': E.permiso = false; this.vista = 'mapa'; this.renderShell(); break;
        case 'buscar': this.buscando = true; this.q = ''; this.render(true); setTimeout(() => { const i = this.screen.querySelector('[data-r=q]'); i && i.focus(); }, 50); break;
        case 'cerrarBuscar': this.buscando = false; this.render(true); break;
        case 'parada': this.buscando = false; this.tab = 'mapa'; this.selStop(v); break;
        case 'tab': this.tab = v; this.buscando = false; if (v === 'alertas') E.notifs.forEach(n => n.leida = true); this.render(true); break;
        case 'grab': this.setSheet(this.sheet === 'contraido' ? 'intermedio' : this.sheet === 'intermedio' ? 'expandido' : 'contraido'); break;
        case 'centrar': if (E.permiso) this.map.focus(E.ubicacion, 17); else this.toast({ titulo: 'Ubicación desactivada', detalle: 'Actívala en Perfil para centrar el mapa.', icono: 'pin' }); break;
        case 'capa': this.map.setCapa(v, !this.map.capas[v]); t.classList.toggle('on', this.map.capas[v]); this.render(true); break;
        case 'bici': this.openBici(); break;
        case 'bus': this.selBus(v); break;
        case 'volver': this.modo = 'parada'; this.busSel = null; this.map.select(E.parada, null); this.render(true); break;
        case 'why': this.why = this.why === v ? null : v; this.render(true); break;
        case 'esperar': this.esperar(); break;
        case 'cancelar': sim.finEspera('cancelado'); this.toast({ titulo: 'Espera cancelada', detalle: 'Tu registro se eliminó de la demanda.', icono: 'x' }); break;
        case 'reservar': { const r = sim.reservarBici(v); if (!r.ok) this.toast({ titulo: r.motivo === 'activa' ? 'Ya tienes una reserva o préstamo' : 'Sin bicicletas disponibles', detalle: 'Revisa otra estación.', icono: 'bike', warn: true }); this.render(true); break; }
        case 'cancelarBici': sim.cancelarBici(); this.render(true); break;
        case 'retirar': sim.retirarBici(); this.toast({ titulo: 'Préstamo iniciado', detalle: `Tienes ${S.params.prestamoBiciMin} min para devolverla en una estación.`, icono: 'bike' }); this.render(true); break;
        case 'devolver': sim.devolverBici(v); this.render(true); break;
        case 'lejos': E.lejos = !E.lejos; E.ubicacion = E.lejos ? [-2.14555, -79.96305] : [-2.14760, -79.96745]; this.render(true); break;
        case 'permisoToggle': E.permiso = !E.permiso; if (!E.permiso && E.espera) sim.finEspera('cancelado'); this.render(true); break;
        case 'alertasToggle': E.alertasActivas = !E.alertasActivas; this.render(true); break;
        case 'cerrarToast': t.closest('.toast').remove(); break;
      }
    }

    cercana() {
      const S = this.S(), E = S.estudiante;
      return Object.values(S.paradas).filter(p => p.subida).map(p => ({ ...p, d: geo.dist(E.ubicacion, p.ll) })).sort((a, b) => a.d - b.d)[0];
    }

    setSheet(s) {
      this.sheet = s;
      const sh = this.screen.querySelector('[data-r=sheet]'); if (!sh) return;
      sh.style.height = SHEET[s] + 'px';
      const fabs = this.screen.querySelector('[data-r=fabs]');
      if (fabs) { fabs.style.top = Math.min(852 - 72 - SHEET[s] - 216, 300) + 'px'; fabs.style.opacity = s === 'expandido' ? 0 : 1; fabs.style.pointerEvents = s === 'expandido' ? 'none' : ''; }
    }

    selStop(id) {
      const S = this.S(); S.estudiante.parada = id;
      this.modo = 'parada'; this.busSel = null; this.why = null;
      this.map.filtroParada = id; this.map.select(id, null);
      const P = S.paradas[id]; this.map.focus([P.ll[0] - 0.0005, P.ll[1]], 17);
      if (this.sheet === 'contraido') this.setSheet('intermedio');
      this.render(true);
    }
    selBus(id) {
      this.modo = 'bus'; this.busSel = id;
      this.map.select(this.S().estudiante.parada, id);
      if (this.sheet === 'contraido') this.setSheet('intermedio');
      this.render(true);
    }
    openBici() {
      this.modo = 'bici'; this.map.setCapa('bici', true);
      const b = MS.config.bicipol[0]; this.map.focus([-2.1490, -79.9605], 16);
      this.setSheet('intermedio'); this.render(true);
    }

    esperar() {
      const S = this.S(), E = S.estudiante;
      const r = sim.iniciarEspera();
      if (r.ok) { this.toast({ titulo: 'Estás esperando en ' + S.paradas[E.parada].nombre, detalle: 'Tu registro ayuda a estimar la demanda. No reserva asiento.', icono: 'check' }); return; }
      if (r.motivo === 'solo-descenso') this.toast({ titulo: `${S.paradas[E.parada].nombre} es solo de descenso`, detalle: 'Elige una parada donde los buses recogen pasajeros.', icono: 'info', warn: true });
      else if (r.motivo === 'lejos') this.toast({ titulo: 'Acércate a la parada para confirmar', detalle: `Estás a ${ui.fmtDist(r.d)} de ${S.paradas[E.parada].nombre}.`, icono: 'pin', warn: true });
      else if (r.motivo === 'sin-ubicacion') this.toast({ titulo: 'Activa tu ubicación', detalle: 'Se necesita validar el GPS antes de registrar tu espera.', icono: 'pin', warn: true });
    }

    toast(n) {
      if (this.vista !== 'mapa') return;
      const box = this.screen.querySelector('[data-r=toast]'); if (!box) return;
      const col = n.warn ? 'var(--alta)' : 'var(--azul)';
      box.innerHTML = `<div class="toast"><span class="ti" style="background:${n.warn ? 'rgba(249,115,22,.12)' : 'rgba(0,59,113,.08)'};color:${col}">${I(n.icono || 'bell', 's16')}</span><div style="flex:1"><b>${ui.esc(n.titulo)}</b><small>${ui.esc(n.detalle || '')}</small></div><button data-a="cerrarToast" aria-label="Cerrar">${I('x', 's16')}</button></div>`;
      clearTimeout(this._tt); this._tt = setTimeout(() => { box.innerHTML = ''; }, 4500);
    }

    tick() {
      if (this.map) this.map.update();
      const now = performance.now();
      if (now - this.lastRender > 600 && !MS.hold) this.render();
    }

    /* ---------------- Render ---------------- */
    render(force) {
      this.lastRender = performance.now();
      if (this.vista !== 'mapa') { if (this.map) this.map.update(); return; }
      const S = this.S(), E = S.estudiante;
      const hora = this.screen.querySelector('[data-r=hora]'); if (hora) hora.textContent = ui.fmtClock(S.reloj);
      const dot = this.screen.querySelector('[data-r=dot]'); if (dot) dot.classList.toggle('hidden', !E.notifs.some(n => !n.leida));
      const unread = E.notifs.filter(n => !n.leida).length;
      const nav = [['mapa', 'map', 'Mapa'], ['bicipol', 'bike', 'BiciPOL'], ['alertas', 'bell', 'Alertas'], ['perfil', 'user', 'Perfil']];
      this.screen.querySelector('[data-r=nav]').innerHTML = nav.map(([k, ic, l]) => `<button class="${this.tab === k ? 'on' : ''}" data-a="tab" data-v="${k}">${I(ic, 's24')}${k === 'alertas' && unread ? `<span class="nb">${unread}</span>` : ''}${l}</button>`).join('');
      const ban = this.screen.querySelector('[data-r=banner]');
      if (this.map.capas.concentracion && this.tab === 'mapa') {
        ban.classList.remove('hidden');
        ban.innerHTML = `<b style="font-size:12px">Concentración de estudiantes</b><div class="legend-conc" style="margin-top:4px"><span><i style="background:#16A34A"></i>Baja</span><span><i style="background:#EAB308"></i>Moderada</span><span><i style="background:#F97316"></i>Alta</span><span><i style="background:#DC2626"></i>Aglomeración</span></div><div class="muted" style="font-size:11px;margin-top:2px">Solo datos agregados por parada.</div>`;
      } else ban.classList.add('hidden');
      const page = this.screen.querySelector('[data-r=page]');
      page.innerHTML = this.tab === 'mapa' ? '' : `<div class="st-page">${this.renderPage()}</div>`;
      const sp = this.screen.querySelector('[data-r=search]');
      if (this.buscando) { if (!sp.firstChild || force) { sp.innerHTML = this.renderSearch(); this.bindSearch(); } else this.updateSearchList(); }
      else sp.innerHTML = '';
      const body = this.screen.querySelector('[data-r=body]');
      const st = body.scrollTop;
      body.innerHTML = this.modo === 'bus' ? this.renderBus() : this.modo === 'bici' ? this.renderBici() : this.renderParada();
      body.scrollTop = st;
    }

    proximosConInfo(stopId) {
      return sim.proximos(stopId, 4).map(x => ({ ...x, esp: sim.espaciosAlLlegar(x.b, stopId) }));
    }

    direccion(b) {
      const S = this.S(); const R = S.rutas[b.ruta];
      const sig = R.orden[Math.min(b.sigIdx, R.orden.length - 1)];
      if (b.estado !== 'recorrido') return 'Sale desde Garita';
      return `Hacia ${S.paradas[sig ? sig.id : 'garita'].nombre} · retorna a Garita`;
    }

    busCard(x, stopId) {
      const S = this.S(); const b = x.b; const R = S.rutas[b.ruta];
      const e = ui.fmtEta(x.eta);
      const occAt = b.capacidad - x.esp;
      const garitaTxt = (b.estado === 'abordaje' || b.estado === 'espera') && stopId !== 'garita' ? 'Saldrá de Garita al completar abordaje' : this.direccion(b);
      return `<button class="bus-card" data-a="bus" data-v="${b.id}">
        <span class="thumb ${R.id}">${I('bus', 's24')}</span>
        <span class="info"><b>${R.nombre}</b><small>${garitaTxt}</small><span>${ui.occChip(occAt, b.capacidad)}</span></span>
        <span class="eta"><div class="v num ${e.txt ? 'txt' : ''}">${e.v}</div><div class="u">${e.u}</div></span>
      </button>`;
    }

    moveSmart(stopId, lista) {
      const S = this.S(), E = S.estudiante, P = S.paradas[stopId];
      const recs = [];
      if (!lista.length || !P.subida) return recs;
      const delante = sim.estimacionParada(stopId).valor;
      const primeroCon = lista.find(x => x.esp > 0);
      const primero = lista[0];
      if (primero && primero.eta <= 300 && primero.esp >= Math.min(delante, primero.b.capacidad)) {
        recs.push({ k: 'esperar', t: `Tu próximo bus llega en ${ui.fmtEta(primero.eta).txt ? 'menos de 1 min' : Math.round(primero.eta / 60) + ' min'}`, d: `${S.rutas[primero.b.ruta].nombre} con ${primero.esp} espacios estimados. Te conviene esperar.`,
          j: `Comparado: ${delante} personas esperando delante de ti y ${primero.esp} espacios estimados al llegar. Fuente: ${sim.estimacionParada(stopId).fuente.toLowerCase()}.` });
      } else if (primero && primero.esp < delante) {
        recs.push({ k: 'pocos', t: 'El siguiente bus tiene pocos espacios', d: `${primero.esp} espacios para ~${delante} personas esperando.${primeroCon && primeroCon !== primero ? ` El bus de ${Math.round(primeroCon.eta / 60)} min tiene más espacio.` : ''}`,
          j: `Ocupación estimada por sensores del bus y personas esperando estimadas en ${P.nombre} (${sim.estimacionParada(stopId).fuente.toLowerCase()}).` });
      }
      const aqui = primeroCon ? primeroCon.eta : Infinity;
      let mejor = null;
      for (const Q of Object.values(S.paradas)) {
        if (Q.id === stopId || !Q.subida) continue;
        const d = geo.dist(P.ll, Q.ll) * 1.3; if (d > 450) continue;
        const caminar = d / 1.3;
        const pq = sim.proximos(Q.id, 4).map(x => ({ ...x, esp: sim.espaciosAlLlegar(x.b, Q.id) })).find(x => x.esp > sim.estimacionParada(Q.id).valor * 0.5 && x.eta > caminar);
        if (!pq) continue;
        const tot = pq.eta;
        if (tot + 120 < aqui && (!mejor || tot < mejor.tot)) mejor = { Q, d, caminar, tot, b: pq.b };
      }
      if (mejor) recs.push({ k: 'caminar', t: `Caminar a ${mejor.Q.nombre} podría ser más rápido`, d: `${Math.round(mejor.caminar / 60)} min a pie · bus en ${Math.round(mejor.tot / 60)} min`,
        j: `Aquí el primer bus con espacio llega en ${isFinite(aqui) ? Math.round(aqui / 60) + ' min' : 'un tiempo no estimado'}. Caminar ${ui.fmtDist(mejor.d)} por vías peatonales del campus hasta ${mejor.Q.nombre} y tomar ${S.rutas[mejor.b.ruta].nombre} reduce el tiempo total.` });
      const bici = MS.config.bicipol.map(b => ({ ...b, d: geo.dist(P.ll, b.ll), ...S.bici[b.id] })).sort((a, b) => a.d - b.d)[0];
      if (bici && bici.d < 700 && bici.disp - bici.reservadas > 0 && aqui > 480) recs.push({ k: 'bici', t: 'Puedes ir en BiciPOL', d: `${bici.nombre} a ${ui.fmtDist(bici.d)} · ${bici.disp - bici.reservadas} bicicletas`,
        j: 'El primer bus con espacio tarda más de 8 min. Las bicicletas disponibles son las registradas por Bienestar Politécnico.' });
      return recs.slice(0, 2);
    }

    smartHtml(r) {
      return `<div class="smart"><span class="si">${I('sparkles', 's16')}</span><span class="t"><b>${r.t}</b><small>${r.d}</small></span><button class="why" data-a="why" data-v="${r.k}">${this.why === r.k ? 'Ocultar' : '¿Por qué?'}</button></div>${this.why === r.k ? `<div class="smart-why">${r.j}</div>` : ''}`;
    }

    renderParada() {
      const S = this.S(), E = S.estudiante, P = S.paradas[E.parada];
      const lista = this.proximosConInfo(P.id);
      const est = sim.estimacionParada(P.id);
      const lv = ui.demandLevel(est.valor);
      const d = E.permiso ? geo.dist(E.ubicacion, P.ll) : null;
      const cerca = E.permiso && this.cercana().id === P.id;
      const recs = this.moveSmart(P.id, lista);
      const esperando = E.espera && E.espera.parada === P.id;
      const otraEspera = E.espera && E.espera.parada !== P.id;
      const cards = lista.map(x => this.busCard(x, P.id));
      const vacio = `<div class="list-item"><span class="li-ic">${I('info')}</span><span class="grow"><b>No hay buses próximos</b><small>Ninguna unidad se dirige ahora a esta parada.</small></span></div>`;
      const accion = !P.subida ? '' : esperando ? `<button class="btn btn-danger btn-sm" data-a="cancelar">${I('x', 's16')}Cancelar espera</button>`
        : otraEspera ? '' : `<button class="btn btn-primary btn-sm" data-a="esperar">${I('clock', 's16')}Estoy esperando</button>`;
      const finExpres = S.reloj > S.params.expresFin && S.rutas.expres.paradas.includes(P.id) && !S.buses.some(b => b.ruta === 'expres' && b.estado === 'recorrido');
      return `
        <div class="sheet-head">
          <div class="grow"><h2>${P.nombre}</h2>
            <small class="muted">${!P.subida ? 'Solo descenso · ' : cerca ? 'Parada más cercana · ' : ''}${d != null ? `${ui.fmtDist(d)} · ${Math.max(1, Math.round(d / 1.3 / 60))} min a pie` : 'Ubicación desactivada'}</small></div>
          ${accion}
        </div>
        ${!P.subida ? `<div class="demand-pill" style="background:#F1F5F9;color:var(--txt-2)">${I('info', 's16')}Aquí los buses solo dejan pasajeros. Para subir, elige otra parada.</div>` : ''}
        ${esperando ? `<div class="demand-pill" style="background:rgba(0,59,113,.07);color:var(--azul)">${I('check', 's16')}Esperando desde ${ui.fmtClock(E.espera.inicio)}</div>` : ''}
        ${finExpres ? `<div class="demand-pill" style="background:rgba(214,40,40,.08);color:#9B1C1C">${I('info', 's16')}Ruta Exprés finalizada (${ui.fmtClock(S.params.expresFin)}). Sigue la Ruta Completa.</div>` : ''}
        <div class="sec-label" style="margin-top:4px"><span>Próximos buses</span>${P.subida ? `<span class="muted" style="font-weight:600;display:inline-flex;align-items:center;gap:4px">${I('users', 's14').replace('class="ic', `style="color:${lv.color}" class="ic`)}${P.cam ? lv.gente : `<span class="num">${est.valor}</span> esperando`}</span>` : ''}</div>
        ${cards[0] || vacio}
        ${recs.slice(0, 1).map(r => this.smartHtml(r)).join('')}
        ${cards.slice(1).join('')}
        ${recs.slice(1).map(r => this.smartHtml(r)).join('')}
        ${P.subida ? `<div class="muted" style="font-size:12px;text-align:center;margin-top:8px">${otraEspera ? `Ya tienes una espera activa en ${S.paradas[E.espera.parada].nombre}.` : '“Estoy esperando” no reserva asiento.'}</div>` : ''}`;
    }

    renderBus() {
      const S = this.S(), E = S.estudiante;
      const b = S.buses.find(x => x.id === this.busSel); if (!b || !b.ruta) { this.modo = 'parada'; return this.renderParada(); }
      const R = S.rutas[b.ruta];
      const e = ui.fmtEta(sim.eta(b, E.parada));
      const lv = ui.occLevel(b.ocup, b.capacidad);
      const sigIdx = b.estado === 'recorrido' ? Math.min(b.sigIdx, R.orden.length) : 0;
      const prox = R.orden[sigIdx] ? S.paradas[R.orden[sigIdx].id].nombre : 'Garita';
      const pasos = R.orden.map((o, i) => {
        const done = b.estado === 'recorrido' && i < sigIdx;
        const cur = b.estado === 'recorrido' ? i === sigIdx : i === 0;
        const et = !done ? sim.eta(b, o.id) : null;
        return `<div class="stp ${done ? 'done' : ''} ${cur ? 'cur' : ''}"><span class="dot"></span><span>${S.paradas[o.id].nombre}${o.id === E.parada ? ' · tu parada' : ''}</span><span class="meta num">${done ? 'pasó' : et != null ? ui.fmtEta(et).v + (ui.fmtEta(et).txt ? '' : ' min') : ''}</span></div>`;
      }).join('') + `<div class="stp"><span class="dot"></span><span>Garita (retorno)</span><span class="meta"></span></div>`;
      return `
        <div class="sheet-head"><button class="icon-btn" style="box-shadow:none" data-a="volver" aria-label="Volver">${I('left')}</button>
          <div class="grow"><h2 style="font-size:20px">${R.nombre}</h2><small class="muted">${this.direccion(b)}</small></div>
          <div class="eta" style="text-align:right"><div class="num" style="font-size:30px;font-weight:700;line-height:1">${e.v}</div><small class="muted">${e.u || 'a ' + S.paradas[E.parada].nombre}</small></div></div>
        <div class="occ-box">
          ${ui.busTop(b.ocup, b.capacidad, 60)}
          <div style="flex:1">
            <div class="muted" style="font-size:12px;font-weight:700">Smart Occupancy</div>
            <div class="big">${b.ocup} <span style="font-size:16px;color:var(--txt-2)">de ${b.capacidad} personas</span></div>
            <div style="margin:6px 0">${ui.occChip(b.ocup, b.capacidad)}</div>
            <div class="muted" style="font-size:12px"><b class="num" style="color:var(--txt)">${Math.max(0, b.capacidad - b.ocup)}</b> espacios estimados · conteo por sensores, pendiente de validación</div>
          </div>
        </div>
        <div class="kv">
          <div><small>Próxima parada</small><b>${prox}</b></div>
          <div><small>Disponibilidad</small><b style="color:${lv.text || lv.color}">${lv.label}</b></div>
          <div><small>Dirección</small><b>${b.estado === 'recorrido' ? 'Circuito → Garita' : 'Saliendo de Garita'}</b></div>
          <div><small>Última actualización</small><b>${b.gps ? ui.ago(S.reloj, b.ultimaAct) : 'GPS sin señal'}</b></div>
        </div>
        <div class="sec-label">Recorrido</div>
        <div class="progress-line" style="--c:${R.color}">${pasos}</div>`;
    }

    renderBici() {
      const S = this.S(), E = S.estudiante;
      const ref = E.permiso ? E.ubicacion : S.paradas[E.parada].ll;
      const pts = MS.config.bicipol.map(b => ({ ...b, d: geo.dist(ref, b.ll), ...S.bici[b.id] })).sort((a, b) => a.d - b.d);
      return `<div class="sheet-head"><button class="icon-btn" style="box-shadow:none" data-a="volver" aria-label="Volver">${I('left')}</button><div class="grow"><h2 style="font-size:20px">BiciPOL</h2><small class="muted">Estaciones del campus</small></div><button class="btn btn-primary btn-sm" data-a="tab" data-v="bicipol">Reservar</button></div>
        ${pts.map((p, i) => `<div class="list-item"><span class="li-ic" style="color:var(--ok)">${I('bike')}</span><span class="grow"><b>${p.nombre}${i === 0 ? ' · más cercana' : ''}</b><small>${ui.fmtDist(p.d)} · ${Math.max(1, Math.round(p.d / 1.3 / 60))} min a pie</small></span><span style="text-align:right"><b class="num" style="font-size:20px">${Math.max(0, p.disp - p.reservadas)}</b><div class="muted" style="font-size:11px">de ${p.total}</div></span></div>`).join('')}`;
    }

    renderSearch() {
      return `<div class="search-panel fade-in">
        <div class="search-input">${I('search', 's16')}<input data-r="q" placeholder="Buscar parada" value="${ui.esc(this.q)}"/><button data-a="cerrarBuscar" aria-label="Cerrar">${I('x', 's16')}</button></div>
        <div data-r="results"></div></div>`;
    }
    bindSearch() {
      const i = this.screen.querySelector('[data-r=q]');
      i.addEventListener('input', () => { this.q = i.value; this.updateSearchList(); });
      this.updateSearchList();
    }
    updateSearchList() {
      const S = this.S(), E = S.estudiante;
      const box = this.screen.querySelector('[data-r=results]'); if (!box) return;
      const ref = E.permiso ? E.ubicacion : null;
      const item = (p, extra = '') => {
        const pr = sim.proximos(p.id, 1)[0];
        const d = ref ? geo.dist(ref, p.ll) : null;
        return `<button class="list-item" data-a="parada" data-v="${p.id}"><span class="li-ic">${I('pin')}</span><span class="grow"><b>${p.nombre}${extra}</b><small>${!p.subida ? 'Solo descenso · ' : ''}${d != null ? ui.fmtDist(d) + ' · ' : ''}${pr ? `Próximo bus: ${ui.fmtEta(pr.eta).v} ${ui.fmtEta(pr.eta).u}` : 'Sin buses próximos'}</small></span>${I('right', 's16')}</button>`;
      };
      const all = Object.values(S.paradas).filter(p => !p.base);
      if (this.q) {
        const q = this.q.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
        const r = all.filter(p => p.nombre.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(q));
        box.innerHTML = r.length ? r.map(p => item(p)).join('') : '<div class="muted" style="padding:12px">No se encontraron paradas.</div>';
        return;
      }
      const cer = ref ? this.cercana() : null;
      const frec = ['terminal', 'fcsh', 'garita'].map(id => S.paradas[id]);
      const orden = ref ? all.slice().sort((a, b) => geo.dist(ref, a.ll) - geo.dist(ref, b.ll)) : all;
      box.innerHTML = `${cer ? `<div class="sec-label">Parada más cercana</div>${item(cer)}` : ''}
        <div class="sec-label">Frecuentes</div>${frec.map(p => item(p)).join('')}
        <div class="sec-label">Todas las paradas</div>${orden.map(p => item(p)).join('')}`;
    }

    renderPage() {
      const S = this.S(), E = S.estudiante;
      if (this.tab === 'bicipol') return this.renderBiciPol();
      if (this.tab === 'alertas') {
        return `<h1>Alertas</h1><p class="muted" style="margin:0 0 16px">Avisos generados por la operación en tiempo real.</p>
          ${E.notifs.length ? E.notifs.map(n => `<div class="list-item"><span class="li-ic">${I(n.icono || 'bell')}</span><span class="grow"><b>${ui.esc(n.titulo)}</b><small>${ui.esc(n.detalle)} · ${ui.fmtClock(n.t)}</small></span></div>`).join('') : '<div class="muted">Sin alertas por ahora.</div>'}`;
      }
      return `<h1>Perfil</h1><p class="muted" style="margin:0 0 16px">Preferencias y privacidad.</p>
        <div class="list-item"><span class="li-ic">${I('pin')}</span><span class="grow"><b>Ubicación</b><small>${E.permiso ? 'Activada · solo para validar tu espera' : 'Desactivada'}</small></span><button class="btn btn-sm ${E.permiso ? 'btn-primary' : 'btn-secondary'}" data-a="permisoToggle">${E.permiso ? 'Activa' : 'Activar'}</button></div>
        <div class="list-item"><span class="li-ic">${I('bell')}</span><span class="grow"><b>Avisos de llegada</b><small>Cuando tu bus esté a 3 min</small></span><button class="btn btn-sm ${E.alertasActivas ? 'btn-primary' : 'btn-secondary'}" data-a="alertasToggle">${E.alertasActivas ? 'Activados' : 'Desactivados'}</button></div>
        <div class="list-item"><span class="li-ic">${I('walk')}</span><span class="grow"><b>Ubicación de prueba</b><small>${E.lejos ? 'Lejos de FCSH' : 'Junto a FCSH'}</small></span><button class="btn btn-sm btn-secondary" data-a="lejos">Cambiar</button></div>
        <div class="note">Tu ubicación no se muestra a otras personas. En el mapa solo ves cuánta gente hay por parada.</div>`;
    }

    qr(code) {
      let h = 0; for (const ch of code) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
      const n = 21; let r = '';
      const finder = (x, y) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        let on;
        if (finder(x, y)) { const fx = x >= n - 7 ? x - (n - 7) : x, fy = y >= n - 7 ? y - (n - 7) : y; on = fx === 0 || fx === 6 || fy === 0 || fy === 6 || (fx >= 2 && fx <= 4 && fy >= 2 && fy <= 4); }
        else { h = (h * 1103515245 + 12345) >>> 0; on = (h >>> 16) % 2 === 0; }
        if (on) r += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
      }
      return `<svg viewBox="-1 -1 23 23" width="132" height="132" fill="#0F172A" style="background:#fff;border-radius:8px">${r}</svg>`;
    }

    renderBiciPol() {
      const S = this.S(), E = S.estudiante, B = E.bici;
      const ref = E.permiso ? E.ubicacion : S.paradas[E.parada].ll;
      const mmss = s => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
      const est = MS.config.bicipol.map(b => ({ ...b, d: geo.dist(ref, b.ll), ...S.bici[b.id] })).sort((a, b) => a.d - b.d);
      let activa = '';
      if (B && B.estado === 'reservada') {
        const st = MS.config.bicipol.find(b => b.id === B.est);
        activa = `<div class="bici-card"><div class="bh"><span class="chip ok">${I('check', 's14')}Reserva activa</span><span class="num muted">${B.codigo}</span></div>
          <div style="display:flex;gap:14px;align-items:center">${this.qr(B.codigo)}<div><b style="font-size:16px">${st.nombre}</b><div class="muted" style="font-size:12px;margin:4px 0 8px">Muestra este código al encargado de la estación para retirar la bicicleta.</div>
          <div class="muted" style="font-size:12px">La reserva vence en</div><div class="num" style="font-size:30px;font-weight:700;line-height:1">${mmss(B.vence - S.reloj)}</div></div></div>
          <div style="display:flex;gap:8px;margin-top:12px"><button class="btn btn-primary btn-sm" style="flex:1" data-a="retirar">${I('bike', 's16')}Retirar bicicleta</button><button class="btn btn-secondary btn-sm" data-a="cancelarBici">Cancelar</button></div>
          <div class="muted" style="font-size:11px;margin-top:8px"><span class="tag-sim">DEMO</span> El retiro lo valida el personal de la estación con el QR.</div></div>`;
      } else if (B && B.estado === 'prestamo') {
        const rest = B.vence - S.reloj, tot = S.params.prestamoBiciMin * 60, tarde = rest < 0;
        activa = `<div class="bici-card ${tarde ? 'late' : ''}"><div class="bh"><span class="chip ${tarde ? 'lleno' : 'ok'}">${I(tarde ? 'alert' : 'bike', 's14')}${tarde ? 'Tiempo cumplido' : 'Préstamo en curso'}</span><span class="num muted">Bici ${B.bici}</span></div>
          <div class="muted" style="font-size:12px">${tarde ? 'Devuelve la bicicleta en la estación más cercana' : 'Tiempo restante'}</div><div class="num" style="font-size:40px;font-weight:700;line-height:1.1;color:${tarde ? 'var(--lleno)' : 'var(--txt)'}">${tarde ? '+' + mmss(-rest) : mmss(rest)}</div>
          <div class="bar" style="margin:8px 0 12px"><i style="width:${Math.min(100, (1 - Math.max(0, rest) / tot) * 100)}%;background:${tarde ? 'var(--lleno)' : 'var(--ok)'}"></i></div>
          <div class="muted" style="font-size:12px;margin-bottom:6px">Devolver en:</div>
          <div style="display:flex;gap:8px">${est.map(s => `<button class="btn btn-secondary btn-sm" style="flex:1" data-a="devolver" data-v="${s.id}">${s.nombre.replace('Estación ', '')}</button>`).join('')}</div></div>`;
      }
      return `<h1>BiciPOL</h1><p class="muted" style="margin:0 0 14px">Préstamo gratuito de BiciESPOL · Bienestar Politécnico</p>
        ${activa}
        <div class="sec-label">Estaciones</div>
        ${est.map((s, i) => { const libres = Math.max(0, s.disp - s.reservadas);
          return `<div class="list-item"><span class="li-ic" style="color:var(--ok)">${I('bike')}</span><span class="grow"><b>${s.nombre}${i === 0 ? ' · más cercana' : ''}</b><small>${ui.fmtDist(s.d)} · actualizado ${ui.ago(S.reloj, s.act || S.reloj - 30)}</small></span>
            <span style="text-align:right;margin-right:6px"><b class="num" style="font-size:22px">${libres}</b><div class="muted" style="font-size:11px">de ${s.total}</div></span>
            <button class="btn btn-sm ${B || !libres ? 'btn-secondary' : 'btn-primary'}" data-a="reservar" data-v="${s.id}" ${B || !libres ? 'disabled' : ''}>Reservar</button></div>`; }).join('')}
        <div class="note">Reserva de ${S.params.reservaBiciMin} min (prueba) y préstamo de ${S.params.prestamoBiciMin} min según Bienestar Politécnico. Se retira con carné o Académico.</div>`;
    }
  }

  MS.StudentApp = StudentApp;
})(window.MS);
