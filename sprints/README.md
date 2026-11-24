# Consola de Servicios Generales por sprint

Cada carpeta tiene la consola tal como quedó al cerrar ese sprint, en un solo archivo HTML (estilos, scripts e imágenes incluidos). Se abre con doble clic en el navegador y funciona sin conexión, salvo las fuentes tipográficas. Todos los datos son simulados.

Cada versión trae un **recorrido guiado** (botón «Recorrido guiado», arriba a la derecha) que se elige por sprint.

| Sprint | Archivo | Qué incluye |
| --- | --- | --- |
| 1 · Ver la operación | `sprint-1/movespol-gerencia_sprint1.html` | Mapa en vivo de los buses, ocupación con semáforo, concentración por parada, alertas con acción sugerida y detalle de parada o bus. Aceptado por el sponsor el 06-nov. |
| 2 · Administrar la flota | `sprint-2/movespol-gerencia_sprint2.html` | Flota de hoy y conductores (asignar arrastrando o con dos toques, liberar buses), plan del día por franja y por día (lunes a jueves, viernes), planificador «¿Qué pasa si…?», umbrales de alerta y roles Administrador / Supervisor. Corregido tras la Review 2: vista más simple y el detalle en ventanas modales. |
| 3 · Comunicar sin celular | `sprint-3/movespol-gerencia_sprint3.html` | Todo lo anterior, más instrucciones de despacho que llegan al bus (con estado de entrega y bitácora), «Enviar refuerzo» desde una alerta, aviso de Seguridad Física y combustible y CO₂ de operar con Ruta Express frente a solo Ruta Completa. |
| 4 · BiciESPOL y datos | `sprint-4/movespol-gerencia_sprint4.html` | Todo lo anterior, más BiciESPOL para el encargado (préstamo con QR del estudiante y QR de la bici, validación GPS, devolución, timer de multa y modo configurables, stock y alerta de reposición); Estadísticas en pestañas (demanda, flota y combustible) con «Descargar reporte» en PDF y CSV; Dispositivos y datos (equipos sin señal o con falla, aviso a GTSI y privacidad); app del estudiante con los mismos datos de la consola; y hoja de ruta con fases y costos. |

## Datos de ejemplo y pendientes
- Nombres y teléfonos de conductores, buses por franja, capacidad por bus, km por vuelta y rendimiento del bus son **valores de ejemplo** hasta que la Dirección de Servicios Generales los confirme.
- El vocabulario de las instrucciones es provisional (igual al de `prototipos/movespol-servicios-generales.html`) y se ajusta con el que usa hoy la Dirección.
- La vista en cabina (pantalla de texto y luz de 3 colores) es una **propuesta por validar** con el sponsor.
- BiciESPOL: 30 bicis de ejemplo en Garita y Rectorado. El escaneo y la ubicación se simulan; en producción usan la cámara y el GPS del celular. Modo de préstamo y minutos de la multa por confirmar con la Dirección.
- Precio del diésel: USD 3,06 por galón, vigente del 12-nov al 11-dic de 2026 (ARCH). CO₂: 10,18 kg por galón de diésel (EPA).

## Parámetros útiles para presentar
Al final de la dirección del archivo se puede agregar, por ejemplo, `?tour=0&vista=plan&escenario=media&velocidad=6`:
- `vista`: `ctrl` (centro de control), `plan` (flota y operación), `sys` (dispositivos y datos), `desp` (despacho), `stats` (estadísticas), `bici` (BiciESPOL), `app` (app del estudiante), `road` (hoja de ruta).
- `tab` (con `vista=stats`, Sprint 4): `dem` (demanda), `flota` o `fuel` (combustible).
- `escenario`: `entrada`, `media` o `salida`.
- `tour=0`: no abre el recorrido guiado al iniciar.
- `demo=s3` (Sprint 3): deja registrados una instrucción, un refuerzo y un aviso de Seguridad Física; con `&abrir=ord` abre la vista en cabina de la instrucción.
