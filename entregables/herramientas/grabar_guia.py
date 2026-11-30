"""Graba la «Demostración guiada — Así funciona MoveSpol» como MP4 16:9 (1920 × 1080, sin audio).

La grabación muestra el prototipo funcionando: abre la página con ?guia=1, deja correr la historia
de 3:40 en tiempo real y recorta el video al inicio de la demostración.

Uso: python grabar_guia.py <url del prototipo> <archivo.mp4>
Ejemplo: python -m http.server 8000 --directory prototipos/movespol-smart-campus
         python grabar_guia.py http://localhost:8000/ entregables/videos/movespol-demostracion-guiada.mp4
Requiere: pip install playwright imageio-ffmpeg  y  python -m playwright install ffmpeg
Si se quiere voz, se puede añadir después una pista grabada con:
  ffmpeg -i video.mp4 -i voz.m4a -c:v copy -c:a aac -shortest salida.mp4
"""
import pathlib, shutil, subprocess, sys, time
from playwright.sync_api import sync_playwright
import imageio_ffmpeg

URL, OUT = sys.argv[1].split('#')[0], pathlib.Path(sys.argv[2]).resolve()
FF = imageio_ffmpeg.get_ffmpeg_exe()
TMP = OUT.parent / '_tmp_guia'
shutil.rmtree(TMP, ignore_errors=True)
OUT.parent.mkdir(parents=True, exist_ok=True)

with sync_playwright() as p:
    br = p.chromium.launch(channel='msedge', headless=True)
    ctx = br.new_context(viewport={'width': 1920, 'height': 1080}, record_video_dir=str(TMP), record_video_size={'width': 1920, 'height': 1080})
    t0 = time.monotonic()
    pg = ctx.new_page()
    pg.goto(URL + ('&' if '?' in URL else '?') + 'guia=1#vista=integrada')
    pg.wait_for_function('window.MS && MS.guia && MS.guia.activo && MS.guia.t > 0', timeout=30000)
    inicio = time.monotonic() - t0 - pg.evaluate('MS.guia.t')
    pg.wait_for_function('MS.guia.t >= 220', timeout=300000, polling=500)
    pg.wait_for_timeout(1500)
    video = pg.video.path()
    ctx.close(); br.close()

subprocess.run([FF, '-y', '-ss', f'{max(0, inicio + 0.3):.2f}', '-i', video, '-t', '221', '-c:v', 'libx264', '-pix_fmt', 'yuv420p',
                '-crf', '18', '-preset', 'medium', '-r', '30', '-movflags', '+faststart', '-an', str(OUT)], check=True, capture_output=True)
shutil.rmtree(TMP, ignore_errors=True)
print(OUT)
