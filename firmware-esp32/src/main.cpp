#include <Arduino.h>

// Firmware mínimo de la Fase 1: solo comprueba que el proyecto compila.
// No hay sensores ni comunicación todavía (Fases 7 y 8).
void setup() {
  Serial.begin(115200);
  Serial.println("MoveSpol firmware base");
}

void loop() {
  delay(1000);
}
