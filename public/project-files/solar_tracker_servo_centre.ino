#include <Servo.h>

// Preparation only: both servos are unmounted, with horns/brackets removed.
// USB powers Uno logic. A separate matched regulated 5 V source powers motors.
// Share the signal ground reference; never join the two positive supplies.
Servo panMotor, tiltMotor;

void setup() {
  Serial.begin(115200);
  panMotor.write(90);
  tiltMotor.write(90);
  panMotor.attach(9);
  tiltMotor.attach(10);
  Serial.println(F("Pan D9 and tilt D10 request 90 degrees."));
  Serial.println(F("Let the motors hold, then switch ALL power off before fitting horns."));
}

void loop() {
  // Keep holding the fixed preparation requests. This is not the tracker sketch.
}
