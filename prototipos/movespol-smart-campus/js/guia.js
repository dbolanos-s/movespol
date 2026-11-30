/* Demostración guiada — «Así funciona MoveSpol». Historia de 3:40 sobre la Vista integrada.
   Usa el mismo estado del simulador que las tres interfaces; cada paso ejecuta acciones reales del prototipo. Sin voz: subtítulos. */
window.MS = window.MS || {};
(function (MS) {
  const { ui, sim } = MS;
  const I = ui.icon;
  const CW = 2400, CH = 1350;            // lienzo 16:9 que se escala a la pantalla
  const DUR = 220;
  const BUS_REF = '5097';

  const ESCENAS = [
    { t: 0, titulo: 'Pedro enfrenta el problema', foco: 'student' },
    { t: 15, titulo: 'Servicios Generales identifica el problema', foco: 'admin' },
    { t: 45, titulo: 'Evaluar antes de decidir', foco: 'admin' },
    { t: 75, titulo: 'El conductor recibe la decisión', foco: 'driver' },
    { t: 115, titulo: 'Ocupación y ubicación del bus', foco: 'admin' },
    { t: 140, titulo: 'Pedro consulta la aplicación', foco: 'student' },
    { t: 185, titulo: 'Monitoreo de las paradas', foco: 'admin' },
    { t: 205, titulo: 'Resultado para los tres actores', foco: null },
  ];

  const A = () => MS.apps.admin, E = () => MS.apps.student, D = () => MS.apps.driver, S = () => MS.state();
  const recCaso = () => S().recs.find(r => r.stopId === 'garita' && (r.estado === 'nueva' || r.estado === 'aplicada'));
  const recNueva = () => S().recs.find(r => r.stopId === 'garita' && r.estado === 'nueva');
  const busPend = () => S().buses.find(b => b.instruccion && !b.instruccion.confirmada);

  /* Subtítulos: texto fijo o función que lee el estado real. */
  const SUBS = [
    [0, 7, 'Este es Pedro. Acaba de perder el bus en Garita y no sabe cuándo llegará el siguiente.'],
    [7, 15, 'Mientras él espera, Servicios Generales enfrenta el desafío de atender a los estudiantes que continúan llegando.'],
    [15, 25, 'Desde el Centro de Control, Servicios Generales puede observar lo que sucede en las paradas y conocer qué unidades se encuentran disponibles.'],
    [25, 35, 'Cuando aumenta la concentración de estudiantes, MoveSpol permite identificar dónde podría necesitarse una respuesta.'],
    [35, 45, () => { const a = S().alertas.find(x => x.key === 'cap:garita' && !x.cerrada); return a ? `Alerta del simulador: ${a.titulo.toLowerCase()}. ${a.detalle}.` : 'Con la demanda actual, las reglas del simulador no generan una alerta de capacidad en Garita.'; }],
    [45, 53, 'MoveSpol no se limita a generar alertas. También permite evaluar posibles decisiones antes de ejecutarlas.'],
    [53, 64, 'Servicios Generales puede comparar la situación actual con una propuesta…'],
    [64, 75, () => { const g = MS.guia.whatif; if (!g) return '…y comprobar si asignar otra unidad mejoraría la atención sin comprometer la cobertura de otras rutas.'; return g.alternativa ? `La primera propuesta no era viable. Se evalúa ${g.alternativa} como alternativa.` : '…y comprobar si asignar otra unidad mejoraría la atención sin comprometer la cobertura de otras rutas.'; }],
    [75, 86, 'Una vez autorizada la decisión, la instrucción llega a la pantalla del conductor.'],
    [86, 97, () => busPend() ? 'Instrucción pendiente: el conductor puede consultar su recorrido y confirmarla cuando la unidad está detenida.' : 'Desde allí puede consultar su recorrido y confirmar las indicaciones cuando la unidad está detenida.'],
    [97, 115, 'Así, Servicios Generales y el conductor comparten información operativa sin depender de comunicaciones rutinarias por radio.'],
    [115, 127, 'Para complementar esta información, MoveSpol propone incorporar un contador de pasajeros y seguimiento GPS.'],
    [127, 140, 'Así, Servicios Generales podría conocer la ubicación y ocupación estimada de cada unidad y usar esos datos para decidir mejor.'],
    [140, 150, 'Ahora volvamos a Pedro. Mientras Servicios Generales coordina la operación…'],
    [150, 163, '…él puede consultar qué buses atienden Garita, cuál es su recorrido y cuánto falta para que llegue el siguiente.'],
    [163, 175, 'Ya no necesita depender únicamente de ver si aparece un bus:'],
    [175, 185, 'cuenta con información para decidir cómo movilizarse.'],
    [185, 195, 'Con las cámaras propuestas para Garita, FCSH y Terminal, el sistema también podría estimar la concentración de estudiantes en las zonas de espera.'],
    [195, 205, 'Esto permitiría complementar la información de los buses con lo que sucede en las paradas.'],
    [205, 213, 'Pedro necesita llegar. El conductor necesita instrucciones claras. Y Servicios Generales necesita coordinar mejor sus recursos.'],
    [213, 220, 'MoveSpol conecta estas necesidades en una sola plataforma.'],
  ];

  /* Notas que distinguen simulación de registros investigados. */
  const NOTAS = [
    [0, 45, 'Escenario simulado de las 08:30 · tasa de abordaje en Garita según el registro del 17/11'],
    [45, 115, 'Valores calculados por el motor de simulación · no son mediciones en vivo'],
    [115, 140, 'Conteo simulado · prototipo físico propuesto: ESP32, 2 × HC-SR04 y GPS NEO-6M'],
    [140, 185, 'Tiempos de llegada estimados por el simulador'],
    [185, 205, 'Detección de personas con YOLO: simulación experimental'],
  ];

  /* Acciones en el tiempo. Cada una se ejecuta una sola vez al cruzar su instante. */
  const pasos = [];
  const at = (t, fn) => pasos.push({ t, fn });
  const hl = (t, sel, dur = 2.2) => at(t, () => { MS.guia.marca = { sel, hasta: t + dur }; });
  const click = (t, sel) => at(t, () => { const el = document.querySelector(sel); if (el && !el.disabled) el.click(); });
  const enlace = (t, de, a) => at(t, () => MS.guia.enlace(de, a));

  // Escena 1
  at(0.4, () => { E().setSheet('intermedio'); });
  enlace(12, 'student', 'admin');
  // Escena 2
  at(15, () => { const a = A(); a.select('stop', 'garita'); a.map.userMoved = true; a.map.focus(S().paradas.garita.ll, 16); });
  at(18, () => { A().map.setCapa('concentracion', true); A().renderLayers(); });
  at(21, () => { sim.agregarPersonas('garita', 40); MS.guia.flash = { txt: '+40 personas en Garita (simulación)', hasta: 27 }; });
  hl(30, '.ctx .cap-alert', 4);
  at(36, () => { const el = document.querySelector('.ctx .rec'); if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
  hl(37, '.ctx .rec', 6);
  // Escena 3
  hl(46, '.ctx .rec [data-a=just]', 1.8);
  click(47.6, '.ctx .rec [data-a=just]');
  at(48.4, () => { const el = document.querySelector('.ctx .rec .just'); if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
  hl(54, '.ctx .rec [data-a=whatif]', 1.8);
  at(55.6, () => { const r = recNueva(); if (r) A().openModal({ t: 'whatif', id: r.id }); });
  at(58, () => { const r = recNueva(); if (!r) return; const w = sim.whatIf(r); MS.guia.whatif = { veredicto: w.veredicto };
    if (w.veredicto !== 'ok') { const alt = sim.candidatos().find(b => b.id !== r.busId && sim.whatIf({ ...r, busId: b.id }).veredicto === 'ok');
      if (alt) { r.busId = alt.id; MS.guia.whatif.alternativa = alt.nombre; A().renderModal(); } } });
  hl(60, '.modal .compare .prop', 6);
  hl(67, '.modal .concl', 5);
  // Escena 4
  hl(74.6, '.modal [data-a=aplicar]', 1.6);
  at(76.2, () => { const b = document.querySelector('.modal [data-a=aplicar]'); const r = recNueva(); if (b && !b.disabled && r && sim.whatIf(r).veredicto === 'ok') b.click(); });
  at(77, () => { const el = document.querySelector('.ctx .res-list'); if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
  enlace(77.4, 'admin', 'driver');
  hl(80, '.w-driver .ins-card', 5);
  hl(95, '.w-driver .ins-card [data-a=aceptar]', 2);
  at(97, () => { const b = busPend(); const btn = document.querySelector('.w-driver .ins-card [data-a=aceptar]'); if (b && btn && !btn.disabled) btn.click(); });
  hl(99, '.w-driver .stepper', 4);
  hl(104, '.ctx .res-list', 5);
  // Escena 5
  at(115.5, () => { const r = recCaso(); const id = r ? r.busId : BUS_REF; A().openModal({ t: 'unidad', id }); });
  at(117, () => { const d = document.querySelector('.modal details.tech'); if (d) d.open = true; const m = document.querySelector('.modal'); if (m) m.scrollTop = 0; });
  hl(118, '.modal .occ-box', 3);
  at(121, () => { const d = document.querySelector('.modal details.tech'); if (d) d.scrollIntoView({ block: 'start', behavior: 'smooth' }); });
  hl(122, '.modal [data-a=sensor][data-d="1"]', 1.6);
  click(123.6, '.modal [data-a=sensor][data-d="1"]');
  hl(124, '.modal .tech .mini-stat', 3);
  hl(129, '.modal [data-a=sensor][data-d="-1"]', 1.6);
  click(130.6, '.modal [data-a=sensor][data-d="-1"]');
  hl(131, '.modal .tech .log', 4);
  hl(135, '.w-driver .card.occ', 3);
  at(139, () => { A().modal = null; A().renderModal(); });
  // Escena 6
  at(141, () => { E().selStop('garita'); E().setSheet('expandido'); });
  hl(151, '.w-student .sheet', 5);
  at(160, () => { const lista = sim.proximos('garita', 4); const x = lista.find(y => y.b.id === (recCaso() || {}).busId) || lista[0]; if (x) E().selBus(x.b.id); });
  hl(161, '.w-student .sheet', 6);
  at(176, () => { const st = E(); st.modo = 'parada'; st.busSel = null; st.map.select(S().estudiante.parada, null); st.setSheet('intermedio'); st.render(true); });
  // Escena 7
  at(185, () => { const a = A(); a.sel = null; a.map.select(null, null); a.map.setCapa('concentracion', true); a.map.setCapa('camaras', true); a.map.userMoved = false; a.map.fit(); a.render(true); });
  at(188, () => A().openModal({ t: 'cam', id: 'garita' }));
  hl(189, '.modal .cam-view', 4);
  at(196, () => A().openModal({ t: 'cam', id: 'fcsh' }));
  hl(197, '.modal .mini-stat', 4);
  at(203.5, () => { A().modal = null; A().renderModal(); });
  // Escena 8
  at(205, () => { MS.guia.beneficios = true; });
  at(214, () => { MS.guia.cierre = true; });

  const G = MS.guia = {
    activo: false, jugando: false, t: 0, sub: true, marca: null, flash: null, beneficios: false, cierre: false, whatif: null,

    abrir() {
      if (this.activo) return;
      this.activo = true;
      if (MS.cerrarDemo) MS.cerrarDemo();
      document.body.classList.add('guia-on');
      this.stage = document.querySelector('[data-r=stage]');
      if (MS.irVista) MS.irVista('integrada');
      this.root = document.createElement('div'); this.root.className = 'guia'; this.stage.appendChild(this.root);
      this.root.innerHTML = `<svg class="g-link" viewBox="0 0 ${CW} ${CH}"><path data-r="lp" d=""/><circle data-r="lc" r="14"/></svg>
        <div class="g-ring" data-r="ring"></div>
        <div class="g-flash" data-r="flash"></div>
        <div class="g-ben" data-r="ben"></div>
        <div class="g-panel" data-r="panel"></div>
        <div class="g-cierre" data-r="cierre"><div>${ui.logo(120)}<h2>De esperar a ciegas a decidir con certeza</h2><p>Escenario simulado · capacidades, concentración y tiempos estimados no son mediciones reales</p></div></div>`;
      this.$ = s => this.root.querySelector(`[data-r=${s}]`);
      this.root.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) this.cmd(b.dataset.g); });
      this._onResize = () => this.escalar(); window.addEventListener('resize', this._onResize);
      this._onKey = e => { if (e.key === ' ') { e.preventDefault(); this.cmd('play'); } if (e.key === 'Escape' && !document.fullscreenElement) this.cmd('salir'); };
      window.addEventListener('keydown', this._onKey);
      this.reiniciar();
      this.loop();
    },
    cerrar() {
      this.activo = false; this.jugando = false;
      cancelAnimationFrame(this.raf);
      window.removeEventListener('resize', this._onResize); window.removeEventListener('keydown', this._onKey);
      if (this.root) this.root.remove();
      document.body.classList.remove('guia-on');
      this.stage.style.transform = ''; this.stage.style.left = '';
      ['student', 'admin', 'driver'].forEach(k => this.stage.querySelector('.w-' + k).classList.remove('gfoco', 'gdim'));
      if (document.fullscreenElement) document.exitFullscreen();
      if (!S().corriendo) sim.toggle();
      if (MS.irVista) MS.irVista('integrada');
    },
    reiniciar() {
      // Estado inicial reproducible: escenario A a las 08:30, analista en turno, tiempo real.
      sim.init('A', 8 * 3600 + 30 * 60);
      const st = S(); st.modo = 'analista'; st.velocidad = 1; st.corriendo = true;
      Object.assign(st.estudiante, { parada: 'garita', permiso: true, ruta: null, ubicacion: [-2.15262, -79.95398], lejos: false });
      const a = A(); const l = a.root.querySelector('[data-r=login]'); if (l) l.remove();
      a.modal = null; a.drawer = null; a.openRec = null; a.sel = null; a.mod = 'ops'; a.renderSide(); a.renderDrawer(); a.renderModal();
      a.map.setCapa('concentracion', false); a.map.setCapa('camaras', false); a.map.userMoved = false; a.map.fit(); a.render(true);
      const e = E(); e.vista = 'mapa'; e.tab = 'mapa'; e.buscando = false; e.renderShell(); e.selStop('garita');
      const d = D(); d.busId = '5093'; d.iniciado = true; d.pantalla = 'ruta'; d.render(true);
      this._ben = null; this.t = 0; this.idx = 0; this.marca = null; this.flash = null; this.beneficios = false; this.cierre = false; this.whatif = null;
      pasos.sort((x, y) => x.t - y.t);
      this.jugando = true; this.last = performance.now();
      this.escalar();
    },
    cmd(c) {
      if (c === 'play') { if (this.t >= DUR) { this.reiniciar(); return; } this.jugando = !this.jugando; this.last = performance.now(); if (S().corriendo !== this.jugando) sim.toggle(); }
      if (c === 'reiniciar') this.reiniciar();
      if (c === 'cc') this.sub = !this.sub;
      if (c === 'full') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); }
      if (c === 'salir') this.cerrar();
      this.pintar(true);
    },
    escalar() {
      const k = Math.min(innerWidth / CW, innerHeight / CH);
      this.k = k;
      this.stage.style.transform = `scale(${k})`;
      this.stage.style.left = Math.max(0, (innerWidth - CW * k) / 2) + 'px';
      setTimeout(() => { A().map.invalidate(); if (E().map) E().map.invalidate(); }, 80);
    },
    loop() {
      if (!this.activo) return;
      const now = performance.now();
      if (this.jugando) {
        this.t = Math.min(DUR, this.t + (now - this.last) / 1000);
        while (this.idx < pasos.length && pasos[this.idx].t <= this.t) { try { pasos[this.idx].fn(); } catch (err) { console.warn('guía', err); } this.idx++; }
        if (this.t >= DUR) { this.jugando = false; if (S().corriendo) sim.toggle(); }
      }
      this.last = now;
      this.pintar();
      this.raf = requestAnimationFrame(() => this.loop());
    },
    escena() { let e = ESCENAS[0]; for (const x of ESCENAS) if (this.t >= x.t) e = x; return e; },
    rectDe(sel) {
      const el = document.querySelector(sel); if (!el) return null;
      const r = el.getBoundingClientRect(), s = this.stage.getBoundingClientRect();
      if (!r.width) return null;
      return { x: (r.left - s.left) / this.k, y: (r.top - s.top) / this.k, w: r.width / this.k, h: r.height / this.k };
    },
    enlace(de, a) {
      const c = k => { const r = this.rectDe('.w-' + k + (k === 'student' ? ' .phone' : k === 'admin' ? ' .slot-admin' : ' .slot-driver')); return r ? [r.x + r.w / 2, r.y + r.h / 2] : [0, 0]; };
      const [x1, y1] = c(de), [x2, y2] = c(a);
      const mx = (x1 + x2) / 2, my = Math.min(y1, y2) - 120;
      this.link = { d: `M${x1},${y1} Q${mx},${my} ${x2},${y2}`, t0: this.t, dur: 1.6 };
    },
    pintar(force) {
      const e = this.escena(); const t = this.t;
      // foco
      for (const k of ['student', 'admin', 'driver']) {
        const w = this.stage.querySelector('.w-' + k);
        const on = e.foco === k; const dim = e.foco && !on && !this.cierre;
        w.classList.toggle('gfoco', on); w.classList.toggle('gdim', !!dim);
      }
      // marca sobre el elemento destacado
      const ring = this.$('ring');
      const m = this.marca && t <= this.marca.hasta ? this.rectDe(this.marca.sel) : null;
      if (m) { ring.style.cssText = `display:block;left:${m.x - 8}px;top:${m.y - 8}px;width:${m.w + 16}px;height:${m.h + 16}px`; } else ring.style.display = 'none';
      // enlace animado entre paneles
      const lp = this.$('lp'), lc = this.$('lc');
      if (this.link && t - this.link.t0 <= this.link.dur + 0.6) {
        lp.setAttribute('d', this.link.d); const p = Math.min(1, (t - this.link.t0) / this.link.dur);
        const L = lp.getTotalLength(); const pt = lp.getPointAtLength(L * p);
        lp.style.strokeDashoffset = L * (1 - p); lp.style.strokeDasharray = L; lp.style.opacity = 1;
        lc.setAttribute('cx', pt.x); lc.setAttribute('cy', pt.y); lc.style.opacity = 1;
      } else { lp.style.opacity = 0; lc.style.opacity = 0; }
      // aviso breve
      const fl = this.$('flash');
      fl.style.display = this.flash && t <= this.flash.hasta ? 'block' : 'none'; if (this.flash) fl.textContent = this.flash.txt;
      // beneficios y cierre
      const benHtml = this.beneficios ? [['student', 'Pedro', 'Información para decidir'], ['admin', 'Servicios Generales', 'Datos para coordinar'], ['driver', 'Conductor', 'Instrucciones claras']].map(([k, q, f]) => {
        const r = this.rectDe('.w-' + k + (k === 'student' ? ' .phone' : k === 'admin' ? ' .slot-admin' : ' .slot-driver')); if (!r) return '';
        return `<div class="b" style="left:${Math.round(r.x + r.w / 2)}px;top:${Math.round(r.y + r.h - (k === 'student' ? 150 : 110))}px"><small>${q}</small>${f}</div>`; }).join('') : '';
      if (benHtml !== this._ben) { this._ben = benHtml; this.$('ben').innerHTML = benHtml; }
      this.$('cierre').classList.toggle('on', this.cierre);
      // panel de subtítulos y controles (se repinta solo si cambia)
      const sub = SUBS.find(s => t >= s[0] && t < s[1]) || (t >= DUR ? SUBS[SUBS.length - 1] : null);
      const txt = sub ? (typeof sub[2] === 'function' ? sub[2]() : sub[2]) : '';
      const nota = (NOTAS.find(n => t >= n[0] && t < n[1]) || [0, 0, ''])[2];
      const n = ESCENAS.indexOf(e) + 1;
      const key = [n, txt, nota, this.jugando, this.sub, Math.floor(t)].join('|');
      if (!force && key === this._key) { const bar = this.$('panel').querySelector('.prog i'); if (bar) bar.style.width = (t / DUR * 100) + '%'; return; }
      this._key = key;
      const mm = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
      this.$('panel').innerHTML = `
        <div class="ph"><span class="esc">Escena ${n} de ${ESCENAS.length}</span><b>${e.titulo}</b></div>
        <div class="sub ${this.sub ? '' : 'off'}">${this.sub ? txt : ''}</div>
        ${nota ? `<div class="nota">${I('info', 's14')}${nota}</div>` : '<div class="nota"></div>'}
        <div class="prog">${ESCENAS.map(x => `<span style="left:${x.t / DUR * 100}%"></span>`).join('')}<i style="width:${t / DUR * 100}%"></i></div>
        <div class="ctl">
          <button data-g="play" title="${this.jugando ? 'Pausar' : 'Reproducir'} (espacio)">${I(this.jugando ? 'pause' : 'play', 's16')}${this.jugando ? 'Pausar' : t >= DUR ? 'Repetir' : 'Reproducir'}</button>
          <button data-g="reiniciar">${I('reset', 's16')}Reiniciar</button>
          <button data-g="cc" class="${this.sub ? 'on' : ''}">CC Subtítulos</button>
          <button data-g="full">${I('swap', 's16')}Pantalla completa</button>
          <span class="tm">${mm(t)} / ${mm(DUR)}</span>
          <button data-g="salir" class="x">${I('x', 's16')}Salir</button>
        </div>`;
    },
  };
})(window.MS);
