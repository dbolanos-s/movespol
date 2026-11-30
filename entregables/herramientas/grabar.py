"""Graba un recorrido del prototipo MoveSpol con Edge (Playwright) y lo convierte a MP4."""
import pathlib, subprocess, sys, shutil
from playwright.sync_api import sync_playwright
import imageio_ffmpeg

html = pathlib.Path(sys.argv[1]).resolve()
salida = pathlib.Path(sys.argv[2]).resolve()
tmp = pathlib.Path(__file__).parent / 'video_tmp'
shutil.rmtree(tmp, ignore_errors=True)
W, H = 1600, 1000

CAP = """(t) => { let d = document.getElementById('cap'); if (!d) { d = document.createElement('div'); d.id = 'cap';
  d.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:99999;background:rgba(15,23,42,.88);color:#fff;font:700 20px Manrope,sans-serif;padding:12px 22px;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.3);max-width:1200px;text-align:center';
  document.body.appendChild(d); } d.textContent = t; d.style.display = t ? 'block' : 'none'; }"""

with sync_playwright() as p:
    br = p.chromium.launch(channel='msedge', headless=True)
    ctx = br.new_context(viewport={'width': W, 'height': H}, record_video_dir=str(tmp), record_video_size={'width': W, 'height': H})
    pg = ctx.new_page()
    cap = lambda t: pg.evaluate(CAP, t)
    js = lambda code: pg.evaluate(code)
    w = lambda s: pg.wait_for_timeout(int(s * 1000))
    vista = lambda v: (js(f"location.hash='vista={v}'"), w(1))

    pg.goto(html.as_uri() + '#vista=estudiante')
    pg.wait_for_function('window.MS && MS.apps && MS.apps.student')
    w(2.5)
    cap('App del estudiante · bienvenida con el logo de MoveSpol'); w(3.5)
    pg.click('[data-a=comenzar]'); w(1.5)
    cap('Permiso de ubicación para encontrar la parada más cercana'); w(2.5)
    pg.click('[data-a=permitir]'); w(2)
    cap('Mapa con las mismas paradas que Servicios Generales · el estudiante sigue una sola ruta'); w(4)
    pg.click('[data-a=seguir][data-v=expres]'); cap('Al elegir Ruta Exprés el mapa muestra solo esa ruta y sus buses'); w(4)
    pg.click('[data-a=seguir][data-v=completa]'); w(1.5)
    js("MS.apps.student.setSheet('expandido')"); cap('Próximos buses de la ruta elegida, con ocupación y tiempo de llegada'); w(4)
    js("MS.apps.student.setSheet('intermedio')"); w(1)
    pg.click('[data-a=tab][data-v=bicipol]'); cap('BiciPOL: estaciones y reserva de bicicletas (reemplaza a Favoritos)'); w(3.5)
    pg.click('[data-a=reservar] >> nth=0'); cap('Reserva con código QR y 5 minutos para retirar'); w(4)
    pg.click('[data-a=retirar]'); cap('Préstamo de 15 minutos con cuenta regresiva'); w(4)
    js("MS.sim.devolverBici('b1'); MS.apps.student.tab='mapa'; MS.apps.student.render(true)"); w(1)

    vista('admin'); cap('Servicios Generales · pantalla de inicio con el logo completo'); w(3.5)
    pg.click('[data-a=ingresar]'); w(1.5)
    cap('Centro de operaciones: Ruta Completa en azul y Ruta Exprés en rojo, solo dentro del campus'); w(4.5)
    js("MS.sim.setVelocidad(10)"); cap('Buses con su placa y animación · paradas con letrero de paradero (simulación 10x)'); w(5)
    js("MS.apps.admin.map.setCapa('concentracion', true)"); cap('Mapa de concentración por parada'); w(4)
    js("MS.sim.agregarPersonas('garita', 60)"); cap('Aglomeración en Garita: la parada se marca en rojo'); w(4)
    js("MS.sim.setVelocidad(20)")
    pg.wait_for_function("MS.state().recs.some(r => r.estado === 'nueva')", timeout=60000)
    js("MS.sim.setVelocidad(1); MS.apps.admin.drawer='asistente'; MS.apps.admin.renderDrawer()")
    cap('El asistente recomienda sumar la unidad de reserva GEA-5097'); w(4)
    js("const r = MS.state().recs.find(x => x.estado === 'nueva'); MS.apps.admin.drawer = null; MS.apps.admin.renderDrawer(); MS.apps.admin.openModal({ t: 'whatif', id: r.id })")
    cap('Simular impacto antes de aplicar la decisión'); w(4.5)
    pg.click('.modal [data-a=aplicar]'); w(1)

    vista('conductor'); cap('Tablet del conductor: la instrucción llega desde Servicios Generales'); w(4)
    cap('Solo se acepta con el vehículo detenido · el conductor no elige la ruta'); w(3)
    js("MS.sim.confirmarInstruccion(MS.state().buses.find(b => b.instruccion && !b.instruccion.confirmada).id); MS.apps.driver.render(true)")
    cap('Estado del viaje, próxima parada, ocupación y avisos operativos'); w(4.5)
    js("MS.apps.driver.pantalla='estado'; MS.apps.driver.render(true)"); cap('Estado del equipo: GPS, conexión y contador de puertas'); w(3)
    js("MS.apps.driver.pantalla='ruta'; MS.apps.driver.render(true)")

    vista('admin')
    js("const a = MS.apps.admin; a.mod = 'flota'; a.renderSide(); a.render(true)")
    cap('Flota y rutas: buses ilustrados a partir de las fotos, con su placa GEA'); w(5)
    js("const a = MS.apps.admin; a.mod = 'ops'; a.renderSide(); a.render(true); a.map.invalidate()"); w(1)
    pg.click('[data-a=modo]'); cap('Sin analista en turno: modo automático con reglas preaprobadas'); w(4)
    pg.click('[data-a=modo]'); w(0.5)

    js("MS.sim.setVelocidad(10)"); vista('integrada'); cap('Vista integrada: estudiante, Servicios Generales y conductor sincronizados'); w(6)
    cap(''); w(1)
    video = pg.video.path()
    ctx.close(); br.close()

ff = imageio_ffmpeg.get_ffmpeg_exe()
subprocess.run([ff, '-y', '-i', video, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'medium', '-movflags', '+faststart', str(salida)], check=True, capture_output=True)
shutil.rmtree(tmp, ignore_errors=True)
print(salida, round(salida.stat().st_size / 1e6, 1), 'MB')
