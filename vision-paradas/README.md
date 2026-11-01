# vision-paradas (módulo opcional, Fase 9)

Estimará cuántas personas esperan en una zona delimitada de la parada. **No** se desarrolla hasta que el resto de la plataforma funcione y exista autorización institucional de ESPOL.

Reglas:
- Sin reconocimiento facial, sin identificación biométrica, sin seguimiento individual.
- Solo se envía un número agregado al backend; el video no sale del servidor ni se guarda.
- No se duplica el conteo interior de los buses (eso lo hacen los sensores ToF).
- No subir video real ni credenciales de cámaras (`vision-paradas/data/` está ignorado).

Entorno:
```bash
cd vision-paradas
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
```
