"""Arma los videos de la página a partir de las capturas reales.
uso: python componer.py <cuadros app> <cuadros sg> [segundos de prueba]
Salida en ../assets: proyecto.mp4/.jpg (resumen), app.mp4/.jpg y consola.mp4/.jpg"""
import pathlib, subprocess, sys, tempfile, time
from playwright.sync_api import sync_playwright
import imageio_ffmpeg

APP, SG = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
PRUEBA = [float(x) for x in sys.argv[3].split(',')] if len(sys.argv) > 3 else None
WEB = pathlib.Path(__file__).resolve().parent.parent; A = WEB / 'assets'; FF = imageio_ffmpeg.get_ffmpeg_exe()
TMP = pathlib.Path(tempfile.gettempdir()) / 'movespol-3d'; TMP.mkdir(exist_ok=True)
if not list(TMP.glob('*.jpg')):
    subprocess.run([FF, '-loglevel', 'error', '-i', str(A / 'equipo-3d.mp4'), '-q:v', '2', '-start_number', '0', str(TMP / '%05d.jpg')], check=True, stdin=subprocess.DEVNULL)
X264 = ['-c:v', 'libx264', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an']
if not PRUEBA:
    for d, nombre, ancho, crf, portada in ((APP, 'app', 590, 24, 9.5), (SG, 'consola', 1600, 25, 10)):
        esc = f'scale={ancho}:-2:flags=lanczos:in_range=full:out_range=tv'
        subprocess.run([FF, '-loglevel', 'error', '-y', '-framerate', '30', '-i', str(d / '%05d.jpg'), '-vf', esc, *X264, '-crf', str(crf), str(A / f'{nombre}.mp4')], check=True, stdin=subprocess.DEVNULL)
        subprocess.run([FF, '-loglevel', 'error', '-y', '-i', str(d / f'{int(portada * 30):05d}.jpg'), '-vf', f'scale={ancho}:-2', '-q:v', '4', str(A / f'{nombre}.jpg')], check=True, stdin=subprocess.DEVNULL)
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8813'], cwd=WEB, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge'); g = b.new_page(viewport={'width': 1920, 'height': 1080}); g.on('pageerror', lambda e: print('ERROR', e))
        dirs = {'app': APP, 'sg': SG, '3d': TMP}
        g.route('**/_f/**', lambda r: r.fulfill(path=str(dirs[r.request.url.split('/')[-2]] / r.request.url.split('/')[-1])))
        g.goto('http://localhost:8813/video/proyecto.html'); g.wait_for_function('window.listo')
        if PRUEBA:
            out = pathlib.Path(tempfile.gettempdir()) / 'movespol-proyecto'; out.mkdir(exist_ok=True)
            for f in out.glob('*.jpg'): f.unlink()
            for t in PRUEBA: g.evaluate(f'R({t})'); g.screenshot(path=str(out / f'{int(t * 10):05d}.jpg'), type='jpeg', quality=88)
            print(out)
        else:
            ff = subprocess.Popen([FF, '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=in_range=full:out_range=tv', *X264, '-crf', '22', str(A / 'proyecto.mp4')], stdin=subprocess.PIPE, stderr=subprocess.DEVNULL)
            for i in range(int(g.evaluate('DUR') * 30)): g.evaluate(f'R({i / 30})'); ff.stdin.write(g.screenshot(type='jpeg', quality=94))
            ff.stdin.close(); ff.wait(); g.evaluate('R(54.5)'); g.screenshot(path=str(A / 'proyecto.jpg'), type='jpeg', quality=82)
        b.close()
finally: srv.terminate()
print({f.name: round(f.stat().st_size / 1e6, 1) for f in A.iterdir()})
