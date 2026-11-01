# Google Maps Platform: configuración

Requisito obligatorio: las dos apps muestran mapas con Google Maps Platform.

| App | Paquete | API de Google |
|---|---|---|
| Servicios Generales (React) | `@vis.gl/react-google-maps` | Maps JavaScript API |
| Estudiantes (Flutter) | `google_maps_flutter` | Maps SDK for Android (iOS después) |

Google Routes API es opcional y no hace falta para el MVP: el ETA se calcula en Node.js con Turf.js sobre las rutas internas verificadas.

**Se puede desarrollar sin clave.** Sin `VITE_GOOGLE_MAPS_API_KEY` la web muestra «Google Maps no está configurado»; el backend y el simulador funcionan igual. «Funciona» solo se afirma cuando el mapa se renderiza (la web muestra el estado `listo` cuando Google carga las teselas).

## 1. Proyecto y facturación
1. Entra a <https://console.cloud.google.com> con la cuenta del proyecto.
2. Crea un proyecto (por ejemplo `movespol`).
3. Vincula una cuenta de facturación: Maps Platform la exige aunque el uso quede dentro de la capa gratuita. Revisa los precios y cupos gratuitos vigentes en la página oficial antes de activar.

## 2. APIs a habilitar (APIs y servicios → Biblioteca)
- **Maps JavaScript API** (web).
- **Maps SDK for Android** (app estudiantil).
- **Maps SDK for iOS**: solo cuando se prepare la versión iPhone.

## 3. Claves separadas por plataforma (APIs y servicios → Credenciales → Crear credenciales → Clave de API)
Crea **tres claves distintas**: `movespol-web`, `movespol-android`, `movespol-ios`. Nombra cada una y restríngela así:

**Web**
- Restricción de aplicación: *Sitios web (referentes HTTP)*.
  - Desarrollo: `http://localhost:5173/*` y `https://*.app.github.dev/*`.
  - Producción: solo el dominio real de Servicios Generales. Quita los de desarrollo cuando publiques.
- Restricción de API: solo *Maps JavaScript API*.

**Android**
- Restricción de aplicación: *Apps de Android* → nombre de paquete (por ejemplo `ec.edu.espol.movespol`) y huella SHA-1 del certificado de firma.
- SHA-1 de depuración: `keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android`
- Agrega también el SHA-1 del certificado de lanzamiento cuando exista.
- Restricción de API: solo *Maps SDK for Android*.

**iOS**
- Restricción de aplicación: *Apps de iOS* → identificador de paquete (bundle ID).
- Restricción de API: solo *Maps SDK for iOS*.

## 4. Límites de uso, presupuesto y alertas
- Facturación → Presupuestos y alertas → crea un presupuesto mensual bajo con avisos al 50 %, 90 % y 100 %. **Un presupuesto solo avisa; no corta el gasto.**
- Para limitar el gasto de verdad: APIs y servicios → cada API de Maps → Cuotas → fija un máximo diario de solicitudes.
- Asigna al menos dos personas del equipo como destinatarias de las alertas.

## 5. Map ID (web)
Google Maps Platform → Administración de mapas → Crear ID de mapa (JavaScript, vector). Se necesita para los marcadores avanzados. Mientras no exista, la web usa `DEMO_MAP_ID`.

## 6. Variables de entorno (sin publicar credenciales)
`web-servicios-generales/.env.example` (va al repositorio, sin valores):
```
VITE_GOOGLE_MAPS_API_KEY=
VITE_GOOGLE_MAPS_MAP_ID=
```
- Copia a `web-servicios-generales/.env.local` (ignorado por git) y pega tu clave **web** restringida.
- Alternativa en Codespaces: Settings → Codespaces → Secrets con `VITE_GOOGLE_MAPS_API_KEY`; Vite la lee del entorno.
- Las claves de cliente se ven en el navegador y en la app: la protección son las restricciones del paso 3, no ocultarlas.
- Nunca subas claves reales. `npm run verify` busca patrones de claves de Google en el código.

## 7. Flutter (cuando se cree el proyecto)
Android: guarda la clave en `app-estudiantes/android/local.properties` (ignorado) como `MAPS_API_KEY=...` y léela en `android/app/build.gradle` hacia `manifestPlaceholders`; en `AndroidManifest.xml` usa `<meta-data android:name="com.google.android.geo.API_KEY" android:value="${MAPS_API_KEY}"/>`. iOS: se inyecta desde un `.xcconfig` ignorado. Los pasos exactos dependen de la versión de Flutter y del plugin; se validan al crear el proyecto.
