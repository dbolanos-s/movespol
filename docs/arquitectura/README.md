# Arquitectura

ESP32 (ToF, Reed, GPS, SIM800L) → Backend Node.js (valida, deduplica, calcula ETA con Turf.js) → Firebase RTDB (`public/` y `admin/`) → React *Servicios Generales* y Flutter *MoveSpol estudiantes*.

- **Conteo interior** (aforo del bus): sensores ToF. **Concentración exterior** (personas esperando): cámaras de parada autorizadas, opcional, Fase 9. Son métricas distintas y no se mezclan.
- La app estudiantil solo ve ubicación, rutas, paradas, ETA, conexión y última actualización.
- Mapas: Google Maps Platform en las dos apps (ver `docs/api/google-maps.md`).
- El mapa de concentración es solo para personal autorizado de Servicios Generales.
- Fase 1: todo con datos simulados (`simulated: true`), sin Firebase real, hardware ni cámaras.
