#include <Arduino.h>
#include <Wire.h>
#include <Servo.h>
#include <Adafruit_APDS9960.h>
#include "R82Control.h"
#include "R82Calibration.h"

// Miniature classroom rig; positional servos and lightweight tagged samples.
// Keep the separate motor source OFF during USB programming and first setup.
// Uno R3 has no shaft or servo-voltage feedback in this wiring. Angles below
// are commanded-position ESTIMATES. 'a' records your manual wiring/coupling/
// source checks; it cannot measure them. INPUT_PULLUP cannot diagnose every
// missing receiver wire. The browser can inspect geometry that this Uno cannot.
using namespace R82;
constexpr uint8_t INTAKE=2, EXITS[3]={3,4,5}, HOLD_SERVO=9, SWIVEL_SERVO=10;
constexpr uint8_t SENSOR_ADDRESS=0x39, STATUS_REGISTER=0x93, COLOUR_REGISTER=0x94;
constexpr uint32_t SAMPLE_MS=5, MAX_SAMPLE_GAP_MS=10, RAW_MAX_AGE_MS=200;
constexpr int PULSE_MIN=544, PULSE_MAX=2400;
constexpr float NEUTRAL_DEGREES=65;
Adafruit_APDS9960 apds;
Servo holdServo, swivelServo;
State state=rest();
Calibration calibration=calibrationRest();
RGB raw={{0,0,0}};
uint16_t rawCeiling=0;
Real holdEstimate=0, swivelEstimate=0;
bool sensorInitialized=false, hasRaw=false, rawUsable=false;
bool operatorChecked=false, manualHoming=false, missedDeadline=false;
uint32_t lastTick=0, lastPoll=0, rawAt=0;
Action pendingAction=None;
Phase reportedPhase=Off;
Reason reportedReason=NeedsProgram;
bool reportPending=true;

