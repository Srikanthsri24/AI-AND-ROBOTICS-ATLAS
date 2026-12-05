// Diagnostic only: keep AA motor power OFF. Reload automatic_self_parking.ino
// after checking the three modules at 20 cm and 40 cm from their acoustic faces.
constexpr byte TRIG[] = {A0, A2, A4};
constexpr byte ECHO[] = {A1, A3, A5};
constexpr byte STBY = 12;
const char* names[] = {"Right curb", "Front", "Rear"};
byte sensor = 0;

void setup() {
  Serial.begin(115200);
  pinMode(STBY, OUTPUT);
  digitalWrite(STBY, LOW);
  const byte motorPins[] = {3, 5, 4, 7, 8, 11};
  for (byte pin : motorPins) {
    pinMode(pin, OUTPUT);
    digitalWrite(pin, LOW);
  }
  for (byte i = 0; i < 3; i++) {
    pinMode(TRIG[i], OUTPUT);
    digitalWrite(TRIG[i], LOW);
    pinMode(ECHO[i], INPUT);
  }
}

void loop() {
  digitalWrite(TRIG[sensor], LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG[sensor], HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG[sensor], LOW);
  const unsigned long duration = pulseIn(ECHO[sensor], HIGH, 13000);
  Serial.print(names[sensor]);
  Serial.print(": ");
  if (duration) {
    Serial.print(duration / 58);
    Serial.println(" cm");
  } else {
    Serial.println("No echo");
  }
  sensor = (sensor + 1) % 3;
  delay(60);
}
