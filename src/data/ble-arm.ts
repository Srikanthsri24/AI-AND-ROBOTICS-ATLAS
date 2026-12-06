import type { Build } from './guided-projects';

export const armNames=['Base yaw','Shoulder','Elbow','Wrist pitch','Wrist roll','Gripper'] as const;
export const armKeys=['a','b','c','d','e','f'] as const;
export const armLimits=[[-42,42],[-25,25],[-25,25],[-30,30],[-30,30],[0,24]] as const;
export const armHome=[0,0,0,0,0,0];
export const armPickup=[-27,16,21,17,0,0];
export const armPlace=[27,16,21,17,0,0];
export const armLift=[0,-10,10,15,0,24];

export const bleArm:Build={
  id:'directory-64',title:'Bluetooth-Controlled Robotic Arm',
  outcome:'Build a stationary six-servo arm and use a phone to jog individual joints. After checking each channel, transfer a lightweight foam block between two stations.',
  parts:[
    ['Arduino Uno R3','1','Receives Bluefruit UART bytes at D2 and sends six position requests over the A4/A5 I²C bus. USB supplies logic, not the six servo motors.'],
    ['Bluefruit LE UART Friend','1','Connect VIN, GND, CTS and TXO as labelled. UART/Data mode passes phone command bytes to the Uno; RXI and Uno D3 are unused in this sketch.'],
    ['Six-servo teaching arm kit','1','The workshop kit has base yaw, shoulder, elbow, wrist pitch, wrist roll and a rack-and-pinion gripper. Six PWM servos, indexed horns, links and case fasteners form the complete mechanism.'],
    ['PCA9685 PWM servo driver','1','Channels 0–5 supply the six separate signal pulses. VCC is logic power. The demonstrated motor supply bypasses the board V+ row through a separate distribution.'],
    ['Matched regulated 6 V servo source','1 set','The virtual teaching kit uses a separate regulated source set to 6.00 V. Match the actual servo kit voltage, combined peak current, protection and wiring when preparing physical hardware.'],
    ['170-point logic board and identified jumpers','1 board + 10 leads','Two isolated five-hole ties distribute Uno 5 V and logic ground. Ten named leads carry logic supply, reference, CTS, UART TXO, SDA and SCL. They do not carry motor current.'],
    ['USB-A to USB-B data cable','1','The Type-A plug fits the computer and Type-B fits the Uno. It carries upload, diagnostic data and controller logic power.'],
    ['Servo distribution and extension harnesses','1 prepared set','Prepare four five-way splices, two source feeders, two bridges, a separate Uno ground reference and six three-way extensions. Each servo has separate red power, brown return and orange signal far ends.'],
    ['Insulating fixture and retained mounting kit','1 prepared set','The drilled plate has four base anchors and ten board-mount stacks: four Uno, four driver and two radio positions. Prepare the cable guides and retained service loops before class.'],
    ['Foam block and forked transfer cradles','1 block + 2 cradles','The example block is 33 × 12 × 18 mm. Cyan/purple fork fixtures support its edges outside the pads. Put physical targets inside the reach verified for the actual kit.'],
    ['Computer with Arduino IDE','1','Edit and upload bluetooth_robotic_arm.ino. Select Uno and the board USB port. Use Serial Monitor at 115200 baud; the separate radio UART runs at 9600 baud.'],
  ],
  assembly:[
    ['Check the six unloaded outputs','Upload the sketch before attaching horns. On the temporary service jig, connect only the selected unloaded servo, start USB logic then the servo source, connect UART and send H. Jog and return that channel, then switch both sources off before recording its neutral indexing. Repeat for all six.','All six unloaded results are recorded with both sources disconnected before fitting horns.',[0,1,2,3,4,5,6,10]],
    ['Fit the base, joints and gripper','Align the base with its four fixture anchors. Fit each cradle, servo case, retained hardware, checked horn and moving link in order. Add the wrist adapter, palm, pinion and opposed racks. Keep every cable exit and moving path clear.','The base is stable; horns use the checked indexing; both fingers share the same grasping plane.',[2,8]],
    ['Mount the three controllers','Fit insulating spacers, lower the boards over their actual bores, add upper washers/screws and retain the nuts underneath. Uno and PCA9685 each use four positions; Bluefruit uses two. Leave USB, UART and I²C contacts accessible.','All three boards sit flat on their spacers and their connectors remain accessible.',[0,1,3,8]],
    ['Connect logic and separate servo distribution','Keep both sources off. Fit the ten labelled logic leads, separate source feeders, bridges and ground reference. Join each three-way coupler, fit red/brown ends to the assigned splices and orange ends to the named PCA signal pins, then close each lever. Seat both USB plugs last.','Every named end is seated and each used lever is closed. Servo positive power never enters Uno 5 V or PCA logic VCC.',[0,1,3,4,5,6,7,8,10]],
    ['Check the assembled movements','Start USB logic, then the independent servo source, and connect the phone in UART mode. Send H. Use a/A through f/F in pairs and wait for each output and mechanism to settle before confirming it. S holds current command values while servo power remains separate.','Only the selected joint changes its command; each return brings all six source values back to zero.',[0,1,2,3,4,5,6,7,10]],
    ['Grip, lift, carry and release','Place the light block in the reachable pickup cradle. Approach with open fingers, close onto its two faces, lift clear, turn across the workspace, lower onto the receiving forks and open. Return the empty arm home.','The block follows actual pad contact during carry and remains on the receiving supports after release.',[2,9]],
  ],
  wiring:[
    ['Uno 5 V / GND-P1','Isolated logic ties → Bluefruit VIN/GND and PCA VCC/GND','Radio and controller logic supply only'],
    ['Bluefruit TXO / CTS','Uno D2 / logic ground tie','9600-baud input; CTS low permits transmission; RXI and D3 unused'],
    ['Uno A4 / A5','PCA9685 SDA / SCL','I²C address 0x40; boot needs both bus leads'],
    ['PCA9685 signal pins 0–5','Base, shoulder, elbow, wrist pitch, wrist roll, gripper orange leads','One independent pulse channel per servo; V+ row unused here'],
    ['Independent 6 V source positive / return','Four prepared five-way splices → six red/brown servo leads','Feeders and bridges carry motor current outside the breadboard and Uno'],
    ['Return splice B','Uno GND-P2','Separate shared pulse reference, not the main motor-current return'],
    ['Computer USB-A','Uno USB-B','Upload, diagnostics and controller logic power'],
  ],
  test:'Connect the phone in UART mode. Send H and verify the unloaded neutral positions. Send a/A through f/F in pairs to jog and return each joint. Push one joint toward its limit with repeated taps, then send S during a move and confirm the target stops advancing. Fit the links and transfer a foam block after tuning travel.',
  demo:['Bluetooth jog command','Holding','Jogging','The current joint positions stay fixed','A selected joint moves by one small step'],
};
