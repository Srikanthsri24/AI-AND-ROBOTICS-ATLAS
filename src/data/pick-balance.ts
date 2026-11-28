import{balanceGuideName as balanceKit}from'./balance-guide-kits';
import{pickGuideName as kit}from'./pick-rover-guide-kits';
import type { Build } from './guided-projects';
export const balanceLimit=24;
export const pickStages=['Ready','Gripping','Lifting','Transporting','Lowering','Released'] as const;
export const pickBalance:Build={
 id:'directory-36',title:'Pick-and-place rover & Self-balancing robot',
 outcome:'Build two small robots around one Uno sketch. Move a foam block with a gripper rover, then use an IMU to test how a two-wheel balancing robot corrects a lean.',
 parts:[
 ['Arduino Uno R3','1','Runs one selected robot mode. USB supplies its logic; it never supplies wheel or servo motor current.'],
 ['TB6612FNG breakout','1','Uses separate logic VCC and wheel VM rails. Its two H-bridges command the left and right motor pairs.'],
 ['6 V geared DC motors and wheels','2','Use matched keyed shafts, wheel hubs and retaining hardware. The rover workshop shows two independent motor channels.'],
 [kit('chassis'),'1 set','Rover only: the 168 mm wide notched deck, four cable bores and retained caster match the 3D workshop. The balancing build needs a separate upright frame and no load-bearing caster.'],
 [kit('frame'),'1 set','Rover only: authored four-bar links, fixed towers, keyed axle with retaining rings, level palm, rack-and-pinion jaws and servo support frames. This is not a purchased six-axis arm kit.'],
 ['PCA9685 PWM servo driver','1','Rover only: channel 0 commands lift and channel 1 commands jaws. Logic VCC and actuator V+ use separate power paths.'],
 ['Adafruit MPU-6050 IMU','1','Balance only: supplies tilt and pitch-rate measurements. It is not installed on the pick rover. Use the matched Uno-compatible breakout.'],
 ['Switched 4×AA holder','1','Nominal 6 V wheel source. Its positive goes to driver VM and its return goes directly to driver GND1, not through the small logic tie.'],
 [kit('servo-supply'),'1','Rover only: separate regulated actuator source set to the matched servo voltage. The virtual enclosure represents 6 V; actual peak-current capability must suit both servos.'],
 [kit('mini'),'1 set','Use the two specified isolated five-contact groups for 5 V logic and ground reference, plus separate signal jumpers. There is no continuous power rail on this 170-point board.'],
 [kit('usb-bank'),'1 set','A matched 5 V USB logic source and USB-A-to-B cable power the Uno untethered. This source cannot upload a sketch and does not feed either actuator rail.'],
 [kit('servo'),'2','Rover only: one lift servo and one jaw servo. The model uses bare splined outputs and three-wire leads; actual pulse limits and lead reach must be checked on the real kit.'],
 [kit('mounting'),'1 matched pack','Includes ten M4 clamp stacks for four lift-base, two side-foot and four motor-support bores, plus the matched board spacers, servo-ear, carrier and caster fasteners. Fit the lengths shown in each step.'],
 [kit('couplers'),'1 pair of adapters','Rover only: the two-piece lift adapter closes around the spline and D axle, retained by two cross-bolts/nuts. The compact jaw hub has a spline socket, internal shoulder and separate axial screw.'],
 [kit('foam'),'1 light block + marks','Use a light foam payload, a marked pickup position and a nearby delivery footprint. The timed routine does not detect the block or navigate to the target.'],
 [kit('protectors'),'4','Rover only: two split rubber halves per motor-cable bore protect insulation from acrylic edges. They are edge protectors, not cable clamps or certified pull restraints.'],
 [kit('pads'),'6 source strips + logic-board pad','Rover only: bond the wheel holder and servo source above the deck and the USB source underneath, clear of the caster and PCB nuts. Clean/dry the surfaces and check adhesion.'],
 ['Computer with USB and Arduino IDE','1','Upload and inspect serial commands through a computer. Disconnect the USB-A end from the portable source before connecting it to the computer.'],
 [kit('power-lead'),'8 prepared leads','Rover only: four solder-ended motor leads, two wheel-supply leads and two servo-supply leads have separate routes and matched terminations. These carry actuator current; do not replace them with the logic tie path.'],
 [balanceKit('frame'),'1 complete frame','Balance only: three bored shelves, four tie studs, eight hollow spacers and the separate upper/lower washer and nut stacks. No caster is fitted.'],
 [balanceKit('motor-mounts'),'4 collar/foot + M4 anchor sets','Balance only: two hollow collars slide over each loose motor before the motors enter the base pockets. Four washer/bolt/nut stacks retain the feet.'],
 [balanceKit('board-mounts'),'10 insulated M2 mounting sets','Balance only: four Uno, two driver and four IMU stacks. Each has a hollow nylon spacer, separate washer, bolt and underside nut.'],
 [balanceKit('signals'),'16 separate jumpers','Balance only: seven logic/reference leads including the boot-time A2 ground selector, two I²C leads and seven motor-control leads. The image shows two representative connector types, not the whole quantity.'],
 [balanceKit('power-leads'),'6 prepared leads','Balance only: four motor-terminal leads and two AA-source VM/return leads. Their joints, driver ends and separate routes match the workshop. The image shows one example of each type.'],
 [balanceKit('pads'),'4 source strips + 1 logic-board pad','Balance only: two strips retain the upper wheel holder, two retain the middle-shelf USB source and a separate pad holds the small distribution board.'],
 [balanceKit('support'),'1 complete calibration jig','Balance only: padded support posts carry the lower plate with both tyres raised. Two rail-mounted carriers clamp the plate for boot calibration and individual wheel checks.'],
 ],
 assembly:[
 ['Build the rolling rover base','Use the matching notched deck, motor cradles and bored caster hardware. Align each wheel’s D bore with its gearbox shaft and retain it with its washer and screw. Support the chassis with the wheels clear before making powered checks.','Both wheels turn freely, the caster axle is retained and the motor cases clear the deck pockets.',[2,3,12]],
 ['Install the unloaded lift and jaws','Clamp the supplied four-bar module to the central bores and fit the level palm and rack gripper. Mount the two servo bodies in their separate support frames. Leave both output adapters and the jaw axial screw removed until unloaded calibration.','The fixed frames are retained, the linkage and racks stay still, and both servo splines remain mechanically unloaded.',[4,11,12,13]],
 ['Mount boards and the three sources','Fit the actual insulated Uno, motor-driver and PWM-board supports. Mount the logic tie board and the three switched-off sources, including the USB bank underneath. Keep connector grips, output switches, caster travel and board nuts accessible.','No board underside contacts the deck; the sources cannot slide and all outputs remain OFF.',[0,1,5,7,8,9,10,12,16]],
 ['Connect the wheel-current paths','Feed each prepared motor lead through its own deck bore and seat it on A01/A02 or B01/B02. Connect the AA holder positive to VM and its separate return directly to GND1. Do not send motor current through the breadboard tie.','Each motor has its own paired outputs, both source leads reach their intended contacts and wheel power remains OFF.',[1,2,7,18]],
 ['Wire logic, I²C and both servos','Use the connection map below for all seven motor-control signals and the two logic reference ties. Connect A4/SDA and A5/SCL to the PWM board. Its separate V+ terminal receives the servo source; brown/red/orange servo leads seat on channel 0 for lift and channel 1 for jaws.','No positive supply rails are joined together; 5 V logic, wheel VM and servo V+ remain distinct, with the specified common references.',[0,1,5,8,9,11,18]],
 ['Check the two bare outputs','Keep the wheel source OFF and both adapters removed. Use the unloaded workshop lesson to inspect, command and record both references for each channel. Return both to A, wait for settling, then switch servo power and USB logic OFF. A real kit needs its own unloaded endpoint checks before using the example sketch constants.','Four virtual pulse references are recorded, both bare outputs are at A and all source outputs are OFF. Being at A alone is not a completed calibration.',[0,5,8,10,11,13,17]],
 ['Fit the two compact adapters','Support and temporarily raise the gripper servo frame after releasing its clamps. Seat the shoulder-bored hub on the pinion, lower the spline into it, restore the clamps and fit the axial screw. Close the split lift-adapter halves radially around the aligned shafts, then fit both cross-bolts and nuts. Do not withdraw the keyed axle or force either shaft to turn.','The two output stacks are retained, the axle rings stay in their grooves and power remains OFF throughout fitting.',[4,11,12,13]],
 ['Protect the cable bores and inspect slack','Close each split rubber protector above its connected motor lead. Compress the lower lip while seating through the bore, then release it beneath the plate. Check left and right motor routing and the moving jaw-servo service bow. Keep that bow free rather than tying it to a fixed bundle.','All four protectors are seated without pinching insulation; the verified routes are preserved and all three routing inspections are complete.',[3,9,11,15,18]],
 ['Run a short foam transfer','Remove the assembly supports and place the rover on a clear level course with a light foam block at the pickup mark. Retain the checked pulse profile. Start with every source OFF, deliberately enable the required rails and run one transfer. Check wheel direction with the wheels raised before a physical floor test.','The jaws contact the foam, the level lift raises it, both wheels transport it and the released footprint lands inside the target. A physical timed path must be adjusted for its real speed and load.',[2,7,8,10,14]],
 ['Build the separate balancing frame','Set the powered-off rover aside. Assemble the three bored shelves on the four tie studs with the hollow spacers and retaining stacks. Slide two collars over each loose motor, raise the motors into the base pockets and retain their four feet. Seat the keyed wheels and their separate retainers.','All shelf stacks are retained, wheels turn freely and there is no load-bearing caster.',[2,19,20]],
 ['Mount the balance electronics and sources','Use the ten insulated M2 stacks to mount the driver on the lower shelf, Uno on the middle shelf and IMU on the upper shelf. Keep the IMU printed X arrow toward the sensor side (+Z), Y along the axle and Z upward. Bond the two source pairs of strips and the separate small-board pad; keep both outputs OFF.','No underside solder touches a shelf. USB outlets, source switches and board retainers stay accessible.',[0,1,6,7,9,10,21,24]],
 ['Connect the balance motor-current paths','Route four prepared leads from the motor terminals through the separate base bores to A01/A02 and B01/B02. Connect wheel-source positive to VM and its separate return directly to GND1. Keep these current paths away from the small logic tie.','Each motor has its own output pair; all six prepared leads terminate correctly and both sources remain OFF.',[1,2,7,23]],
 ['Connect the balance logic and feedback','Use seven separate logic/reference jumpers to join Uno 5 V and GND to the isolated five-contact groups, driver VCC/GND, IMU VIN/GND and A2. Then seat A4/SDA and A5/SCL and the seven D2/D4/D5/D6/D7/D8/D12 control leads. Ground A2 before boot; leave the rover PWM board disconnected.','Sixteen individual jumpers are seated. Wheel VM is separate from 5 V, and A2 is physically grounded before the startup sample.',[0,1,6,9,22]],
 ['Seat and clamp the calibration jig','Keep both sources OFF. Lower the chassis onto all four padded posts. Slide each open carrier inward, lock both foot anchors, then advance its pressure pad gently onto the plate. The wheels remain clear; the clamped chassis cannot lean.','All four pads support the frame and both carriers are retained without bowing the plate.',[19,25]],
 ['Boot and check each raised wheel','Enable USB logic and let the IMU initialize. Send x before enabling wheel VM. Send l, observe the 200 ms left-channel pulse, then r for the separate right-channel pulse; x interrupts either. Do not use a lean test while the chassis is clamped. Switch wheel VM OFF, then USB OFF and wait until both wheels settle.','Both powered pulse checks are observed and both outputs are OFF before unclamping.',[0,1,2,6,7,10,17,25]],
 ['Move from jig to a held floor trial','Reverse the clamp sequence: retract pressure pads, release anchors and slide both carriers out. Hold the chassis, lift it clear of every post, move the empty jig aside and lower both tyres to the floor while continuing to hold the body. Keep both outputs OFF throughout the move.','No support post or carrier touches the robot. The body is still held upright; it is not balancing yet.',[2,19,25]],
 ['Acquire a fresh reference and test feedback','With VM OFF, gently lean the manually held floor body and confirm pitch polarity; return it upright. Enable USB, let it boot, send b and hold still through calibration. Only after a fresh reference is accepted, enable VM and release the body on a clear level surface. Observe corrective wheel movement. x stops and disarms; catch the body before impact.','The floor trial uses a new reference rather than its jig calibration. A delayed loop or excessive tilt disarms; physical gains must suit the real frame and motors.',[0,1,2,6,7,10,17]],
 ],
 wiring:[
 ['A2','Open for rover; GND for balance before reboot','Startup mode selection; choose the correct physical build'],
 ['Uno D5 / D6','TB6612 PWMA / PWMB','Separate left/right PWM requests'],
 ['Uno D4, D7 / D8, D12','TB6612 AIN1, AIN2 / BIN1, BIN2','Paired direction signals'],
 ['Uno D2','TB6612 STBY','Bridge enable; the carrier also has a pull-up'],
 ['Uno 5 V','Logic board column 1 · bank A · contact 1','5 V reference tie only'],
 ['Column 1 · bank A · contacts 2 and 3','TB6612 VCC and PCA9685 VCC','Logic supply; never wheel VM or servo V+'],
 ['Uno GND-P1','Logic board column 17 · bank B · contact 1','Common signal reference'],
 ['Column 17 · bank B · contacts 2 and 3','TB6612 logic GND and PCA9685 GND','Board logic references; not the high-current return paths'],
 ['AA holder positive / negative','TB6612 VM / driver GND1','Direct wheel power and return'],
 ['TB6612 A01/A02 / B01/B02','Left motor pair / right motor pair','Prepared motor-output leads through four separate deck bores'],
 ['Uno A4 / A5','PCA9685 SDA / SCL in rover mode','I²C data and clock'],
 ['PCA9685 channel 0 / channel 1','Lift servo / jaw servo','Orange signal, red V+ and brown GND in the actual connector order'],
 ['Separate servo source positive / return','PCA9685 V+ / terminal GND','Actuator power through the dedicated terminal; separate from logic VCC'],
 ['Switched-off 5 V USB source, USB-A → USB-B','Uno USB receptacle','Portable logic power only; substitute a computer for sketch upload'],
 ['Balance: Uno A4 / A5','IMU primary header SDA / SCL','Two separate I²C jumpers; leave the rover PCA9685 disconnected'],
 ['Balance: column 1 · bank A · contacts 2 and 3','TB6612 VCC / IMU VIN','Uno 5 V reaches only the logic supplies; do not use IMU 3Vo as an input'],
 ['Balance: column 17 · bank B · contacts 2, 3 and 4','TB6612 logic GND / IMU GND / Uno A2','Common reference plus a physical balance-mode selector, grounded before reboot'],

 ],
 test:'At 115200 baud, test p with the rover wheels raised and an empty gripper before moving foam. Send x to stop wheel motion or interrupt either routine. On the supported balance build, send x, enable VM and use l/r for separate 200 ms wheel checks; switch VM off afterwards. Confirm tilt polarity with motor power off, arm with b near upright, and check the wheels move under the lean. The filtered tilt limit is 24°; a stationary, reliable tilt reading beyond 24° must also stop the wheel request. Free-standing balance depends on hardware tuning.',
 demo:['Test mode','Open loop','Balance feedback','Timed transfer','Corrects a small lean'],
};
export const pickBalanceProgram={
 filename:'pickup_and_balance.ino',
 setup:'Install Adafruit PWM Servo Driver Library and Adafruit MPU6050 with dependencies in Arduino IDE. Switch motor and servo outputs OFF, disconnect USB-A from the portable source and connect it to the computer for upload. Select the mode before reboot and use 115200 baud Serial Monitor. Check real servo pulse limits with both adapters removed before fitting; the supplied constants describe the virtual teaching example. Return the USB-A plug to the switched-off portable source for untethered trials. The example PID gains belong to the virtual frame; tune a real kit separately while supported. On the supported balancing build, send l or r for a 200 ms, PWM-60 individual wheel check; x cancels it. Keep the source switches accessible.',
 source:`#include <Wire.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_PWMServoDriver.h>
Adafruit_MPU6050 imu;
Adafruit_PWMServoDriver servo;
const byte PWM[]={5,6}, FIRST[]={4,8}, SECOND[]={7,12}, ENABLE=2;
const int LIFT_LOW=1440,LIFT_UP=1560,JAW_OPEN=1450,JAW_CLOSED=1550;
// Example virtual-kit gains: pitch deg, integral deg*s, rate deg/s.
const float KP=40.0, KI=300.0, KD=0.9, LIMIT=${balanceLimit};
const unsigned int waitMs[]={350,450,850,450,300};
bool balance, armed=false, initialized=false, armRequested=false;
int pick=-1, testMotor=-1;
unsigned long testAt=0;
float pitch=0, gyroBias=0, level=0, integral=0;
unsigned long stepAt=0,lastSample=0,reportAt=0;

void motor(byte i,int speed){
  digitalWrite(FIRST[i],speed>0); digitalWrite(SECOND[i],speed<0);
  // IN1=IN2=LOW, PWM=HIGH selects the documented high-impedance stop.
  analogWrite(PWM[i],speed==0?255:abs(speed));
}
void drive(int speed){ motor(0,speed); motor(1,speed); }
void motion(){
  if(pick==0){ servo.writeMicroseconds(0,LIFT_LOW); servo.writeMicroseconds(1,JAW_CLOSED); }
  if(pick==1) servo.writeMicroseconds(0,LIFT_UP);
  if(pick==2) drive(100);
  if(pick==3){ drive(0); servo.writeMicroseconds(0,LIFT_LOW); }
  if(pick==4) servo.writeMicroseconds(1,JAW_OPEN);
}
void setup(){
  Serial.begin(115200); pinMode(A2,INPUT_PULLUP);
  balance=digitalRead(A2)==LOW;
  pinMode(ENABLE,OUTPUT);
  for(byte i=0;i<2;++i){ pinMode(PWM[i],OUTPUT); pinMode(FIRST[i],OUTPUT); pinMode(SECOND[i],OUTPUT); }
  drive(0);
  if(balance) initialized=imu.begin();
  else {
    initialized=servo.begin();
    if(initialized){ servo.setPWMFreq(50); servo.writeMicroseconds(0,LIFT_LOW); servo.writeMicroseconds(1,JAW_OPEN); }
  }
  if(!initialized){ Serial.println("I2C device unavailable"); return; }
  digitalWrite(ENABLE,HIGH);
  Serial.println(balance?"b = arm upright, l/r = raised-wheel check, x = stop":"p = transfer, x = stop");
}
void loop(){
  if(!initialized) return;
  const unsigned long now=millis();
  const char key=Serial.available()?Serial.read():0;
  if(key=='x'){ integral=0; armed=false; armRequested=false; pick=-1; testMotor=-1; drive(0); }
  if(key=='b'&&balance&&!armed&&testMotor<0) armRequested=true;
  if(balance&&(key=='l'||key=='r')){
    integral=0; armed=false; armRequested=false; testMotor=key=='l'?0:1; testAt=now;
    motor(0,testMotor==0?60:0); motor(1,testMotor==1?60:0);
    Serial.println(testMotor==0?"left wheel check: 200 ms":"right wheel check: 200 ms");
  }
  if(testMotor>=0){
    if(now-testAt>=200){ testMotor=-1; drive(0); }
    return;
  }
  if(!balance){
    if(key=='p'&&pick<0){ pick=0; stepAt=now; motion(); }
    if(pick>=0&&now-stepAt>=waitMs[pick]){
      if(++pick>=5){ pick=-1; drive(0); }
      else { stepAt=now; motion(); }
    }
    return;
  }
  unsigned long stamp=micros();
  unsigned long elapsed=stamp-lastSample;
  if(elapsed<10000) return;
  lastSample=stamp;
  sensors_event_t a,g,t; imu.getEvent(&a,&g,&t);
  const float tilt=atan2(-a.acceleration.x,a.acceleration.z)*RAD_TO_DEG;
  const float gyro=g.gyro.y*RAD_TO_DEG;
  const float norm=sqrt(a.acceleration.x*a.acceleration.x+a.acceleration.y*a.acceleration.y+a.acceleration.z*a.acceleration.z);
  const bool gravityReliable=abs(norm-9.80665f)<1.0f;
  if(armRequested){
    armRequested=false;
    if(abs(tilt)>=6||!gravityReliable) return;
    float total=0;
    for(byte i=0;i<30;++i){ imu.getEvent(&a,&g,&t); total+=g.gyro.y*RAD_TO_DEG; delay(10); }
    imu.getEvent(&a,&g,&t); // Fresh level check after the final 10 ms wait.
    level=atan2(-a.acceleration.x,a.acceleration.z)*RAD_TO_DEG;
    gyroBias=total/30;
    const float finalNorm=sqrt(a.acceleration.x*a.acceleration.x+a.acceleration.y*a.acceleration.y+a.acceleration.z*a.acceleration.z);
    pitch=0; integral=0; lastSample=micros(); armed=abs(level)<6&&abs(finalNorm-9.80665f)<1.0f; return;
  }
  const float rate=gyro-gyroBias;
  if(elapsed>40000){ armed=false; pitch=tilt-level; }
  else {
    const float predicted=pitch+rate*elapsed*.000001f;
    pitch=gravityReliable?.98f*predicted+.02f*(tilt-level):predicted;
  }
  if(abs(pitch)>LIMIT||(gravityReliable&&abs(rate)<5&&abs(tilt-level)>LIMIT)) armed=false;
  // Virtual kit tuning; real motors/frame need their own supported tuning.
  const float candidate=constrain(integral+pitch*elapsed*.000001f,-.4f,.4f);
  const float requested=KP*pitch+KI*candidate+KD*rate;
  if(armed&&(abs(requested)<=155||requested*pitch<0)) integral=candidate;
  if(!armed) integral=0;
  drive(armed?constrain(int(KP*pitch+KI*integral+KD*rate),-155,155):0);
  if(now-reportAt>=100){ reportAt=now; Serial.print(pitch,1); Serial.println(armed?" active":" stopped"); }
}
`,
};
