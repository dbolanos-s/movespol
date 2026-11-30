# MoveSpol — Bus real (ESP32 + GPS + conteo en la puerta)

Copia del prototipo `movespol-smart-campus` con un bus conectado a datos reales. Un ESP32 instalado en cualquier bus envía su posición GPS y el conteo de personas a **Firebase Realtime Database**, y MoveSpol lo muestra en vivo.

```
GPS NEO-6M + 2 HC-SR04 ─► ESP32 ──(hotspot del celular)──► Firebase ──► MoveSpol
```

| Archivo | Qué hace |
|---|---|
| `firmware/movespol_bus/movespol_bus.ino` | Código completo del ESP32: conteo, GPS, envío a Firebase y página local de diagnóstico |
| `bus-real.html` | Vista en vivo del bus real, sin límite de campus (sirve aunque el bus esté fuera de ESPOL) |
| `index.html` | Prototipo completo. El Panel de demostración puede reemplazar al bus simulado GEA-5093 por el real |
| `js/telemetria.js` | Lee Firebase en tiempo real y entrega los datos al resto de la app |

## Paso 1 · Hardware

| Pieza | Conexión al ESP32 | Nota |
|---|---|---|
| GPS NEO-6M | TX → GPIO 16 · RX → GPIO 17 · VCC → 5 V · GND | Antena mirando al cielo (cerca del parabrisas) |
| HC-SR04 A (exterior) | TRIG → GPIO 18 · ECHO → GPIO 19 · VCC → 5 V · GND | **ECHO con divisor 1 kΩ / 2 kΩ** (entrega 5 V) |
| HC-SR04 B (interior) | TRIG → GPIO 21 · ECHO → GPIO 22 · VCC → 5 V · GND | **ECHO con divisor 1 kΩ / 2 kΩ** |
| Alimentación | Power bank USB o convertidor 12 V → 5 V del bus | Al menos 1 A |

Los dos sensores van en el marco de la puerta, separados 20–30 cm: A hacia afuera y B hacia adentro. Quien entra corta primero A y luego B (+1); quien sale, B y luego A (−1).

## Paso 2 · Firebase (Realtime Database)

1. En la consola de Firebase abre tu proyecto → **Realtime Database**.
2. La base del proyecto es `https://movespol-default-rtdb.firebaseio.com` (ya configurada en el código del ESP32 y en `js/config.js`).
3. Pestaña **Reglas**. Para el prototipo deja lectura y escritura abiertas solo en `buses`:

```json
{
  "rules": {
    "buses": { ".read": true, ".write": true },
    ".read": false,
    ".write": false
  }
}
```

Pulsa **Publicar**. Para un uso real habría que exigir una clave al ESP32.

## Paso 3 · Cargar el código en el ESP32

1. Arduino IDE → **Preferencias** → en «Gestor de URLs adicionales de tarjetas» agrega
   `https://espressif.github.io/arduino-esp32/package_esp32_index.json`
2. **Herramientas → Placa → Gestor de tarjetas**: instala **esp32** (Espressif).
3. **Programa → Incluir librería → Administrar bibliotecas**: instala **TinyGPSPlus** (Mikal Hart).
4. Abre `firmware/movespol_bus/movespol_bus.ino` y cambia la sección **CONFIGURACIÓN**:
   - `WIFI_INTERNET` y `CLAVE_INTERNET`: el hotspot del celular (2,4 GHz).
   - `PLACA`: el bus donde va el equipo (por ejemplo `GEA-5093`).
5. Placa **ESP32 Dev Module**, elige el puerto COM y pulsa **Subir**.
6. Abre el **Monitor serie** a 115200 baudios. Debe aparecer `[NUBE] envío: 200` cada 3 s.

## Paso 4 · Comprobar los datos

- En el navegador abre `https://movespol-default-rtdb.firebaseio.com/buses/real.json`: deben aparecer `lat`, `lng`, `actual`, `entradas`, `salidas`, cambiando al recargar.
- El GPS tarda de 30 s a 1 min la primera vez y necesita cielo abierto. Mientras busca satélites envía `"gps": false`.
- Diagnóstico local: conéctate a la red `ESP32_Rastreo_Conteo` (clave `12345678`) y abre `http://192.168.4.1`.

## Paso 5 · Verlo en MoveSpol

**Vista en vivo (cualquier lugar)**
1. Abre `bus-real.html`.
2. Pega la dirección de Firebase arriba y pulsa **Conectar** (se guarda en el navegador).
3. El mapa sigue al bus con su rastro, personas a bordo, entradas, salidas, velocidad y satélites. Si el ESP32 deja de enviar, el bus queda en su última posición con el aviso «Sin datos hace X s».

**Dentro del prototipo**
1. Abre `index.html` → **Panel de demostración**.
2. En «Bus real (ESP32 + GPS)» pega la dirección y pulsa **Conectar**.
3. Pulsa **Usar el bus real como GEA-5093**. Ese bus deja de ser simulado:
   - En el campus y sobre la Ruta Completa: se mueve en el mapa con su ocupación real y calcula su llegada a cada parada (app del estudiante incluida).
   - Fuera del campus o de la ruta: la tarjeta «Bus real» lo indica y ofrece la **Vista en vivo**.

Sin ESP32 se puede probar todo con **Datos de prueba**, que recorre la Ruta Completa.

## Cómo abrirlo

```powershell
python -m http.server 8765 --directory prototipos/movespol-bus-real
```

Luego `http://localhost:8765/` (prototipo) o `http://localhost:8765/bus-real.html` (vista en vivo).

Para publicar en GitHub Pages esta versión en lugar de la otra:

```powershell
git subtree split --prefix prototipos/movespol-bus-real -b gh-pages-bus-real
```

```powershell
git push origin gh-pages-bus-real:gh-pages --force
```