bool readRegisters(uint8_t reg,uint8_t *buffer,uint8_t count) {
  Wire.clearWireTimeoutFlag();
  Wire.beginTransmission(SENSOR_ADDRESS);Wire.write(reg);
  if(Wire.endTransmission(false)!=0 || Wire.getWireTimeoutFlag())return false;
  if(Wire.requestFrom(SENSOR_ADDRESS,count,uint8_t(true))!=count || Wire.getWireTimeoutFlag())return false;
  for(uint8_t n=0;n<count;n++){const int value=Wire.read();if(value<0)return false;buffer[n]=uint8_t(value);}
  return true;
}
void pollColour(uint32_t now) {
  if(!sensorInitialized || uint32_t(now-lastPoll)<10)return;
  lastPoll=now;
  uint8_t status=0,data[8];
  if(!readRegisters(STATUS_REGISTER,&status,1)){hasRaw=false;return;}
  if(status&0x80){
    // CPSAT marks analog overload. Toggling AEN clears this latched flag;
    // do not reuse the overloaded sample as a colour or reference.
    hasRaw=false;apds.enableColor(false);apds.enableColor(true);return;
  }
  if(!(status&1))return;
  if(!readRegisters(COLOUR_REGISTER,data,8)){hasRaw=false;return;}
  const uint16_t clear=uint16_t(data[0])|(uint16_t(data[1])<<8);
  for(uint8_t n=0;n<3;n++)raw.c[n]=uint16_t(data[2+2*n])|(uint16_t(data[3+2*n])<<8);
  rawAt=millis();hasRaw=true;
  rawUsable=rawCeiling>0 && clear>0 && clear<rawCeiling && raw.c[0]<rawCeiling && raw.c[1]<rawCeiling && raw.c[2]<rawCeiling;
}
bool freshColour(uint32_t now) { return hasRaw && rawUsable && uint32_t(now-rawAt)<=RAW_MAX_AGE_MS; }
int pulseFor(Real relativeAngle) {
  const Real degrees=NEUTRAL_DEGREES+relativeAngle;
  return int(lroundf(PULSE_MIN+(PULSE_MAX-PULSE_MIN)*degrees/180));
}
void writeServos() { holdServo.writeMicroseconds(pulseFor(holdEstimate));swivelServo.writeMicroseconds(pulseFor(swivelEstimate)); }
void help() {
  Serial.println(F("RECYCLING SORTER / Uno R3 / 115200 baud"));
  Serial.println(F("b black, w white, B blue tag, G green tag; c clears calibration."));
  Serial.println(F("a acknowledge checked source/wiring/couplings; s arm then insert one NEW sample."));
  Serial.println(F("x stop/uncheck; r reset fault; h CONFIRM EMPTY RIG and home; ? status/help."));
  Serial.println(F("D2 intake; D3/D4/D5 exits; D9 hold; D10 swivel; A4 SDA/A5 SCL."));
  Serial.println(F("5 V motor positive stays separate from Uno5V; common signal ground required."));
  Serial.println(F("No shaft/voltage feedback: estimates are not measured angles. Recalibrate after power loss."));
}
void details() {
  help();
  Serial.print(F("calibration black/white/blue/green="));
  for(uint8_t n=0;n<4;n++)Serial.print(calibration.ready[n]?1:0);
  Serial.print(F(" raw="));for(uint8_t n=0;n<3;n++){Serial.print(raw.c[n],0);Serial.print(n==2?'\n':',');}
  Serial.print(F("manually checked="));Serial.print(operatorChecked?1:0);
  Serial.print(F(" missed sampling deadline="));Serial.println(missedDeadline?1:0);
  Serial.println(F("S records: phase,reason,route,confirmed,recycling-points,checked,raw-fresh."));
  Serial.println(F("Phase: 0 off,1 idle,2 read,3 aim,4 release,5 exit,6 close,7 home,8 done,9 fault."));
  Serial.println(F("Reason identifiers are listed in R82Control.h. Totals and calibration are RAM; boot resets them."));
}
void serialCommand(uint32_t now) {
  if(!Serial.available())return;
  const char command=char(Serial.read());
  if(command=='x'){pendingAction=Stop;operatorChecked=false;manualHoming=false;reportPending=true;return;}
  if(command=='c'){calibration=calibrationRest();reportPending=true;return;}
  if(command=='r'){pendingAction=Reset;manualHoming=false;reportPending=true;return;}
  if(command=='s'){pendingAction=Start;manualHoming=false;return;}
  // Verbose output and reference changes are only permitted while stopped.
  if(active(state.phase)||manualHoming)return;
  if(command=='?'){details();lastTick=millis();return;}
  if(command=='a'){operatorChecked=true;missedDeadline=false;reportPending=true;return;}
  if(command=='h' && operatorChecked){pendingAction=Stop;manualHoming=true;return;}
  Reference key;
  switch(command){case'b':key=BlackRef;break;case'w':key=WhiteRef;break;case'B':key=BlueRef;break;case'G':key=GreenRef;break;default:return;}
  const bool accepted=freshColour(now) && capture(calibration,key,raw);
  Serial.println(accepted?F("Reference accepted. Remove it before the next reference/sample."):F("Reference rejected: check light, fresh data, black/white order and distinct tags."));
  reportPending=true;
}
void statusRecord(uint32_t now) {
  if(state.phase!=reportedPhase || state.reason!=reportedReason)reportPending=true;
  // This bounded record fits the Uno TX buffer. Never block optical sampling
  // on verbose text while a sample is passing a beam.
  if(!reportPending || Serial.availableForWrite()<63)return;
  Serial.print(F("S,"));Serial.print(int(state.phase));Serial.print(',');Serial.print(int(state.reason));Serial.print(',');
  Serial.print(int(state.route));Serial.print(',');Serial.print(state.confirmed);Serial.print(',');Serial.print(state.rewards);Serial.print(',');
  Serial.print(operatorChecked?1:0);Serial.print(',');Serial.println(freshColour(now)?1:0);
  reportedPhase=state.phase;reportedReason=state.reason;reportPending=false;
}
void setup() {
  Serial.begin(115200);
  pinMode(INTAKE,INPUT_PULLUP);for(uint8_t n=0;n<3;n++)pinMode(EXITS[n],INPUT_PULLUP);
  Wire.begin();Wire.setWireTimeout(3000,true);
  sensorInitialized=apds.begin(10,APDS9960_AGAIN_4X);
  if(sensorInitialized)apds.enableColor(true);
  // This sketch targets current Arduino AVR Boards / Uno R3 Wire timeout API.
  Wire.setWireTimeout(3000,true);Wire.clearWireTimeoutFlag();
  uint8_t integration=0;
  if(sensorInitialized) sensorInitialized=readRegisters(0x81,&integration,1);
  if(sensorInitialized){
    // Datasheet CountMAX=min(65535,1025*CYCLES). Keep2% headroom rather
    // than assuming every integration time has a65535-count range.
    const uint32_t fullScale=1025UL*(256u-integration);
    rawCeiling=uint16_t((fullScale>65535UL?65535UL:fullScale)*98UL/100UL);
  }
  // First calibrate unloaded horns. Keep motor power OFF until the initial
  // neutral signals have been set and the physical rig is checked.
  holdServo.attach(HOLD_SERVO,PULSE_MIN,PULSE_MAX);swivelServo.attach(SWIVEL_SERVO,PULSE_MIN,PULSE_MAX);writeServos();
  help();
  if(!sensorInitialized)Serial.println(F("APDS9960 initialization failed. Check VIN,GND,SDA,SCL; reset after repair."));
  lastTick=millis();lastPoll=lastTick;
}
void loop() {
  uint32_t now=millis();serialCommand(now);now=millis();
  if(uint32_t(now-lastTick)<SAMPLE_MS)return;
  pollColour(now);now=millis();
  const uint32_t gap=uint32_t(now-lastTick);lastTick=now;
  if(gap>MAX_SAMPLE_GAP_MS){operatorChecked=false;manualHoming=false;missedDeadline=true;}
  Input input={};input.logicPowered=true;input.storedProgram=true;input.calibrated=calibrated(calibration);
  input.intake={operatorChecked,digitalRead(INTAKE)==LOW};
  for(uint8_t n=0;n<3;n++)input.exits[n]={operatorChecked,digitalRead(EXITS[n])==LOW};
  const Classification measured=freshColour(now)?classify(calibration,raw):Classification{Unavailable,0,{{0,0,0}},false};
  input.colour=measured.label;input.confidence=measured.confidence;
  input.hold={operatorChecked,holdEstimate};input.swivel={operatorChecked,swivelEstimate};
  input.action=pendingAction;pendingAction=None;
  // A gap is not replayed as invented optical samples. Stop, inspect and re-arm.
  const Real dt=gap>100?100:gap;
  step(state,input,dt);
  Position target={};bool move=position(state,target);
  if(manualHoming){
    if(input.intake.blocked||!exitsClear(input)||!operatorChecked){manualHoming=false;fail(state,InterruptedHome);}
    else{target={0,0};move=true;}
  }
  if(move){servoStep(holdEstimate,target.hold,operatorChecked,dt,holdEstimate);servoStep(swivelEstimate,target.swivel,operatorChecked,dt,swivelEstimate);writeServos();}
  if(manualHoming&&near(holdEstimate,0)&&near(swivelEstimate,0))manualHoming=false;
  statusRecord(now);
}
