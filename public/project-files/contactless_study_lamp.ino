// Contactless gesture-controlled study lamp — Arduino Uno R3
// Receivers: left OUT -> D2, right OUT -> D3, active LOW; INPUT_PULLUP.
// Both optical pairs: 5V/GND. Three separate 220-ohm LED branches:
// D5 -> resistor -> LED1 anode; D6 -> resistor -> LED2 anode;
// D9 -> resistor -> LED3 anode. All three cathodes -> GND.
// No extra libraries. Serial Monitor: 115200 baud.
const uint8_t LEFT_PIN = 2, RIGHT_PIN = 3;
const uint8_t LED_PINS[3] = {5, 6, 9};
const uint8_t PWM_LEVELS[4] = {0, 85, 170, 255};
const uint32_t GESTURE_WINDOW_MS = 650, CLEAR_MS = 70;
uint8_t brightnessLevel = 0, firstPath = 0;
bool armed = false, clearing = false;
uint32_t firstAt = 0, clearAt = 0;
void waitForClear() { armed = false; firstPath = 0; clearing = false; }
void sampleGesture(uint32_t now, bool leftBlocked, bool rightBlocked) {
  if (!armed) {
    if (leftBlocked || rightBlocked) { clearing = false; return; }
    if (!clearing) { clearing = true; clearAt = now; }
    if (uint32_t(now - clearAt) >= CLEAR_MS) {
      armed = true; firstPath = 0; clearing = false;
      Serial.println("Ready: left-right brightens; right-left dims.");
    }
    return;
  }
  if (firstPath == 0) {
    if (leftBlocked && rightBlocked) {
      Serial.println("Both blocked together: unchanged."); waitForClear();
    } else if (leftBlocked || rightBlocked) {
      firstPath = leftBlocked ? 1 : 2; firstAt = now;
    }
    return;
  }
  if (uint32_t(now - firstAt) > GESTURE_WINDOW_MS) {
    Serial.println("Gesture timed out: unchanged."); waitForClear(); return;
  }
  if ((firstPath == 1 && rightBlocked) || (firstPath == 2 && leftBlocked)) {
    if (firstPath == 1 && brightnessLevel < 3) ++brightnessLevel;
    if (firstPath == 2 && brightnessLevel > 0) --brightnessLevel;
    Serial.print("Brightness level: "); Serial.println(brightnessLevel);
    waitForClear();
  }
}
void setup() {
  Serial.begin(115200);
  pinMode(LEFT_PIN, INPUT_PULLUP); pinMode(RIGHT_PIN, INPUT_PULLUP);
  for (uint8_t i = 0; i < 3; ++i) {
    pinMode(LED_PINS[i], OUTPUT); analogWrite(LED_PINS[i], 0);
  }
}
void loop() {
  sampleGesture(uint32_t(millis()), digitalRead(LEFT_PIN) == LOW,
                digitalRead(RIGHT_PIN) == LOW);
  for (uint8_t i = 0; i < 3; ++i)
    analogWrite(LED_PINS[i], PWM_LEVELS[brightnessLevel]);
}
