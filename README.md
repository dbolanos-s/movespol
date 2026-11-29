# MoveSpol — Smart Campus Mobility (prototipo funcional)

Prototipo navegable de MoveSpol para el campus Gustavo Galindo (ESPOL). Tiene tres interfaces conectadas por un mismo estado y un mismo reloj de simulación:

- **Aplicación del estudiante** (393 × 852)
- **MoveSpol Control · Servicios Generales** (Centro de operaciones, Flota y rutas, Reportes, Configuración)
- **Interfaz del conductor** (1024 × 600)

## Cómo abrirlo

Desde la carpeta del repositorio:

```powershell
python -m http.server 8765 --directory prototipos/movespol-smart-campus
```

Luego abre http://localhost:8765. Necesita internet para el mapa (OpenStreetMap/Leaflet) y las tipografías (Manrope, Space Grotesk).

En la barra superior cambias entre **Vista integrada**, **Estudiante**, **Servicios Generales** y **Conductor**. El **Panel de demostración** (velocidad 1x/2x/5x/10x, escenarios A–E, congestión, demanda, GPS, cámara) está oculto hasta que lo abres; también está en Configuración.

## Flujo integrado para demostrar

1. Estudiante: **Comenzar → Activar ubicación → Estoy esperando** (en FCSH).
2. Servicios Generales: la demanda sube en Campus Pulse. Si los buses próximos no alcanzan, aparece una recomendación.
3. **Simular impacto** (What-if) → **Aplicar decisión**.
4. Conductor: aparece *Nueva asignación*. Se confirma solo con la unidad detenida.
5. El bus sale de Garita. El estudiante recibe *Bus adicional asignado* y ve cómo baja su tiempo de llegada.

Atajo: en el Panel de demostración usa **+15 personas en FCSH** y velocidad **10x**.

## Datos: qué es real y qué es simulado

| Elemento | Origen |
|---|---|
| Vías y recorridos | Calculados sobre las vías de OpenStreetMap respetando el sentido de circulación (consulta del 28-11-2026) |
| Paradas FIEC, Vínculos, Tecnologías, Terminal, FCSH | Puntos de OpenStreetMap |
| Garita, UPC, FCNM, FADCOM | **Aproximadas**: hay que verificarlas |
| Capacidades, puertas, tiempos de ascenso y descenso, tasas de demanda | **Valores de demostración** configurables |
| Cámaras (detección YOLO), BiciPol, reportes históricos | **Simulados** y marcados como tales en la interfaz |
| Sincronización entre interfaces | Simulación local en una sola pestaña. **No** es sincronización real entre dispositivos |

Las coordenadas y los recorridos se editan en `js/config.js`. Los parámetros operativos se editan en **Configuración**.

## Estructura

```
movespol/
  index.html
  css/styles.css      identidad visual (paleta y tipografías MoveSpol)
  js/config.js        campus: paradas, rutas, unidades, parámetros
  js/geo.js           utilidades geográficas
  js/store.js         estado central compartido
  js/sim.js           motor de simulación (reloj, buses, demanda, alertas, recomendaciones, What-if)
  js/ui-common.js     íconos, ilustraciones de bus, formatos
  js/map.js           Campus Pulse 2D (Leaflet) y vista 3D conceptual
  js/student.js       app del estudiante
  js/admin.js         MoveSpol Control
  js/driver.js        interfaz del conductor
  js/main.js          arranque y barra de demostración
```
