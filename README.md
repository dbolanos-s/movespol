# MoveSpol — Transporte inteligente ESPOL

Monorepo: backend (Node.js), web de **Servicios Generales** (React + Vite), app estudiantil (Flutter), firmware ESP32, visión artificial opcional, simulador y documentación.

**Estado (Fase 1):** todo funciona con datos simulados (`simulated: true`). Sin Firebase real, hardware ni cámaras.

## Inicio rápido
```bash
npm run install:all     # instala backend y web
npm run dev             # backend :3000 y React :5173
npm run verify          # pruebas y revisión de secretos
npm run simulador       # eventos de ejemplo con el contrato del ESP32
```
Google Maps necesita una clave propia: `docs/api/google-maps.md`. Sin clave la web muestra un aviso y todo lo demás sigue funcionando.

## Carpetas
`backend/` · `web-servicios-generales/` · `app-estudiantes/` · `firmware-esp32/` · `vision-paradas/` · `simulador/` · `shared/` · `docs/` · `prototipos/` (referencia visual, no modificar)

## Reglas
- No subir claves, tokens, `.env`, credenciales de Firebase ni video real.
- Una rama por tarea y Pull Request revisado por la otra persona.
- La app estudiantil no recibe datos internos: se separan en el backend y en Firebase, no solo en la interfaz.
