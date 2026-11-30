"""Caso Pedro (Servicios Generales): prueba con capturas o graba el video guiado de ~55 s.

Uso:
  python caso_pedro.py <url del prototipo> <carpeta de salida> capturas
  python caso_pedro.py <url del prototipo> <carpeta de salida> video
Ejemplo de url: http://localhost:8000/  (sirviendo prototipos/movespol-smart-campus)
Requiere: pip install playwright imageio-ffmpeg  y  python -m playwright install ffmpeg
"""
import pathlib, shutil, subprocess, sys, time
from playwright.sync_api import sync_playwright
import imageio_ffmpeg

URL, OUT, MODO = sys.argv[1].rstrip('#'), pathlib.Path(sys.argv[2]).resolve(), sys.argv[3]
W, H = 1920, 1080
FF = imageio_ffmpeg.get_ffmpeg_exe()
TMP = OUT / '_tmp_caso'
OUT.mkdir(parents=True, exist_ok=True)


def run(pg, shot):
    w = lambda s: pg.wait_for_timeout(int(s * 1000))
    def click(sel):
        pg.wait_for_selector(sel, state='attached', timeout=10000)
        pg.evaluate('s => document.querySelector(s).click()', sel)
    def ver(sel):
        pg.evaluate("s => { const e = document.querySelector(s); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'center' }); }", sel)

    # 0 · Centro de Control antes del caso
    w(3); shot('0-centro')
    # 1 · Identificar demanda
    pg.evaluate("MS.demoAction('casoPedro')")
    pg.wait_for_function("MS.state().recs.some(r => r.stopId === 'garita' && r.estado === 'nueva')", timeout=20000)
    w(6); shot('1-demanda')
    click('.caso-bar [data-a=just]'); w(0.6); ver('.ctx .rec'); w(7); shot('1b-justificacion')
    # 2 · Simular impacto
    click('.caso-bar [data-a=whatif]'); w(13); shot('2-impacto')
    # 3 · Autorizar
    click('.modal [data-a=aplicar]'); w(0.8); ver('.ctx .res-list'); w(9); shot('3-autorizada')
    # 4 · Instrucción al conductor (vista integrada)
    click('.caso-bar [data-a=verConductor]'); w(10); shot('4-conductor')


with sync_playwright() as p:
    br = p.chromium.launch(channel='msedge', headless=True)
    shutil.rmtree(TMP, ignore_errors=True)
    opts = {'viewport': {'width': W, 'height': H}}
    if MODO == 'video': opts.update(record_video_dir=str(TMP), record_video_size={'width': W, 'height': H})
    ctx = br.new_context(**opts)
    t0 = time.monotonic()
    pg = ctx.new_page()
    pg.goto(URL + '#vista=admin')
    pg.wait_for_function('window.MS && MS.apps && MS.apps.driver')
    pg.wait_for_timeout(2500)
    pg.evaluate("const l = document.querySelector('[data-r=login]'); if (l) l.remove(); MS.apps.admin.map.invalidate();")
    pg.wait_for_timeout(800)
    inicio = time.monotonic() - t0
    shot = (lambda n: pg.screenshot(path=str(OUT / f'caso-{n}.png'))) if MODO == 'capturas' else (lambda n: None)
    run(pg, shot)
    dur = time.monotonic() - t0 - inicio
    video = pg.video.path() if MODO == 'video' else None
    ctx.close(); br.close()
    if video:
        destino = OUT / 'servicios-generales-caso-pedro.mp4'
        subprocess.run([FF, '-y', '-ss', f'{inicio:.2f}', '-i', video, '-t', f'{dur:.2f}', '-c:v', 'libx264', '-pix_fmt', 'yuv420p',
                        '-crf', '20', '-preset', 'medium', '-movflags', '+faststart', '-an', str(destino)], check=True, capture_output=True)
        print(destino, round(dur, 1), 's')
    shutil.rmtree(TMP, ignore_errors=True)
print('ok')
