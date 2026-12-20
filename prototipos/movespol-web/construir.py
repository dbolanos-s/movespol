"""Genera movespol-web/app: el prototipo movespol-smart-campus sin la pantalla del conductor.

El prototipo original no se modifica. Cada cambio se comprueba: si el texto esperado ya no existe, el script se detiene.
uso: python construir.py
"""
import pathlib, re, shutil

AQUI = pathlib.Path(__file__).resolve().parent
SRC = AQUI.parent / 'movespol-smart-campus'
OUT = AQUI / 'app'
VER = '1'

if OUT.exists():
    shutil.rmtree(OUT)
shutil.copytree(SRC, OUT, ignore=shutil.ignore_patterns('README.md', 'driver.js', 'narracion'))


def editar(nombre, cambios):
    f = OUT / nombre
    t = f.read_text(encoding='utf-8').replace('\r\n', '\n')
    for viejo, nuevo in cambios:
        assert viejo in t, f'{nombre}: no se encontró «{viejo[:90]}»'
        t = t.replace(viejo, nuevo)
    f.write_text(t, encoding='utf-8', newline='\n')


def lineas(nombre, patron):
    """Quita las líneas completas que coinciden con el patrón."""
    f = OUT / nombre
    t = f.read_text(encoding='utf-8').replace('\r\n', '\n').split('\n')
    q = [l for l in t if not re.search(patron, l)]
    assert len(q) < len(t), f'{nombre}: nada que quitar con {patron}'
    f.write_text('\n'.join(q), encoding='utf-8', newline='\n')


# ---------- Página ----------
lineas('index.html', r'w-driver|js/driver\.js')
editar('index.html', [
    ('</head>', '  <link rel="stylesheet" href="css/embebido.css?v=' + VER + '" />\n</head>'),
    ('<body>\n', "<body>\n  <script>if (/[?&]embed=1/.test(location.search)) document.body.classList.add('embed');</script>\n"),
])

# ---------- Arranque ----------
editar('js/main.js', [
    (", ['conductor', 'Conductor']", ''),
    ("      driver: new MS.DriverApp(stage.querySelector('[data-r=driver]')),\n", ''),
])
t = (OUT / 'js/main.js').read_text(encoding='utf-8')
t, n = re.subn(r"    /\* Paso discreto hacia la tablet.*?\n    \};\n", '', t, flags=re.S)
assert n == 1
t = t.replace("|| 'integrada';", "|| 'integrada';\n    if (!VISTAS.some(v => v[0] === vista)) vista = 'integrada';", 1)
(OUT / 'js/main.js').write_text(t, encoding='utf-8', newline='\n')

# ---------- Simulador: la unidad recibe la instrucción sola, unos segundos después de autorizarla ----------
editar('js/sim.js', [
    ('/** El conductor confirma la instrucción (con la unidad detenida). */', '/** La unidad recibe la instrucción y la aplica. */'),
    ("texto: `${b.nombre} confirmó: ${b.instruccion.texto}`, por: 'Conductor'", "texto: `${b.nombre} recibió: ${b.instruccion.texto}`, por: 'Unidad'"),
    ('evaluar(); revisarBici();', 'for (const b of S.buses) if (b.instruccion && !b.instruccion.confirmada && S.reloj - b.instruccion.t >= 5) confirmarInstruccion(b.id);\n          evaluar(); revisarBici();'),
    (', vioConductor: false', ''),
])

# ---------- Consola de Servicios Generales ----------
VER_COND = """<button class="btn btn-sm btn-primary" data-a="verConductor">${I('bus', 's16')}Ver pantalla del conductor</button>"""
editar('js/admin.js', [
    ("d.por === 'Conductor'", "d.por === 'Unidad'"),
    ("' confirmó')", "' recibió')"),
    ("'Conductor notificado', conf ? 'Instrucción confirmada por el conductor' : 'Instrucción pendiente de confirmación'", "'Instrucción a la unidad', conf ? 'Recibida por la unidad' : 'Enviando a la unidad…'"),
    ("${conf ? '' : `" + VER_COND + "`}", ''),
    ('(S.caso.vioConductor || conf ? 3 : 2)', '(conf ? 3 : 2)'),
    ('La instrucción quedó pendiente de confirmación del conductor.', 'Enviando la instrucción a la unidad…'),
    ('        act = `' + VER_COND + '`;\n', ''),
    ("conf ? `<b>${b.nombre} confirmó la instrucción.</b><span>La operación quedó actualizada en el Centro de Control.</span>` : `<b>Instrucción enviada a ${b.nombre}.</b><span>El conductor la confirma con la unidad detenida.</span>`",
     "`<b>${b.nombre} recibió la instrucción.</b><span>La operación y la app del estudiante ya están actualizadas.</span>`"),
    ("'Instrucción al conductor'", "'Instrucción a la unidad'"),
    ("'Confirmada por el conductor' : 'Esperando confirmación del conductor (unidad detenida)'", "'Recibida por la unidad' : 'Enviando a la unidad…'"),
])
lineas('js/admin.js', r"case 'verConductor'")
editar('js/store.js', [('(estudiante, Servicios Generales, conductor)', '(estudiante y Servicios Generales)')])

# ---------- Estilos ----------
lineas('css/styles.css', r'^\.stage\[data-view="(integrada|conductor)"\] \.(slot-driver|w-student, \.stage\[data-view="conductor"\])|^\.stage\[data-view="conductor"\]|^\.slot-driver|^\.w-driver|^\.lcd-|^@keyframes (lcdpulse|drvPulse)|^body\.guia-on \.w-driver')
editar('css/styles.css', [
    (', .stage[data-view="estudiante"] .w-driver', ''),
    (', .stage[data-view="admin"] .w-driver', ''),
    (', body.guia-on .stage > .w-driver', ''),
    (', body.guia-on .gfoco .slot-driver', ''),
    ('left: 1356px; top: 902px; width: 1004px;', 'left: 620px; top: 902px; width: 1740px;'),
])

