"""Graba 4 videos MP4 de 10 s: app del estudiante, Servicios Generales, conductor y coordinación.

Uso: python clips.py <MoveSpol-prototipo.html> <carpeta de salida> [numero de clip]
Requiere: pip install playwright imageio-ffmpeg  y  python -m playwright install ffmpeg
"""
import pathlib, subprocess, sys, shutil, time
from playwright.sync_api import sync_playwright
import imageio_ffmpeg

HTML = pathlib.Path(sys.argv[1]).resolve()
OUT = pathlib.Path(sys.argv[2]).resolve()
SOLO = int(sys.argv[3]) if len(sys.argv) > 3 else None
TMP = OUT / '_tmp'
W, H, DUR = 1600, 1000, 10
FF = imageio_ffmpeg.get_ffmpeg_exe()

CAP = """([t, d]) => { let c = document.getElementById('cap'); if (!c) { c = document.createElement('div'); c.id = 'cap';
  c.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;background:rgba(15,23,42,.9);color:#fff;font-family:Manrope,sans-serif;padding:14px 26px;border-radius:16px;box-shadow:0 12px 32px rgba(0,0,0,.3);width:max-content;max-width:1240px;text-align:center;pointer-events:none';
  document.body.appendChild(c); } c.innerHTML = '<div style="font-size:23px;font-weight:800">' + t + '</div><div style="font-size:17px;font-weight:500;opacity:.9;margin-top:4px">' + d + '</div>'; }"""

ESTUDIANTE = "const st = MS.apps.student; MS.state().estudiante.permiso = true; st.vista = 'mapa'; st.renderShell(); st.selStop('fcsh');"
LOGIN = "const l = document.querySelector('[data-r=login]'); if (l) l.remove(); MS.apps.admin.map.invalidate();"
MODULO = lambda m: f"const a = MS.apps.admin; a.mod = '{m}'; a.renderSide(); a.render(true);"


class Clip:
    def __init__(self, pg):
        self.pg = pg
    def js(self, code): return self.pg.evaluate(code)
    def w(self, s): self.pg.wait_for_timeout(int(s * 1000))
    def cap(self, t, d): self.pg.evaluate(CAP, [t, d])
    def click(self, sel):
        css, n = (sel.split(' >> nth=') + ['0'])[:2]
        self.pg.wait_for_selector(css, state='attached', timeout=8000)
        self.pg.evaluate('([s, n]) => document.querySelectorAll(s)[n].click()', [css, int(n)])


# Cada clip dura 10 s y resume una interfaz o la coordinación entre las tres.
def c_estudiante(c):
    c.cap('App del estudiante', 'Elige su parada y la ruta que sigue: el mapa muestra solo esa ruta y sus buses.'); c.w(1.2)
    c.click('[data-a=seguir][data-v=expres]'); c.w(1.6)
    c.click('[data-a=seguir][data-v=completa]'); c.js("MS.apps.student.setSheet('expandido')")
    c.cap('Próximos buses', 'Tiempo de llegada y espacios disponibles de los buses más cercanos a su parada.'); c.w(2.4)
    c.js("MS.apps.student.setSheet('intermedio')"); c.click('[data-a=tab][data-v=bicipol]'); c.w(0.6)
    c.click('[data-a=reservar] >> nth=0')
    c.cap('BiciPOL', 'Reserva de bicicleta con código QR y préstamo de 15 minutos.'); c.w(2.2)
    c.js("MS.sim.notificar('d1', 'Bus adicional asignado', 'Un bus más se incorporó a Ruta Completa hacia FCSH.', 'bus')"); c.click('[data-a=tab][data-v=alertas]')
    c.cap('Avisos', 'Alertas de llegada y de refuerzos enviados por Servicios Generales.'); c.w(1.8)

def c_sg(c):
    c.cap('Servicios Generales · Centro de operaciones', 'Buses en vivo con placa, Ruta Completa en azul y Exprés en rojo, solo dentro del campus.'); c.w(2.6)
    c.js("MS.apps.admin.map.setCapa('concentracion', true); MS.apps.admin.select('stop', 'garita')")
    c.cap('Aglomeración por parada', 'Halos de concentración; Garita se marca en rojo con su proyección de demanda.'); c.w(2.4)
    c.js("const r = MS.state().recs.find(x => x.estado === 'nueva'); MS.apps.admin.openModal({ t: 'whatif', id: r.id })")
    c.cap('Recomendación y simulación de impacto', 'Propone sumar la unidad de reserva y compara antes de aplicar.'); c.w(2.6)
    c.js("MS.apps.admin.modal = null; MS.apps.admin.renderModal(); const a = MS.apps.admin; a.mod = 'flota'; a.renderSide(); a.render(true)")
    c.cap('Flota y rutas', 'Buses ilustrados según las fotos de campo, con placa GEA, puertas y cupo.'); c.w(2.2)

