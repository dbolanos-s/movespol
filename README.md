# MoveSpol

**De esperar a ciegas a decidir con certeza.** Servicio para el bus interno de ESPOL: el estudiante sabe cuándo llega su bus y si tendrá espacio, y Servicios Generales ve dónde se acumula la gente y decide a tiempo.

### [Ver el proyecto y probar el prototipo →](https://dbolanos-s.github.io/movespol/)

[![La consola de Servicios Generales y la app del estudiante](prototipos/movespol-web/assets/proyecto.jpg)](https://dbolanos-s.github.io/movespol/)

Accesos directos: [app del estudiante](https://dbolanos-s.github.io/movespol/app/#vista=estudiante) · [consola de Servicios Generales](https://dbolanos-s.github.io/movespol/app/#vista=admin) · [las dos a la vez](https://dbolanos-s.github.io/movespol/app/#vista=integrada) · [demostración guiada](https://dbolanos-s.github.io/movespol/app/?guia=1)

> Los buses, las filas y los tiempos del prototipo son **simulados**. No muestran la operación real de ESPOL.

## El problema

El 17 de noviembre de 2026 medimos la parada de Garita entre las 7:00 y las 9:07:

- Hasta **83 personas** se quedaron esperando tras la salida de un solo bus.
- Cada bus tardó **34,7 minutos** en promedio en volver a ofrecer espacio.
- En la encuesta de validación, **198 de 220 personas** dijeron que definitivamente usarían la app.

Nadie tenía la información para evitarlo: el estudiante no sabía si esperar y Servicios Generales se enteraba tarde.

## App del estudiante

<img src="prototipos/movespol-web/assets/app.jpg" alt="Buses próximos a la parada FCSH, con minutos y disponibilidad" width="240" align="right" />

Responde dos preguntas: **¿cuánto falta?** y **¿voy a caber?**

1. **Encuentra tu parada** con la ubicación o en el mapa.
2. **Compara los buses** de la Ruta Completa y la Ruta Exprés.
3. **Mira el recorrido**: personas a bordo y minutos a cada parada.
4. **Recibe avisos** cuando el bus se acerca o se suma otro.
5. **Reserva una BiciPOL** si el bus no conviene.

Los espacios que muestra son los que habrá **al llegar a tu parada**: cupo, menos personas a bordo, más quienes se bajan ahí.

Código: [`student.js`](prototipos/movespol-web/app/js/student.js)

<br clear="right" />

## Consola de Servicios Generales

![Centro de operaciones con la fila de Garita en alerta](prototipos/movespol-web/assets/consola.jpg)

Acompaña al analista desde que aparece el problema hasta que lo resuelve:

| Paso | Qué ve o hace |
|---|---|
| 1. Observar | Buses, ocupación y personas esperando en un mapa |
| 2. Detectar | Una alerta cuando los próximos buses no alcanzan para la fila |
| 3. Entender | La unidad sugerida y los datos que justifican la sugerencia |
| 4. Simular | Espacios y personas en espera, con y sin el cambio |
| 5. Autorizar | La decisión queda registrada con hora y responsable |
| 6. Comunicar | La unidad recibe la instrucción y la app avisa al estudiante |

También administra la flota y las rutas, muestra reportes y tiene un modo automático con reglas preaprobadas.

Código: [`admin.js`](prototipos/movespol-web/app/js/admin.js)

### Cómo recomienda un bus

Son reglas explicables, en [`sim.js`](prototipos/movespol-web/app/js/sim.js):

1. **Demanda** = personas esperando + llegadas previstas en 15 minutos.
2. **Capacidad** = espacios de los buses que llegan en ese lapso, contando a quienes se bajan.
3. Si la proyección supera el umbral, busca una unidad libre. Prioriza las de dos puertas y mayor cupo.
4. La simulación comprueba que la Ruta Completa conserve su mínimo de buses. Si no, no permite aplicar el cambio.

## Arquitectura

### Prototipo actual

Las dos interfaces comparten un estado y un reloj. Una decisión en la consola es un evento que la app recibe.

```mermaid
flowchart LR
  SIM["Motor de simulación<br/>sim.js"] --> EST["Estado compartido y eventos<br/>store.js"]
  CFG["Paradas, rutas y flota<br/>config.js"] --> SIM
  EST --> APP["App del estudiante<br/>student.js"]
  EST --> SG["Consola de Servicios Generales<br/>admin.js"]
  SG -- "autoriza" --> SIM
  APP --> MAPA["Mapa<br/>map.js + Leaflet"]
  SG --> MAPA
```

Todo corre en el navegador, sin servidor. No sincroniza entre dispositivos.

### Equipo del bus

```mermaid
flowchart LR
  A["Sensor A<br/>exterior"] --> ESP["ESP32"]
  B["Sensor B<br/>interior"] --> ESP
  GPS["GPS NEO-6M"] --> ESP
  ESP -- "WiFi, cada 3 s" --> FB["Firebase<br/>Realtime Database"]
  FB --> MAPA["Versión «bus real»"]
```

El orden indica la dirección: **A → B** entra una persona, **B → A** sale. Se probó en la puerta de un bus el 26 de noviembre de 2026. Falta medir su precisión frente a un conteo manual.

Firmware y conexiones: [`movespol-bus-real`](prototipos/movespol-bus-real/)

### Servicio propuesto

```mermaid
flowchart LR
  subgraph Capturar
    CAM["Cámaras IP<br/>Garita y Terminal"]
    BUS["Equipo del bus<br/>ESP32, GPS, sensores"]
  end
  subgraph Procesar
    E911["ESPOL911<br/>conteo con YOLO"]
    MS["Plataforma MoveSpol<br/>alojada en GTSI"]
  end
  subgraph Mostrar["Mostrar y actuar"]
    APP["App del estudiante"]
    SG["Servicios Generales"]
    LCD["Pantalla en el bus"]
  end
  CAM -- "video por red CCTV" --> E911
  E911 -- "solo el número" --> MS
  BUS -- "HTTPS por 4G" --> MS
  MS --> APP
  MS <-- "alerta y autorización" --> SG
  MS --> LCD
```

**Privacidad:** el video no sale de ESPOL911, no hay reconocimiento facial y MoveSpol solo recibe conteos. Esta arquitectura es una propuesta y depende de autorizaciones institucionales.

## Estado del proyecto

| Funciona | Está simulado | Falta validar |
|---|---|---|
| App y consola conectadas | Buses, filas y tiempos | Precisión del conteo |
| Alertas, recomendación y simulación | Conteo con cámaras | Piloto con un bus y red 4G |
| Conteo y GPS en el montaje con ESP32 | Reportes históricos | Integración con ESPOL911 y GTSI |

## Tecnología

| Parte | Herramientas |
|---|---|
| Interfaces y simulador | JavaScript sin framework, HTML, CSS |
| Mapa | Leaflet, OpenStreetMap |
| Modelo 3D | Three.js |
| Equipo del bus | ESP32, Arduino C++, Firebase Realtime Database |
| Videos y pruebas | Python, Playwright, FFmpeg |
| Publicación | GitHub Pages |

## Abrirlo en tu computador

Necesitas Python y conexión a internet para el mapa.

```bash
git clone https://github.com/dbolanos-s/movespol.git
cd movespol/prototipos/movespol-web
python -m http.server 8000
```

Abre `http://localhost:8000`.

## Carpetas

| Carpeta | Contenido |
|---|---|
| [`prototipos/movespol-web`](prototipos/movespol-web/) | La página publicada, la app, la consola y el modelo 3D |
| [`prototipos/movespol-smart-campus`](prototipos/movespol-smart-campus/) | Prototipo integrado del que se genera la app |
| [`prototipos/movespol-bus-real`](prototipos/movespol-bus-real/) | Firmware del ESP32 y vista del bus con datos reales |
| [`sprints`](sprints/) | La consola al cierre de cada sprint |

## Créditos

Prototipo web: **Doménica Bolaños**, Ingeniería en Computación, ESPOL.

Proyecto de un equipo de cuatro estudiantes de Computación, Telemática, Mecatrónica y Minas para el reto «Movilización inteligente» de InnovAcción (i3lab, ESPOL, 2026).

---

**In English.** MoveSpol is a campus transit project for ESPOL (Ecuador). Students see when their bus arrives and whether it will have room; the operations team sees where queues build up, simulates a response and authorizes it. The repo includes an interactive web prototype with simulated data, and an ESP32 device that counts passengers and reports GPS.
