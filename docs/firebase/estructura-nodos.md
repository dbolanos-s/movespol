# Estructura de nodos de Firebase Realtime Database (preliminar)

```
public/            lectura: cualquiera (app estudiantil)   escritura: solo backend
  buses/ routes/ stops/ etas/
admin/             lectura: rol Servicios Generales        escritura: solo backend
  buses/ occupancy/ passenger_events/ stop_concentration/ diagnostics/ alerts/
device_status/     lectura: Servicios Generales            escritura: solo backend
```

Reglas de diseño:
- Ningún campo interno (aforo, entradas, salidas, temperatura, concentración) va dentro de `public/`, aunque la app no lo muestre.
- El ESP32 nunca escribe en Firebase: envía al backend, que valida, deduplica por `event_id` y publica.
- No se publica el nodo raíz. Las reglas se escriben y se prueban con el emulador en la Fase 3.
