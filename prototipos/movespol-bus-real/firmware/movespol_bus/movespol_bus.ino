/*
 * MoveSpol · Bus real
 * ESP32 + GPS NEO-6M + 2 HC-SR04 (conteo en la puerta)
 *
 * - Cuenta entradas y salidas con dos sensores ultrasónicos (A exterior, B interior).
 * - Lee la posición del GPS.
 * - Envía todo a Firebase Realtime Database cada 3 s (por el hotspot de un celular).
 * - Mantiene su propia red "ESP32_Rastreo_Conteo" con la página de diagnóstico en http://192.168.4.1
 *
 * Librerías (Arduino IDE → Administrar bibliotecas): TinyGPSPlus (Mikal Hart).
 * Placa: "ESP32 Dev Module" (paquete esp32 de Espressif).
 */
#include <WiFi.h>
#include <WebServer.h>
#include <HTTPClient.h>
#include <WiFiClientSecure.h>
#include <TinyGPS++.h>
#include <HardwareSerial.h>

// ==========================================
// 1. CONFIGURACIÓN (cambia estos valores)
// ==========================================
const char* WIFI_INTERNET = "NOMBRE_DEL_HOTSPOT";   // red con internet (hotspot del celular)
const char* CLAVE_INTERNET = "CLAVE_DEL_HOTSPOT";
// Dirección de tu Realtime Database + /buses/real.json
const char* URL_FIREBASE = "https://movespol-default-rtdb.firebaseio.com/buses/real.json";
const char* PLACA = "GEA-5093";                       // bus donde va instalado el equipo
const unsigned long INTERVALO_ENVIO_MS = 3000;

// Red propia del ESP32 (diagnóstico local)
const char* ssidAP = "ESP32_Rastreo_Conteo";
const char* passAP = "12345678";
WebServer server(80);

// ==========================================
// 2. GPS Y SENSORES ULTRASÓNICOS
// ==========================================
TinyGPSPlus gps;
HardwareSerial SerialGPS(2);   // UART2: GPIO 16 (RX) ← TX del GPS, GPIO 17 (TX) → RX del GPS

#define TRIG_A 18
#define ECHO_A 19   // usar divisor 1k/2k: el HC-SR04 entrega 5 V
#define TRIG_B 21
#define ECHO_B 22   // usar divisor 1k/2k

const int MARGEN_VARIACION_CM = 25;       // variación mínima respecto al fondo para detectar paso
const int HISTERESIS_CM = 8;              // margen anti-rebote al salir del haz
const unsigned long TIMEOUT_CRUCE = 1500; // tiempo máximo (ms) para cruzar de A a B

long baseA = 200, baseB = 200;
long distA = 200, distB = 200;
volatile int contadorPersonas = 0;
volatile int totalEntradas = 0;
volatile int totalSalidas = 0;
bool activoA = false, activoB = false;
String ultimoEvento = "Calibrado y listo";
int estado = 0;
unsigned long tiempoEstado = 0;

// Copia de los datos del GPS para la tarea de envío (corre en el otro núcleo)
volatile double gLat = 0, gLng = 0, gVel = 0, gRumbo = 0;
volatile int gSats = 0;
volatile bool gValido = false;
volatile int ultimoCodigoEnvio = 0;

