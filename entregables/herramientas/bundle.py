"""Empaqueta el prototipo MoveSpol en un único archivo HTML (scripts, estilos e imágenes incluidos)."""
import base64, re, sys, pathlib

src = pathlib.Path(sys.argv[1])
out = pathlib.Path(sys.argv[2])

def b64(name):
    return 'data:image/png;base64,' + base64.b64encode((src / 'assets' / name).read_bytes()).decode()

html = (src / 'index.html').read_text(encoding='utf-8')
assets = {k: b64(f'{k}.png') for k in ['logo-movespol', 'isotipo-movespol', 'isotipo-movespol-blanco']}

css = (src / 'css' / 'styles.css').read_text(encoding='utf-8')
html = re.sub(r'<link rel="stylesheet" href="css/styles\.css[^"]*" />', lambda m: f'<style>\n{css}\n</style>', html)
html = html.replace('href="assets/isotipo-movespol.png"', f'href="{assets["isotipo-movespol"]}"')

def inline_js(m):
    name = m.group(1)
    code = (src / 'js' / name).read_text(encoding='utf-8')
    if name == 'map.js':
        # Abierto con doble clic (file://) no hay página de origen y tile.openstreetmap.org puede bloquear los mosaicos.
        osm = "'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'"
        assert osm in code
        esri = "'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}'"
        code = code.replace(osm, f"(location.protocol === 'file:' ? {esri} : {osm})")
        code = code.replace("attribution: '© OpenStreetMap'", "attribution: location.protocol === 'file:' ? '© Esri · OpenStreetMap' : '© OpenStreetMap'")
    if name == 'ui-common.js':
        code = re.sub(r'src="assets/logo-movespol\.png[^"]*"', 'src="${MS_IMG.logo}"', code)
        code = re.sub(r'src="assets/isotipo-movespol\$\{blanco \? \'-blanco\' : \'\'\}\.png[^"]*"',
                      'src="${blanco ? MS_IMG.isoB : MS_IMG.iso}"', code)
    return f'<script>\n{code}\n</script>'

html = re.sub(r'<script src="js/([a-z-]+\.js)[^"]*"></script>', inline_js, html)
img = (f'<script>window.MS_IMG = {{ logo: "{assets["logo-movespol"]}", iso: "{assets["isotipo-movespol"]}", '
       f'isoB: "{assets["isotipo-movespol-blanco"]}" }};</script>\n')
html = html.replace('<script src="https://unpkg.com/leaflet', img + '  <script src="https://unpkg.com/leaflet', 1)
assert 'src="js/' not in html and 'assets/' not in html
out.write_text(html, encoding='utf-8')
print(out, round(out.stat().st_size / 1024), 'KB')
