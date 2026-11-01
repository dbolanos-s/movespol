# Endpoints (Fase 1, datos simulados)

| Método | Ruta | Acceso | Contenido |
|---|---|---|---|
| GET | `/health` | público | Estado del servicio |
| GET | `/api/buses` | público | id, ruta, posición, conexión, hora de actualización, ETA a cada parada. **Sin aforo.** |
| GET | `/api/routes` | público | Polilíneas de rutas (simuladas) |
| GET | `/api/stops` | público | Paradas (simuladas) |
| GET | `/api/admin/buses` | Servicios Generales | Datos públicos + aforo, entradas, salidas, sensores |

`/api/admin/*` usa hoy un token de desarrollo (`ADMIN_DEV_TOKEN`; vacío = cerrado). En la Fase 3 se reemplaza por Firebase Authentication con roles.

Todo lo que devuelve la Fase 1 lleva `simulated: true`.