// ==========================================
// 3. PÁGINA LOCAL DE DIAGNÓSTICO
// ==========================================
const char index_html[] PROGMEM = R"rawliteral(
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Monitor ESP32 | Conteo y GPS</title>
  <style>
    :root { --bg:#0f172a; --card:#1e293b; --text:#f8fafc; --muted:#94a3b8; --accent:#38bdf8; --green:#22c55e; --red:#ef4444; --amber:#f59e0b; }
    * { box-sizing:border-box; margin:0; padding:0; font-family:system-ui,-apple-system,sans-serif; }
    body { background:var(--bg); color:var(--text); padding:16px; display:flex; justify-content:center; }
    .container { width:100%; max-width:600px; display:flex; flex-direction:column; gap:16px; }
    header { display:flex; justify-content:space-between; align-items:center; background:var(--card); padding:16px; border-radius:12px; border:1px solid #334155; }
    h1 { font-size:1.2rem; font-weight:700; color:var(--accent); }
    .badge { font-size:.75rem; padding:4px 10px; border-radius:999px; background:rgba(34,197,94,.2); color:var(--green); font-weight:600; }
    .card { background:var(--card); padding:18px; border-radius:12px; border:1px solid #334155; }
    .card-title { font-size:.85rem; text-transform:uppercase; letter-spacing:.05em; color:var(--muted); margin-bottom:12px; font-weight:600; }
    .main-counter { text-align:center; padding:10px 0; }
    .main-counter .number { font-size:4rem; font-weight:800; line-height:1; }
    .main-counter .label { font-size:.9rem; color:var(--muted); margin-top:6px; }
    .stats-grid, .sensors-grid { display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-top:14px; }
    .stat-box { background:#0f172a; padding:12px; border-radius:8px; text-align:center; }
    .stat-val { font-size:1.5rem; font-weight:700; }
    .in-color { color:var(--green); } .out-color { color:var(--red); }
    .sensor-box { background:#0f172a; padding:12px; border-radius:8px; border-left:4px solid #475569; transition:.15s; }
    .sensor-box.active { border-left-color:var(--amber); background:rgba(245,158,11,.12); }
    .sensor-name { font-size:.8rem; color:var(--muted); }
    .sensor-dist { font-size:1.3rem; font-weight:700; margin-top:4px; }
    .sensor-base { font-size:.75rem; color:var(--accent); margin-top:4px; }
    .row { display:flex; justify-content:space-between; padding:8px 0; border-bottom:1px solid #334155; font-size:.95rem; }
    .row:last-child { border-bottom:none; }
    .val { font-weight:600; font-family:monospace; color:var(--accent); }
    .btn-group { display:flex; gap:10px; margin-top:12px; }
    button, .btn-link { flex:1; padding:12px; border:none; border-radius:8px; font-weight:600; font-size:.85rem; cursor:pointer; text-align:center; text-decoration:none; }
    .btn-map { background:var(--accent); color:#0f172a; } .btn-cal { background:#0284c7; color:#fff; } .btn-reset { background:#334155; color:var(--text); }
    .event-log { font-size:.85rem; color:var(--amber); text-align:center; margin-top:8px; }
  </style>
</head>
<body>
  <div class="container">
    <header><h1>MoveSpol | Equipo del bus</h1><span class="badge" id="connStatus">EN VIVO</span></header>
    <div class="card">
      <div class="card-title">Conteo en la puerta</div>
      <div class="main-counter"><div class="number" id="totalActual">0</div><div class="label">Personas a bordo</div></div>
      <div class="stats-grid">
        <div class="stat-box"><div class="stat-val in-color" id="entradas">0</div><div class="sensor-name">Entradas (A &rarr; B)</div></div>
        <div class="stat-box"><div class="stat-val out-color" id="salidas">0</div><div class="sensor-name">Salidas (B &rarr; A)</div></div>
      </div>
      <div class="event-log" id="ultimoEvento">Esperando movimiento...</div>
      <div class="btn-group"><button class="btn-cal" onclick="fetch('/calibrar')">Calibrar fondo</button><button class="btn-reset" onclick="fetch('/reset')">Reiniciar conteo</button></div>
    </div>
    <div class="card">
      <div class="card-title">Sensores HC-SR04</div>
      <div class="sensors-grid">
        <div class="sensor-box" id="boxA"><div class="sensor-name">Sensor A (exterior)</div><div class="sensor-dist" id="distA">-- cm</div><div class="sensor-base" id="baseA">Reposo: -- cm</div></div>
        <div class="sensor-box" id="boxB"><div class="sensor-name">Sensor B (interior)</div><div class="sensor-dist" id="distB">-- cm</div><div class="sensor-base" id="baseB">Reposo: -- cm</div></div>
      </div>
    </div>
    <div class="card">
      <div class="card-title">GPS (NEO-6M) y envío a MoveSpol</div>
      <div class="row"><span>Señal GPS:</span><span class="val" id="gpsFix">Buscando...</span></div>
      <div class="row"><span>Latitud:</span><span class="val" id="lat">0.000000</span></div>
      <div class="row"><span>Longitud:</span><span class="val" id="lng">0.000000</span></div>
      <div class="row"><span>Velocidad:</span><span class="val" id="vel">0.0 km/h</span></div>
      <div class="row"><span>Satélites:</span><span class="val" id="sats">0</span></div>
      <div class="row"><span>Internet (hotspot):</span><span class="val" id="wifi">--</span></div>
      <div class="row"><span>Último envío a Firebase:</span><span class="val" id="envio">--</span></div>
      <div class="btn-group"><a id="mapLink" href="#" target="_blank" class="btn-link btn-map">Abrir en Google Maps</a></div>
    </div>
  </div>
  <script>
    const $ = id => document.getElementById(id);
    function actualizar() {
      fetch('/datos').then(r => r.json()).then(d => {
        $('connStatus').innerText = 'EN VIVO'; $('connStatus').style.color = '#22c55e';
        $('totalActual').innerText = d.actual; $('entradas').innerText = d.entradas; $('salidas').innerText = d.salidas;
        $('ultimoEvento').innerText = 'Último evento: ' + d.evento;
        $('distA').innerText = d.distA + ' cm'; $('distB').innerText = d.distB + ' cm';
        $('baseA').innerText = 'Reposo: ' + d.baseA + ' cm'; $('baseB').innerText = 'Reposo: ' + d.baseB + ' cm';
        $('boxA').className = d.actA ? 'sensor-box active' : 'sensor-box'; $('boxB').className = d.actB ? 'sensor-box active' : 'sensor-box';
        $('sats').innerText = d.sats;
        $('wifi').innerText = d.internet ? 'Conectado' : 'Sin conexión'; $('wifi').style.color = d.internet ? '#22c55e' : '#ef4444';
        $('envio').innerText = d.envio === 200 ? 'OK (200)' : (d.envio ? 'Error ' + d.envio : 'Aún no');
        if (d.gpsValid) {
          $('gpsFix').innerText = 'CONECTADO'; $('gpsFix').style.color = '#22c55e';
          $('lat').innerText = d.lat.toFixed(6); $('lng').innerText = d.lng.toFixed(6); $('vel').innerText = d.vel.toFixed(1) + ' km/h';
          $('mapLink').href = 'https://www.google.com/maps?q=' + d.lat + ',' + d.lng;
        } else { $('gpsFix').innerText = 'BUSCANDO SATÉLITES...'; $('gpsFix').style.color = '#f59e0b'; }
      }).catch(() => { $('connStatus').innerText = 'SIN CONEXIÓN'; $('connStatus').style.color = '#ef4444'; });
    }
    setInterval(actualizar, 400); actualizar();
  </script>
</body>
</html>
)rawliteral";

// ==========================================
// 4. MEDICIÓN, CALIBRACIÓN Y CONTEO
// ==========================================
long medirDistanciaCM(int pinTrig, int pinEcho) {
  digitalWrite(pinTrig, LOW);  delayMicroseconds(2);
  digitalWrite(pinTrig, HIGH); delayMicroseconds(10);
  digitalWrite(pinTrig, LOW);
  long duracion = pulseIn(pinEcho, HIGH, 25000);
  if (duracion == 0) return 400;
  long cm = duracion * 0.034 / 2;
  return (cm > 400) ? 400 : cm;
}

void calibrarSensores() {
  long sumaA = 0, sumaB = 0;
  const int muestras = 15;
  for (int i = 0; i < muestras; i++) {
    sumaA += medirDistanciaCM(TRIG_A, ECHO_A); delay(35);
    sumaB += medirDistanciaCM(TRIG_B, ECHO_B); delay(35);
  }
  baseA = sumaA / muestras;
  baseB = sumaB / muestras;
  if (baseA < MARGEN_VARIACION_CM + 10) baseA = 100;
  if (baseB < MARGEN_VARIACION_CM + 10) baseB = 100;
  long rangoComun = min(baseA, baseB);
  baseA = baseB = rangoComun;
  activoA = activoB = false;
  estado = 0;
  ultimoEvento = "Rango calibrado a " + String(rangoComun) + " cm";
  Serial.println("[CALIBRACION] Rango común: " + String(rangoComun) + " cm");
}

void procesarConteo() {
  distA = medirDistanciaCM(TRIG_A, ECHO_A); delay(35);
  distB = medirDistanciaCM(TRIG_B, ECHO_B); delay(35);

  long umbralActivarA = baseA - MARGEN_VARIACION_CM, umbralLiberarA = umbralActivarA + HISTERESIS_CM;
  long umbralActivarB = baseB - MARGEN_VARIACION_CM, umbralLiberarB = umbralActivarB + HISTERESIS_CM;

  if (!activoA && distA < umbralActivarA && distA > 2) activoA = true;
  else if (activoA && distA >= umbralLiberarA) activoA = false;
  if (!activoB && distB < umbralActivarB && distB > 2) activoB = true;
  else if (activoB && distB >= umbralLiberarB) activoB = false;

  if (estado != 0 && estado != 5 && (millis() - tiempoEstado > TIMEOUT_CRUCE)) estado = 5;

  switch (estado) {
    case 0:
      if (activoA && !activoB) { estado = 1; tiempoEstado = millis(); }
      else if (activoB && !activoA) { estado = 3; tiempoEstado = millis(); }
      else if (activoA && activoB) estado = 5;
      break;
    case 1:  // empezó en A, esperando B
      if (activoB) { estado = 2; tiempoEstado = millis(); }
      else if (!activoA && !activoB) estado = 0;
      break;
    case 2:  // A → B completado
      if (!activoA) {
        contadorPersonas++; totalEntradas++;
        ultimoEvento = "ENTRADA (+1)";
        Serial.println("[CONTEO] ENTRADA (+1) | A bordo: " + String(contadorPersonas));
        estado = 5;
      }
      break;
    case 3:  // empezó en B, esperando A
      if (activoA) { estado = 4; tiempoEstado = millis(); }
      else if (!activoA && !activoB) estado = 0;
      break;
    case 4:  // B → A completado
      if (!activoB) {
        if (contadorPersonas > 0) {
          contadorPersonas--; totalSalidas++;
          ultimoEvento = "SALIDA (-1)";
          Serial.println("[CONTEO] SALIDA (-1) | A bordo: " + String(contadorPersonas));
        }
        estado = 5;
      }
      break;
    case 5:  // esperar a que ambos vuelvan al fondo
      if (!activoA && !activoB) estado = 0;
      break;
  }
}

// ==========================================
// 5. ENVÍO A FIREBASE (núcleo 0, no frena el conteo)
// ==========================================
void tareaEnvio(void*) {
  WiFiClientSecure cliente;
  cliente.setInsecure();   // suficiente para el prototipo
  for (;;) {
    if (WiFi.status() == WL_CONNECTED) {
      HTTPClient http;
      http.begin(cliente, URL_FIREBASE);
      http.addHeader("Content-Type", "application/json");
      String b = "{\"placa\":\"" + String(PLACA) + "\"";
      b += ",\"gps\":" + String(gValido ? "true" : "false");
      b += ",\"lat\":" + String(gLat, 6);
      b += ",\"lng\":" + String(gLng, 6);
      b += ",\"vel\":" + String(gVel, 1);
      b += ",\"rumbo\":" + String(gRumbo, 0);
      b += ",\"sats\":" + String(gSats);
      b += ",\"actual\":" + String(contadorPersonas);
      b += ",\"entradas\":" + String(totalEntradas);
      b += ",\"salidas\":" + String(totalSalidas);
      b += ",\"t\":{\".sv\":\"timestamp\"}}";
      ultimoCodigoEnvio = http.PUT(b);
      Serial.println("[NUBE] envío: " + String(ultimoCodigoEnvio));
      http.end();
    } else {
      Serial.println("[NUBE] sin internet, reintentando...");
    }
    vTaskDelay(INTERVALO_ENVIO_MS / portTICK_PERIOD_MS);
  }
}

// ==========================================
// 6. RUTAS DEL SERVIDOR LOCAL
// ==========================================
void handleRoot() { server.send_P(200, "text/html", index_html); }

void handleDatos() {
  String json = "{";
  json += "\"actual\":" + String(contadorPersonas) + ",";
  json += "\"entradas\":" + String(totalEntradas) + ",";
  json += "\"salidas\":" + String(totalSalidas) + ",";
  json += "\"evento\":\"" + ultimoEvento + "\",";
  json += "\"distA\":" + String(distA) + ",";
  json += "\"distB\":" + String(distB) + ",";
  json += "\"baseA\":" + String(baseA) + ",";
  json += "\"baseB\":" + String(baseB) + ",";
  json += "\"actA\":" + String(activoA ? "true" : "false") + ",";
  json += "\"actB\":" + String(activoB ? "true" : "false") + ",";
  json += "\"gpsValid\":" + String(gValido ? "true" : "false") + ",";
  json += "\"lat\":" + String(gLat, 6) + ",";
  json += "\"lng\":" + String(gLng, 6) + ",";
  json += "\"vel\":" + String(gVel, 1) + ",";
  json += "\"sats\":" + String(gSats) + ",";
  json += "\"internet\":" + String(WiFi.status() == WL_CONNECTED ? "true" : "false") + ",";
  json += "\"envio\":" + String(ultimoCodigoEnvio);
  json += "}";
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.send(200, "application/json", json);
}

void handleReset() {
  contadorPersonas = 0; totalEntradas = 0; totalSalidas = 0;
  ultimoEvento = "Contadores reiniciados";
  server.send(200, "text/plain", "OK");
}

void handleCalibrar() { calibrarSensores(); server.send(200, "text/plain", "OK"); }

// ==========================================
// 7. SETUP Y LOOP
// ==========================================
void setup() {
  Serial.begin(115200);
  SerialGPS.begin(9600, SERIAL_8N1, 16, 17);
  pinMode(TRIG_A, OUTPUT); pinMode(ECHO_A, INPUT);
  pinMode(TRIG_B, OUTPUT); pinMode(ECHO_B, INPUT);
  delay(500);
  calibrarSensores();

  WiFi.mode(WIFI_AP_STA);                 // red propia + internet del celular
  WiFi.softAP(ssidAP, passAP);
  WiFi.begin(WIFI_INTERNET, CLAVE_INTERNET);

  Serial.println("\n==========================================");
  Serial.print("Red local:      "); Serial.println(ssidAP);
  Serial.print("Contraseña:     "); Serial.println(passAP);
  Serial.print("Página local:   http://"); Serial.println(WiFi.softAPIP());
  Serial.print("Conectando a:   "); Serial.println(WIFI_INTERNET);
  Serial.println("==========================================");

  server.on("/", handleRoot);
  server.on("/datos", handleDatos);
  server.on("/reset", handleReset);
  server.on("/calibrar", handleCalibrar);
  server.begin();

  xTaskCreatePinnedToCore(tareaEnvio, "envio", 8192, NULL, 1, NULL, 0);
}

void loop() {
  server.handleClient();
  while (SerialGPS.available() > 0) gps.encode(SerialGPS.read());
  if (gps.location.isUpdated()) {
    gLat = gps.location.lat();
    gLng = gps.location.lng();
    gVel = gps.speed.kmph();
    if (gps.course.isValid()) gRumbo = gps.course.deg();
  }
  gSats = gps.satellites.value();
  gValido = gps.location.isValid() && gps.location.age() < 5000;
  procesarConteo();
}
