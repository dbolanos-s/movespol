#!/usr/bin/env python3
"""Separa un prototipo HTML de un solo archivo en index.html + css/styles.css + js/app.js + assets/.
Uso: python3 scripts/separar_prototipo.py ORIGEN.html CARPETA_DESTINO
No modifica el original."""
import base64, hashlib, os, re, sys

src, dst = sys.argv[1], sys.argv[2]
t = open(src, encoding='utf-8').read()
os.makedirs(os.path.join(dst, 'css'), exist_ok=True)
os.makedirs(os.path.join(dst, 'js'), exist_ok=True)
os.makedirs(os.path.join(dst, 'assets'), exist_ok=True)

EXT = {'png': 'png', 'jpeg': 'jpg', 'jpg': 'jpg', 'svg+xml': 'svg', 'webp': 'webp', 'gif': 'gif'}
vistos = {}

def sacar_imagenes(texto, prefijo):
    def r(m):
        h = hashlib.sha1(m.group(2).encode()).hexdigest()[:8]
        if h not in vistos:
            nombre = f"img-{len(vistos) + 1}-{h}.{EXT.get(m.group(1), 'bin')}"
            open(os.path.join(dst, 'assets', nombre), 'wb').write(base64.b64decode(m.group(2)))
            vistos[h] = nombre
        return prefijo + vistos[h]
    return re.sub(r'data:image/([a-z+]+);base64,([A-Za-z0-9+/=]+)', r, texto)

estilos = re.findall(r'<style[^>]*>(.*?)</style>', t, flags=re.S)
scripts = [m for m in re.findall(r'<script(?![^>]*\ssrc=)[^>]*>(.*?)</script>', t, flags=re.S)]
css = '\n\n'.join(s.strip('\n') for s in estilos)
js = '\n\n'.join(s.strip('\n') for s in scripts)

html = re.sub(r'<style[^>]*>.*?</style>', '@@CSS@@', t, flags=re.S)
html = re.sub(r'<script(?![^>]*\ssrc=)[^>]*>.*?</script>', '@@JS@@', html, flags=re.S)
html = html.replace('@@CSS@@', '<link rel="stylesheet" href="css/styles.css">', 1).replace('@@CSS@@', '')
html = html.replace('@@JS@@', '<script src="js/app.js"></script>', 1).replace('@@JS@@', '')

html = sacar_imagenes(html, 'assets/')
css = sacar_imagenes(css, '../assets/')
js = sacar_imagenes(js, 'assets/')

open(os.path.join(dst, 'index.html'), 'w', encoding='utf-8').write(html)
open(os.path.join(dst, 'css', 'styles.css'), 'w', encoding='utf-8').write(css + '\n')
open(os.path.join(dst, 'js', 'app.js'), 'w', encoding='utf-8').write(js + '\n')
print(f"{dst}: index.html {len(html)//1024} KB, styles.css {len(css)//1024} KB, app.js {len(js)//1024} KB, imagenes {len(vistos)}")