# ---------- Demostración guiada: sin la escena del conductor (28 s menos) ----------
CORTE, DESDE = 28, 115
g = (OUT / 'js/guia.js').read_text(encoding='utf-8').replace('\r\n', '\n')
mover = lambda s: str(round(float(s) - CORTE, 2)).removesuffix('.0') if float(s) >= DESDE else s
ini = g.index('// Escena 5'); fin = g.index('const G = MS.guia')
g = g[:ini] + re.sub(r'\b(at|hl|click|enlace)\((\d+(?:\.\d+)?)', lambda m: f'{m[1]}({mover(m[2])}', g[ini:fin]) + g[fin:]
g = re.sub(r'(\{ t: )(\d+)(, titulo)', lambda m: m[1] + mover(m[2]) + m[3], g)
g = re.sub(r'^(    \[)(\d+), (\d+)(, )', lambda m: f'{m[1]}{mover(m[2])}, {mover(m[3])}{m[4]}', g, flags=re.M)
g = g.replace('const DUR = 220;', f'const DUR = {220 - CORTE};')
esc4 = g.index('// Escena 4'); esc5 = g.index('// Escena 5')
g = g[:esc4] + """// Escena 4
  hl(74.6, '.modal [data-a=aplicar]', 1.6);
  at(76.2, () => { const b = document.querySelector('.modal [data-a=aplicar]'); const r = recNueva(); if (b && !b.disabled && r && sim.whatIf(r).veredicto === 'ok') b.click(); });
  at(77, () => { const el = document.querySelector('.ctx .res-list'); if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
  hl(78, '.ctx .res-list', 5);
  enlace(83, 'admin', 'student');
  """ + g[esc5:]


def cambia(viejo, nuevo):
    global g
    assert viejo in g, f'guia.js: no se encontró «{viejo[:90]}»'
    g = g.replace(viejo, nuevo)


cambia('Historia de 3:40', 'Historia de 3:12')
cambia('las tres interfaces', 'las dos interfaces')
cambia("titulo: 'El conductor recibe la decisión', foco: 'driver'", "titulo: 'La decisión llega a la unidad y a la app', foco: 'admin'")
cambia('Resultado para los tres actores', 'Resultado para Pedro y Servicios Generales')
g, n = re.subn(r"    \[75, 86, .*?\n    \[86, 97, .*?\n    \[97, 87, .*?\n", "    [75, 87, 'Una vez autorizada la decisión, la unidad recibe la instrucción y la app del estudiante se actualiza.'],\n", g)
assert n == 1, 'guia.js: subtítulos de la escena 4'
cambia('Pedro necesita llegar. El conductor necesita instrucciones claras. Y Servicios Generales necesita coordinar mejor sus recursos.', 'Pedro necesita llegar. Y Servicios Generales necesita coordinar mejor sus recursos.')
cambia('MoveSpol conecta estas necesidades en una sola plataforma.', 'MoveSpol conecta estas necesidades en un solo servicio.')
cambia("  hl(107, '.w-driver .lcd-pcb', 3);\n", '')
cambia(", D = () => MS.apps.driver", '')
cambia("      const d = D(); d.busId = '5093'; d.iniciado = true; d.pantalla = 'ruta'; d.render(true);\n", '')
cambia("['student', 'admin', 'driver']", "['student', 'admin']")
cambia("k === 'admin' ? ' .slot-admin' : ' .slot-driver'", "' .slot-admin'")
cambia(", ['driver', 'Conductor', 'Instrucciones claras']", '')
g = '\n'.join(l for l in g.split('\n') if 'const busPend' not in l)
(OUT / 'js/guia.js').write_text(g, encoding='utf-8', newline='\n')

# ---------- Modo embebido: sin barra de demostración; en celular la app ocupa toda la pantalla ----------
(OUT / 'css/embebido.css').write_text("""/* Se activa con ?embed=1: el prototipo dentro de la página de presentación */
body.embed .demo-bar, body.embed [data-r=demo] { display: none !important; }
body.embed { background: #E9EDF2; }
body.embed .stage { inset: 0 !important; }
body.embed .stage[data-view="estudiante"] { overflow: hidden; padding: 0 !important; }
.st-welcome { overflow-y: auto; }
@media (max-width: 500px) {
  body.embed .stage[data-view="estudiante"] .phone, .stage[data-view="estudiante"] .phone { width: 100vw !important; height: 100% !important; border-radius: 0 !important; padding: 0 !important; }
  .stage[data-view="estudiante"] .phone .screen { border-radius: 0 !important; }
  .stage[data-view="estudiante"], .stage[data-view="estudiante"] .w-student, .stage[data-view="estudiante"] [data-r=student] { display: block !important; width: 100vw; height: 100%; padding: 0 !important; }
}
""", encoding='utf-8', newline='\n')

# ---------- Comprobación final: no queda nada de la pantalla del conductor ----------
for f in OUT.rglob('*'):
    if f.suffix in ('.js', '.css', '.html'):
        s = f.read_text(encoding='utf-8')
        for malo in ('driver', 'DriverApp', 'verConductor', 'irConductor', 'lcd-pcb', 'Ver pantalla del conductor'):
            assert malo not in s, f'{f.name}: todavía aparece «{malo}»: ' + next(l for l in s.split('\n') if malo in l)[:200]
print('listo:', OUT, sum(1 for _ in OUT.rglob('*') if _.is_file()), 'archivos')