def c_conductor(c):
    c.cap('Tablet del conductor', 'Las instrucciones de Servicios Generales llegan a la pantalla, sin radio ni celular.'); c.w(3)
    c.cap('Aceptar con el vehículo detenido', 'El conductor no elige la ruta: acepta la que asigna Servicios Generales.'); c.w(0.8)
    c.click('.ins-card [data-a=aceptar]'); c.w(0.4)
    c.js("const d = MS.apps.driver; d.busId = '5093'; d.render(true); MS.sim.setVelocidad(5)")
    c.cap('Viaje en curso', 'Etapas del viaje, próxima parada, ocupación, recorrido y avisos operativos.'); c.w(3)
    c.click('[data-a=nav][data-v=estado]')
    c.cap('Estado del equipo', 'GPS, conexión con Servicios Generales y contador de puertas.'); c.w(2.6)

def c_coordinacion(c):
    c.cap('1 · Servicios Generales detecta la fila en Garita', 'Los buses próximos no alcanzan: aplica el refuerzo con la unidad GEA-5097.'); c.w(2.6)
    c.js("const r = MS.state().recs.find(x => x.estado === 'nueva'); MS.sim.aplicarRec(r.id)"); c.w(0.8)
    c.cap('2 · El conductor recibe la instrucción', 'Aparece en su tablet y la acepta con el vehículo detenido.'); c.w(2.4)
    c.js("const b = MS.state().buses.find(x => x.instruccion && !x.instruccion.confirmada); MS.sim.confirmarInstruccion(b.id); MS.apps.driver.render(true)"); c.w(0.6)
    c.js("MS.sim.setVelocidad(10)")
    c.cap('3 · El estudiante recibe el aviso', '«Bus adicional asignado»: las tres interfaces comparten el mismo estado en tiempo real.'); c.w(3.4)


PRE_EST = ESTUDIANTE
PRE_REC = LOGIN + "MS.sim.agregarPersonas('garita', 60); MS.sim.setVelocidad(25);"
CLIPS = [
    ('01-app-estudiante', 'estudiante', PRE_EST, c_estudiante, (W, H)),
    ('02-servicios-generales', 'admin', PRE_REC, c_sg, (W, H)),
    ('03-conductor', 'conductor', "MS.sim.reasignar('5097', 'completa');", c_conductor, (W, H)),
    ('04-coordinacion', 'integrada', PRE_REC + ESTUDIANTE, c_coordinacion, (1600, 1480)),
]

OUT.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    br = p.chromium.launch(channel='msedge', headless=True)
    for i, (nombre, vista, prep, fn, (vw, vh)) in enumerate(CLIPS, 1):
        if SOLO and i != SOLO: continue
        shutil.rmtree(TMP, ignore_errors=True)
        ctx = br.new_context(viewport={'width': vw, 'height': vh}, record_video_dir=str(TMP), record_video_size={'width': vw, 'height': vh})
        t0 = time.monotonic()
        pg = ctx.new_page()
        pg.goto(HTML.as_uri() + '#vista=' + vista)
        pg.wait_for_function('window.MS && MS.apps && MS.apps.driver')
        pg.wait_for_timeout(1800)
        if prep: pg.evaluate(prep)
        if 'agregarPersonas' in prep:
            pg.wait_for_function("MS.state().recs.some(r => r.estado === 'nueva')", timeout=60000)
            pg.evaluate('MS.sim.setVelocidad(1)')
        pg.wait_for_timeout(1200)
        clip = Clip(pg)
        inicio = max(0, time.monotonic() - t0 - 1.1)
        fn(clip)
        resto = DUR + 2.0 - (time.monotonic() - t0 - inicio)
        if resto > 0: pg.wait_for_timeout(int(resto * 1000))
        video = pg.video.path()
        ctx.close()
        destino = OUT / f'{nombre}.mp4'
        subprocess.run([FF, '-y', '-ss', f'{inicio:.2f}', '-i', video, '-t', str(DUR), '-c:v', 'libx264', '-pix_fmt', 'yuv420p',
                        '-crf', '20', '-preset', 'medium', '-movflags', '+faststart', '-an', str(destino)], check=True, capture_output=True)
        print(f'{i:02d} {destino.name}')
    br.close()
shutil.rmtree(TMP, ignore_errors=True)
