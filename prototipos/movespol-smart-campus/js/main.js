/* Arranque del prototipo MoveSpol — vistas y barra de demostración */
window.MS = window.MS || {};
(function (MS) {
  const { ui, store } = MS;
  const VISTAS = [['integrada', 'Vista integrada'], ['estudiante', 'Estudiante'], ['admin', 'Servicios Generales'], ['conductor', 'Conductor']];

  function start() {
    if (!window.L) {
      document.body.innerHTML = '<div style="padding:40px;font-family:Manrope,sans-serif">No se pudo cargar el mapa (Leaflet). Verifica tu conexión a internet y recarga la página.</div>';
      return;
    }
    MS.sim.init('A');
    const bar = document.querySelector('[data-r=bar]');
    const stage = document.querySelector('[data-r=stage]');
    let vista = new URLSearchParams(location.hash.slice(1)).get('vista') || 'integrada';
    window.addEventListener('hashchange', () => { const v = new URLSearchParams(location.hash.slice(1)).get('vista'); if (v && v !== vista) { vista = v; apply(); } });
    let demoOpen = false;

    MS.apps = {
      student: new MS.StudentApp(stage.querySelector('[data-r=student]')),
      admin: new MS.AdminApp(stage.querySelector('[data-r=admin]')),
      driver: new MS.DriverApp(stage.querySelector('[data-r=driver]')),
    };

    function renderBar() {
      const S = MS.state();
      bar.innerHTML = `<span class="brand">${ui.iso(18, true)}MoveSpol · prototipo</span>
        <div class="seg">${VISTAS.map(([k, l]) => `<button class="${vista === k ? 'on' : ''}" data-v="${k}">${l}</button>`).join('')}</div>
        <button class="guia-btn" data-a="guia">${ui.icon('play', 's16')}Ver demostración guiada</button>
        <span class="dnote">${MS.ESCENARIOS[S.escenario].nombre}</span>
        <div class="clock"><span class="num" style="color:#fff;font-size:15px">${ui.fmtClockS(S.reloj)}</span>${S.velocidad !== 1 ? `<span class="speed-tag">ACELERADO ${S.velocidad}x</span>` : '<span class="dnote">tiempo real 1x</span>'}${!S.corriendo ? '<span class="speed-tag" style="background:#64748B">PAUSA</span>' : ''}
        <button class="seg" style="padding:6px 10px;color:#fff;font-weight:700" data-a="demo">${ui.icon('sliders', 's16')} Panel de demostración</button></div>`;
    }
    bar.addEventListener('click', e => {
      const v = e.target.closest('[data-v]');
      if (v) { vista = v.dataset.v; location.hash = 'vista=' + vista; apply(); }
      if (e.target.closest('[data-a=demo]')) { demoOpen = !demoOpen; renderDemo(); }
      if (e.target.closest('[data-a=guia]') && MS.guia) MS.guia.abrir();
    });
    const demo = document.querySelector('[data-r=demo]');
    function renderDemo() {
      demo.innerHTML = demoOpen ? `<div style="position:fixed;top:56px;right:12px;z-index:6000;width:520px;box-shadow:0 20px 50px rgba(15,23,42,.3);border-radius:16px;background:#fff">${MS.demoPanelHtml()}</div>` : '';
    }
    MS.cerrarDemo = () => { demoOpen = false; renderDemo(); };
    MS.irVista = v => { vista = v; if (location.hash !== '#vista=' + v) location.hash = 'vista=' + v; apply(); };
    /* Paso discreto hacia la tablet del conductor dentro de la vista integrada. */
    MS.irConductor = () => {
      if (vista !== 'integrada' && vista !== 'conductor') { vista = 'integrada'; location.hash = 'vista=integrada'; apply(); }
      setTimeout(() => {
        const w = stage.querySelector('.w-driver'); if (!w) return;
        w.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        w.classList.remove('pulse'); void w.offsetWidth; w.classList.add('pulse');
      }, vista === 'integrada' ? 450 : 50);
    };
    demo.addEventListener('click', e => { const t = e.target.closest('[data-a]'); if (t && MS.demoAction(t.dataset.a, t.dataset.v, t)) renderDemo(); });
    demo.addEventListener('change', e => { const t = e.target; if (t.dataset.demo && MS.demoAction('demoChange', t.value, t)) renderDemo(); });

    function apply() {
      stage.dataset.view = vista;
      renderBar();
      MS.apps.admin.collapsed = vista === 'integrada'; MS.apps.admin.renderSide();
      setTimeout(() => {
        const st = MS.apps.student; if (st.map) st.map.invalidate();
      }, 120);
      setTimeout(() => { const am = MS.apps.admin.map; am.map.invalidateSize(); am.fit(); }, 400);
    }
    let lastBar = 0;
    if (/[?&]guia=1/.test(location.search)) setTimeout(() => MS.guia && MS.guia.abrir(), 600);
    store.subscribe(() => { const n = performance.now(); if (n - lastBar > 500 && !MS.hold) { lastBar = n; renderBar(); if (demoOpen && !demo.contains(document.activeElement)) renderDemo(); } });
    apply();
  }
  window.addEventListener('DOMContentLoaded', start);
})(window.MS);
