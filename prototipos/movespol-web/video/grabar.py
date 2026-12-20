"""Graba la escena 3D como video (1920×1080, 30 fps) y saca la portada.
uso: python grabar.py            -> ../assets/equipo-3d.mp4 y equipo-3d.jpg
     python grabar.py 1,5,12.5   -> cuadros de prueba z_*.jpg en la carpeta temporal
Necesita: pip install playwright imageio-ffmpeg (usa Microsoft Edge)."""
import pathlib, subprocess, sys, tempfile, time
from playwright.sync_api import sync_playwright
import imageio_ffmpeg

AQUI = pathlib.Path(__file__).resolve().parent
WEB = AQUI.parent
pruebas = [float(x) for x in sys.argv[1].split(',')] if len(sys.argv) > 1 else None
FPS, PUERTO = 30, 8802
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PUERTO)], cwd=WEB, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
t0 = time.time()
try:
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge')
        g = b.new_page(viewport={'width': 1920, 'height': 1080})
        g.on('pageerror', lambda e: print('ERROR', e))
        g.goto(f'http://localhost:{PUERTO}/video/escena.html')
        g.wait_for_function('window.listo', timeout=60000)
        if pruebas:
            out = pathlib.Path(tempfile.gettempdir()) / 'movespol-cuadros'; out.mkdir(exist_ok=True)
            for t in pruebas:
                g.evaluate(f'R({t})'); g.screenshot(path=str(out / f'z_{t}.jpg'), type='jpeg', quality=88)
            print(out)
        else:
            mp4 = WEB / 'assets' / 'equipo-3d.mp4'
            ff = subprocess.Popen([imageio_ffmpeg.get_ffmpeg_exe(), '-y', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', '-',
                                   '-c:v', 'libx264', '-crf', '21', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-vf', 'scale=in_range=full:out_range=tv',
                                   '-movflags', '+faststart', str(mp4)], stdin=subprocess.PIPE, stderr=subprocess.DEVNULL)
            n = int(g.evaluate('DUR') * FPS)
            for i in range(n):
                g.evaluate(f'R({i / FPS})'); ff.stdin.write(g.screenshot(type='jpeg', quality=95))
            ff.stdin.close(); ff.wait()
            g.evaluate('R(1.6)'); g.screenshot(path=str(WEB / 'assets' / 'equipo-3d.jpg'), type='jpeg', quality=82)
            print(mp4, round(mp4.stat().st_size / 1e6, 1), 'MB', round(time.time() - t0), 's')
        b.close()
finally:
    srv.terminate()
