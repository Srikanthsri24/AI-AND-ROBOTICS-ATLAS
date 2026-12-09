// Smart vehicle headlights · Arduino Uno R3 · Arduino C++
// Each white LED uses its OWN 220 ohm series resistor.
// CdS: 5V -> CdS -> input junction -> 10k -> GND.
// A0 roof, A1 forward. D2 switch to GND; INPUT_PULLUP.
const uint8_t LOW_PINS[] = {5, 6};
const uint8_t HIGH_PINS[] = {9, 10};
const uint16_t DARK_COUNT = 340, DAY_COUNT = 501;
const uint16_t CLEAR_COUNT = 530, GLARE_COUNT = 675;
const uint32_t REARM_MS = 900;
bool darkRoad = false, forwardGlare = false, recovering = false;
uint32_t clearAt = 0, lastReport = 0;

void setup() {
  pinMode(2, INPUT_PULLUP);
  for (uint8_t pin : LOW_PINS) { pinMode(pin, OUTPUT); digitalWrite(pin, LOW); }
  for (uint8_t pin : HIGH_PINS) { pinMode(pin, OUTPUT); digitalWrite(pin, LOW); }
  Serial.begin(115200);
}

void loop() {
  const uint32_t now = millis();
  const int roof = analogRead(A0), front = analogRead(A1);
  const bool manualDip = digitalRead(2) == LOW;
  if (roof <= DARK_COUNT) darkRoad = true;
  else if (roof >= DAY_COUNT) darkRoad = false;
  if (front >= GLARE_COUNT) forwardGlare = true;
  else if (front <= CLEAR_COUNT) forwardGlare = false;

  bool lowBeam = false, highBeam = false;
  if (darkRoad && !forwardGlare && !manualDip) {
    if (!recovering) { clearAt = now; recovering = true; }
    highBeam = uint32_t(now - clearAt) >= REARM_MS;
    lowBeam = !highBeam;
  } else {
    recovering = false;
    lowBeam = manualDip || (darkRoad && forwardGlare);
  }
  // Break before make: never intentionally energize both pairs together.
  for (uint8_t pin : LOW_PINS) digitalWrite(pin, LOW);
  for (uint8_t pin : HIGH_PINS) digitalWrite(pin, LOW);
  if (lowBeam) for (uint8_t pin : LOW_PINS) digitalWrite(pin, HIGH);
  if (highBeam) for (uint8_t pin : HIGH_PINS) digitalWrite(pin, HIGH);

  if (uint32_t(now - lastReport) >= 100) {
    lastReport = now;
    Serial.print(roof); Serial.print(','); Serial.print(front); Serial.print(',');
    Serial.println(highBeam ? "HIGH" : lowBeam ? "LOW" : "OFF");
  }
}
