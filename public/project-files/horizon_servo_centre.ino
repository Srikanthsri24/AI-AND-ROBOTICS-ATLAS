#include <Servo.h>

// Preparation only: remove the horn and carrier before enabling servo power.
// USB powers Uno logic; a separate matched5V source powers the servo.
// Join negative references, never the two positive supplies.
Servo panMotor;
void setup() {
  Serial.begin(115200);
  panMotor.write(90);
  panMotor.attach(9);
  Serial.println(F("D9 requests nominal centre. No automatic sweep in this sketch."));
  Serial.println(F("Observe the unloaded shaft. Switch BOTH sources off before fitting the horn."));
}
void loop() {
  // Hold the preparation request. Upload automatic_solar_sweep.ino only
  // after the complete carrier, sensor, button and wiring have been checked.
}
