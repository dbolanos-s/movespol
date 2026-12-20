/* Video de presentación y marco del prototipo */
(function () {
  const $ = id => document.getElementById(id);

  // El video se reproduce solo mientras está en pantalla (sin audio), salvo que la persona prefiera menos movimiento o lo pause
  const v = $('video'); let pausado = matchMedia('(prefers-reduced-motion: reduce)').matches, propio = false;
  v.addEventListener('pause', () => { if (!propio) pausado = true; propio = false; });
  v.addEventListener('play', () => { pausado = false; });
  new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (!pausado) v.play().catch(() => {}); } else if (!v.paused) { propio = true; v.pause(); } }, { threshold: .35 }).observe(v);

  // Prototipo: un solo marco; cambiar de vista no reinicia la simulación
  const VISTAS = {
    integrada: { w: 1545, h: 866, pasos: ['Entra a la consola con «Ingresar con cuenta institucional».', 'En el celular, toca «Comenzar» y confirma tu parada.', 'En la consola, elige Garita y revisa la recomendación.', 'Aplica la decisión y mira el aviso que llega al celular.'] },
    estudiante: { w: 900, h: 850, pasos: ['Toca «Comenzar» y elige cómo ubicarte.', 'Revisa los buses que vienen y si tendrán espacio.', 'Toca un bus para ver su recorrido.', 'Abre BiciPOL y reserva una bicicleta.'] },
    admin: { w: 1360, h: 800, pasos: ['Entra con «Ingresar con cuenta institucional».', 'Elige una parada del mapa para ver cuánta gente espera.', 'Simula el impacto de enviar otro bus.', 'Aplica la decisión: queda registrada.'] },
  };
  const marco = $('marco'), pasos = $('pasos'); let vista = innerWidth < 900 ? 'estudiante' : 'integrada', f = null;
  function ajustar() {
    const c = VISTAS[vista], W = marco.clientWidth, celular = W < 560;
    marco.classList.toggle('ancha', celular && vista !== 'estudiante');
    let w = c.w, h = c.h, k = W / w;
    if (vista === 'estudiante') { if (celular) { w = W; k = 1; h = Math.round(Math.min(innerHeight * .82, 780)); } else { w = Math.max(c.w, W); k = Math.min(1, W / w); w = W / k; } }
    else if (W / k > 0 && k > 1.1) { k = 1.1; w = W / k; }
    if (celular && vista !== 'estudiante') k = .62;
    marco.style.height = Math.round(h * k) + (marco.classList.contains('ancha') ? 14 : 0) + 'px';
    if (f) Object.assign(f.style, { width: w + 'px', height: h + 'px', transform: k === 1 ? 'none' : `scale(${k})` });
  }
  function poner(nueva) {
    vista = nueva;
    document.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === vista));
    $('completa').href = 'app/index.html#vista=' + vista;
    pasos.innerHTML = `<h3>Qué probar</h3><ol>${VISTAS[vista].pasos.map(p => `<li><span>${p}</span></li>`).join('')}</ol>`;
    if (f) f.contentWindow.location.replace(f.src.split('#')[0] + '#vista=' + vista);
    ajustar();
    const a = marco.classList.contains('ancha'); $('desliza').hidden = !a; marco.scrollLeft = !a ? 0 : vista === 'admin' ? (marco.scrollWidth - marco.clientWidth) / 2 : 0;
  }
  document.querySelectorAll('[data-v]').forEach(b => b.addEventListener('click', () => poner(b.dataset.v)));
  addEventListener('resize', ajustar);
  poner(vista);
  new IntersectionObserver((es, o) => { if (!es[0].isIntersecting) return; o.disconnect();
    f = document.createElement('iframe'); f.title = 'Prototipo interactivo de MoveSpol'; f.allow = 'geolocation'; f.src = 'app/index.html?embed=1#vista=' + vista;
    f.addEventListener('load', () => { const c = marco.querySelector('.cargando'); if (c) c.remove(); });
    marco.append(f); ajustar();
  }, { rootMargin: '500px' }).observe(marco);

  // App y consola explicadas: cada paso lleva a su momento del video, y el video marca el paso en curso
  document.querySelectorAll('.rec').forEach(s => {
    const z = s.querySelector('video'), bs = [...s.querySelectorAll('[data-t]')], pb = s.querySelector('.pausa'); let quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, actual = -1;
    const marcar = () => { const n = bs.findIndex(b => z.currentTime >= +b.dataset.t - .05 && z.currentTime < +b.dataset.f); if (n === actual) return; actual = n; bs.forEach((b, i) => b.setAttribute('aria-current', i === n ? 'step' : 'false')); };
    // Se descarga completo (1 a 3 MB) para poder saltar entre pasos en cualquier servidor
    let carga; const cargar = () => carga = carga || fetch(z.querySelector('source').src).then(r => r.ok ? r.blob() : Promise.reject()).then(b => new Promise(ok => { z.addEventListener('loadedmetadata', ok, { once: true }); z.src = URL.createObjectURL(b); })).catch(() => {});
    const tocar = () => cargar().then(() => { if (!quieto) z.play().catch(() => {}); }), txt = () => { const a = z.paused; pb.textContent = a ? 'Reproducir' : 'Pausar'; pb.setAttribute('aria-label', a ? 'Reproducir video' : 'Pausar video'); };
    z.loop = true; z.addEventListener('timeupdate', marcar); z.addEventListener('seeked', marcar); z.addEventListener('play', txt); z.addEventListener('pause', txt); txt();
    bs.forEach(b => b.addEventListener('click', () => { quieto = false; cargar().then(() => { z.currentTime = +b.dataset.t + .02; tocar(); }); }));
    pb.addEventListener('click', () => { if (z.paused) { quieto = false; tocar(); } else { quieto = true; z.pause(); } });
    new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (!quieto) tocar(); } else z.pause(); }, { threshold: .3 }).observe(z);
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); cargar(); } }, { rootMargin: '400px' }).observe(z);
  });

  const NOTA = { hoy: 'Es lo que puedes probar arriba. Todo corre en tu navegador, sin servidor: no sincroniza entre dispositivos.', plan: 'Es la propuesta del reporte final. Depende de autorizaciones de ESPOL911, GTSI y Servicios Generales.' };
  const arq = k => { ['hoy', 'plan'].forEach(x => { $('q-' + x).hidden = x !== k; }); $('q-nota').textContent = NOTA[k]; document.querySelectorAll('[data-q]').forEach(b => b.setAttribute('aria-pressed', b.dataset.q === k)); };
  document.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => arq(b.dataset.q))); arq('hoy');
})();
