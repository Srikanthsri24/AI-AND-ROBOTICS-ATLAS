/** Temporary commissioning sketch, separate from the exhibition access-code sketch. */
export const exhibitionLockCalibrationProgram={
 filename:'exhibition_servo_calibration.ino',
 source:`#include <Servo.h>
Servo shaft;
const byte SIGNAL_PIN=9;
const int RETRACTED=35, EXTENDED=78;
void setup(){
  Serial.begin(115200);
  shaft.write(RETRACTED);
  shaft.attach(SIGNAL_PIN);
  Serial.println(F("Rod removed. r = 35 degrees; e = 78 degrees."));
}
void loop(){
  if(!Serial.available()) return;
  const char key=Serial.read();
  if(key=='r'){
    shaft.write(RETRACTED);
    Serial.println(F("35 degrees: retracted reference"));
  }else if(key=='e'){
    shaft.write(EXTENDED);
    Serial.println(F("78 degrees: extended reference"));
  }
}
`,
};
