# app-estudiantes (Flutter)

Estado: **el proyecto Flutter todavía no está creado** (Flutter no está instalado en este Codespace).

Muestra únicamente: posición de los buses, rutas, paradas, selección de parada, ETA calculado por el backend, conexión y última actualización. **No** muestra aforo, entradas/salidas, concentración ni datos de cámaras.

Crear el proyecto (con Flutter instalado):
```bash
cd app-estudiantes
flutter create --org ec.edu.espol --project-name movespol_estudiantes --platforms=android .
flutter pub add google_maps_flutter http
flutter analyze
```
Clave de Google Maps: ver `docs/api/google-maps.md`. Compilar y probar en un Android físico se hace en un equipo local; el Codespace sirve para el análisis estático.
