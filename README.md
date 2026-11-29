# MoveSpol — Smart Campus Mobility (prototipo funcional)

Prototipo navegable de MoveSpol para el campus Gustavo Galindo (ESPOL). Tiene tres interfaces conectadas por un mismo estado y un mismo reloj de simulación:

- **Aplicación del estudiante** (393 × 852): mapa, buses próximos y BiciPOL
- **MoveSpol Control · Servicios Generales**: Centro de operaciones, Flota y rutas, Reportes y Configuración
- **Tablet del conductor** (1024 × 600): Ruta, Ajustes y Estado

## Cómo abrirlo

Desde la carpeta del repositorio:

```powershell
python -m http.server 8765
```

Luego abre http://localhost:8765/prototipos/movespol-smart-campus/. Necesita internet para el mapa (OpenStreetMap/Leaflet) y las tipografías (Manrope, Space Grotesk).

En la barra superior cambias entre **Vista integrada**, **Estudiante**, **Servicios Generales** y **Conductor**. El **Panel de demostración** (velocidad, escenarios A–E, congestión, demanda, GPS y cámara) está oculto hasta que lo abres; también está en Configuración.

## Flujo integrado para demostrar

El escenario A empieza a las 08:28, justo antes del pico de Garita (08:30–08:59), con solo cuatro buses en circulación.

1. Servicios Generales: **Ingresar con cuenta institucional**.
2. La fila de Garita crece. Cuando los buses próximos no alcanzan, aparece la recomendación de sumar la unidad de reserva (GEA-5097, en UPC).
3. **Simular impacto** → **Aplicar decisión**.
4. Conductor: aparece la instrucción. Solo se acepta con el vehículo detenido.
5. El bus entra a la cola de Garita y el estudiante recibe *Bus adicional asignado*.

Atajo: en el Panel de demostración usa **+40 en Garita** y velocidad **10x**.

## Paradas (Informe integral, 28-11-2026)

| Parada | Uso | Cámara |
|---|---|---|
| Garita | Subida principal · fila única | Sí |
| FCV | Subida y bajada | — |
| Rectorado | Bajada · abordaje pendiente de confirmación | — |
| FCSH | Subida y bajada, junto al Decanato FCSH | Sí |
| FCNM | Subida y bajada | No |
| Gimnasio Bienestar | Subida y bajada, frente a FIEC · giro de la Ruta Exprés | — |
| Terminal | Subida y bajada (reemplaza a FIMCP) | Sí |
| FADCOM | Solo Ruta Completa | — |
| UPC | Base operativa (buses estacionados) | — |

- **Ruta Completa** (azul): Garita → FCV → Rectorado → FCSH → FCNM → Gimnasio Bienestar → Terminal → FADCOM → Garita.
- **Ruta Exprés** (roja, 06:45–09:15): Garita → FCSH → FCNM → Gimnasio Bienestar (giro) → Garita. Después de 09:15 las unidades terminan su vuelta y pasan a UPC.

## Reglas de operación

- **06:45–09:15:** cada salida de Garita alterna Ruta Completa y Ruta Exprés.
- **09:15–17:15:** sale Ruta Completa y el analista de SG decide refuerzos y reasignaciones.
- **Sin analista:** en el encabezado de SG se cambia a **Automático**. Las recomendaciones se aplican solas con reglas preaprobadas y quedan en el registro de decisiones.
- **Conductor:** no elige la ruta. Ve la que asignó SG y acepta las instrucciones con el vehículo detenido.
- **Estudiante:** elige la parada y la ruta que sigue (Completa o Exprés). El mapa muestra solo esa ruta y sus buses.

## Flota

Placas GEA observadas en campo. El cupo de 5093, 5568, 5569, 5096 y 5097 es la **carga máxima observada el 17/11**, no un aforo certificado. El de las demás unidades es un valor de demostración.

| Placa | Tipo (ilustración) | Puertas | Situación en el escenario A |
|---|---|---|---|
| GEA-5093, GEA-5568, GEA-5569 | Bus urbano (tipología sin verificar) | 1 | En circulación |
| GEA-5096 | Bus urbano (foto 18/11, número 29) | 2 | En circulación (Exprés) |
| GEA-5097 | Coach (placa por confirmar) | 1 | Reserva en UPC |
| GEA-5092, GEA-5095 | Bus urbano (fotos 18/11) | 1 | Disponible en UPC |
| GEA-5091 | Coach (foto 18/11, número 36) | 1 | Sin asignación |
| GEA-5071 · Buseta tipo Rosa | Sin verificar · buseta | 1 | Sin asignación |

La app del estudiante no muestra placas.

## Datos: qué es real y qué es simulado

| Elemento | Origen |
|---|---|
| Vías y recorridos | OpenStreetMap, respetando el sentido de circulación |
| Paradas | Informe integral; ubicación de FCV, Rectorado y FADCOM aproximada |
| Abordajes por minuto en Garita | Martes 17/11 (Análisis de rutas): 3,9 a 15,8 por minuto según la franja |
| Destinos de entrada | Descensos del 24/11 (Rectorado, FCNM, FIEC) |
| Cámaras (detección YOLO), BiciPOL, reportes históricos | **Simulados** |
| Sincronización entre interfaces | Una sola pestaña. **No** es sincronización real entre dispositivos |

## Estructura

```
movespol-smart-campus/
  index.html
  assets/             logo e isotipo de MoveSpol
  css/styles.css      identidad visual
  js/config.js        paradas, rutas, flota y parámetros
  js/geo.js           utilidades geográficas
  js/store.js         estado compartido
  js/sim.js           motor de simulación
  js/ui-common.js     íconos, buses ilustrados, formatos
  js/map.js           mapa del campus (Leaflet)
  js/student.js       app del estudiante
  js/admin.js         MoveSpol Control
  js/driver.js        tablet del conductor
  js/main.js          arranque y barra de demostración
```
