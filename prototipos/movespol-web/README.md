# Página publicada de MoveSpol

Es lo que se ve en https://dbolanos-s.github.io/movespol/: el proyecto explicado, el prototipo interactivo y el modelo 3D del equipo.

| Archivo | Qué es |
|---|---|
| `index.html`, `css/`, `js/sitio.js` | La página |
| `js/kit3d.js`, `js/visor.js`, `js/escena.js` | El modelo 3D y su visor |
| `app/` | App del estudiante y consola. Se genera con `construir.py`; no se edita a mano |
| `video/capturar.py` | Captura la app y la consola reales, cuadro a cuadro |
| `video/componer.py` | Arma los videos `proyecto`, `app` y `consola` |
| `video/grabar.py` | Graba el video del equipo en 3D |
| `vendor/` | Three.js |

**Verla en tu computador:** en esta carpeta, `python -m http.server 8000` y abre `http://localhost:8000`.

**Cambiar la app:** edita `../movespol-smart-campus`, ejecuta `python construir.py` y vuelve a publicar.

**Publicar:** la rama `gh-pages` contiene `index.html`, `css/`, `js/`, `app/`, `assets/` y `vendor/`.
