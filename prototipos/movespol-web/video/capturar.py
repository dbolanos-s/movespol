"""Captura el prototipo REAL funcionando, cuadro a cuadro (reloj controlado), sin editar sus datos.
uso: python capturar.py app|sg <carpeta de cuadros> [segundos de prueba: 3,8,12]
Cada cuadro avanza 1/30 s: el motor, los temporizadores y las animaciones CSS van al mismo ritmo."""
import pathlib, subprocess, sys, time, json
from playwright.sync_api import sync_playwright

QUE, OUT = sys.argv[1], pathlib.Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True)
ARG = sys.argv[3] if len(sys.argv) > 3 else ''
PRUEBA = set(range(*map(int, ARG.split(':')))) if ':' in ARG else {round(float(x) * 30) for x in ARG.split(',')} if ARG else None  # 600:900 = solo esos cuadros (para repartir el trabajo)
WEB = pathlib.Path(__file__).resolve().parent.parent
PUERTO = 8820 + (min(PRUEBA) // 10 if PRUEBA else 0) + (500 if QUE == 'app' else 0)
FPS = 30

AYUDA = """
window.__an = new Map(); window.__pend = [];
window.__sync = now => { for (const a of document.getAnimations()) { if (!__an.has(a)) { try { a.pause(); } catch (e) { continue; } __an.set(a, now - (a.currentTime || 0)); }
    const t = now - __an.get(a), fin = a.effect ? a.effect.getComputedTiming().endTime : 0; try { if (t >= fin && fin !== Infinity) { a.finish(); __an.delete(a); } else a.currentTime = t; } catch (e) { __an.delete(a); } } };
window.__toca = sel => { const e = document.querySelector(sel); if (!e) return 'NO ' + sel; const r = e.getBoundingClientRect(), d = document.createElement('div');
    d.style.cssText = `position:fixed;z-index:99999;left:${r.x + r.width / 2}px;top:${r.y + r.height / 2}px;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:rgba(245,158,11,.38);border:3px solid #F59E0B;pointer-events:none`;
    document.body.append(d); d.animate([{ transform: 'scale(1.7)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: .45 }, { transform: 'scale(1.25)', opacity: 0 }], { duration: 750, fill: 'both' });
    setTimeout(() => { const x = document.querySelector(sel); if (x) x.click(); }, 340); setTimeout(() => d.remove(), 800); return 'ok'; };
window.__baja = (caja, hasta, ms = 700) => { const c = document.querySelector(caja); if (!c) return 'NO ' + caja; let y = hasta; if (typeof hasta === 'string') { const o = document.querySelector(hasta); if (!o) return 'NO ' + hasta; y = c.scrollTop + o.getBoundingClientRect().top - c.getBoundingClientRect().top - 60; }
    const y0 = c.scrollTop, t0 = performance.now(); y = Math.max(0, Math.min(y, c.scrollHeight - c.clientHeight)); const id = setInterval(() => { const u = Math.min(1, (performance.now() - t0) / ms), k = u * u * (3 - 2 * u); const z = document.querySelector(caja); if (z) z.scrollTop = y0 + (y - y0) * k; if (u === 1) clearInterval(id); }, 16); return 'ok'; };
window.__ve = (sel, ms = 800) => { const caja = () => { let c = document.querySelector(sel); while (c && (c = c.parentElement)) if (c.scrollHeight > c.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(c).overflowY)) return c; };
    const c = caja(); if (!c) return 'NO ' + sel; const y0 = c.scrollTop, y = Math.max(0, Math.min(c.scrollHeight - c.clientHeight, y0 + document.querySelector(sel).getBoundingClientRect().top - c.getBoundingClientRect().top - 12)), t0 = performance.now();
    const id = setInterval(() => { const u = Math.min(1, (performance.now() - t0) / ms), z = caja(); if (z) z.scrollTop = y0 + (y - y0) * u * u * (3 - 2 * u); if (u === 1) clearInterval(id); }, 16); return 'ok ' + y0 + '>' + Math.round(y); };
"""
FIT = "(()=>{const m=MS.apps.admin.map;m.map.invalidateSize({animate:false});m.fit()})()"
T = lambda s: f"__toca('{s}')"
if QUE == 'app':
    VP, DSF, VISTA, FIN = {'width': 393, 'height': 852}, 2.5, 'estudiante', 29
    PASOS = [(0, "MS.sim.agregarPersonas('garita',40)"), (1.8, T('[data-a=comenzar]')), (4.0, T('[data-a=permitir]')), (7.4, T('[data-a=grab]')), (11.0, T('.bus-card')),
             (12.6, "MS.apps.student.setSheet('expandido')"), (14.2, "__baja('[data-r=body]', 9999, 1600)"),
             (13.0, "(()=>{const r=MS.state().recs.find(r=>r.estado==='nueva');if(r)MS.sim.aplicarRec(r.id);return r?r.id:'sin rec'})()"),
             (17.4, "__baja('[data-r=body]', 0, 300)"), (17.7, T('[data-a=volver]')), (18.3, "MS.apps.student.setSheet('intermedio')"), (22.4, T('[data-a=tab][data-v=alertas]')), (25.6, T('[data-a=tab][data-v=bicipol]'))]
else:
    VP, DSF, VISTA, FIN = {'width': 1545, 'height': 866}, 1.6, 'integrada', 47
    PASOS = [(.2, FIT), (1.8, FIT), (2.3, FIT), (29.7, FIT), (29.9, FIT), (30.3, FIT), (38.1, FIT), (1.4, T('[data-a=ingresar]')), (3.4, "MS.sim.agregarPersonas('garita',40)"), (6.0, "MS.apps.admin.map.setCapa('concentracion',true);MS.apps.admin.renderLayers()"),
             (7.6, "MS.apps.admin.select('stop','garita')"), (11.5, "__ve('.ctx .rec')"), (13.4, T('.ctx .rec [data-a=just]')), (14.6, "__ve('.ctx .rec')"),
             (18.6, T('.ctx .rec [data-a=whatif]')), (26.4, T('.modal [data-a=aplicar]')), (27.4, "__ve('.ctx .res-list')"), (29.6, "MS.irVista('integrada')"),
             (38.0, "MS.irVista('admin')"), (38.6, T('[data-a=mod][data-v=flota]')), (42.6, T('[data-a=mod][data-v=reportes]'))]

srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PUERTO)], cwd=WEB, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge'); g = b.new_context(viewport=VP, device_scale_factor=DSF).new_page()
        g.on('pageerror', lambda e: print('ERROR', e)); g.clock.install(time=1_700_000_000_000)
        g.goto(f'http://localhost:{PUERTO}/app/index.html?embed=1#vista={VISTA}'); 
        for intento in range(4):  # el mapa se carga de internet: reintenta si falla
            try: g.wait_for_function('window.MS&&MS.apps&&MS.apps.admin', timeout=9000); break
            except Exception: g.reload()
        g.evaluate('document.fonts.ready'); g.evaluate(AYUDA)
        g.clock.pause_at(1_700_000_060_000)
        g.evaluate("MS.sim.init('A', 8*3600+30*60); MS.state().velocidad=1; MS.state().corriendo=true")
        if QUE == 'sg': g.evaluate("(()=>{const e=MS.apps.student;Object.assign(MS.state().estudiante,{parada:'garita',permiso:true,ubicacion:[-2.15262,-79.95398]});e.vista='mapa';e.renderShell();e.selStop('garita')})()"); g.clock.run_for(900); g.evaluate("MS.irVista('admin')")
        g.clock.run_for(600); g.wait_for_load_state('networkidle')
        pasos = sorted(PASOS); t0 = time.time(); hechos = 0
        for i in range(int(FIN * FPS)):
            t = i / FPS
            while pasos and pasos[0][0] <= t:
                s, js = pasos.pop(0); print(s, js[:60], '->', g.evaluate(f'(()=>{{const r=eval({json.dumps(js)});return typeof r==="string"?r:""}})()'))
            g.clock.run_for(33 if i % 3 else 34); g.evaluate('__sync(performance.now())')
            if PRUEBA is None or i in PRUEBA:
                for _ in range(40):
                    if g.evaluate("[...document.querySelectorAll('.leaflet-tile')].filter(x=>!x.complete&&x.getBoundingClientRect().width).length") == 0: break
                    time.sleep(.05)
                g.screenshot(path=str(OUT / f'{i:05d}.jpg'), type='jpeg', quality=90); hechos += 1
        print(QUE, hechos, 'cuadros', round(time.time() - t0), 's'); b.close()
finally: srv.terminate()
