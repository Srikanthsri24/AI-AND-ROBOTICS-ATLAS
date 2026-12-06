import type { Build } from './guided-projects';

export const parkingPhases=[
  {name:'Scan the curb',ms:4700,x:2.37,z:-.51,heading:0},
  {name:'Reverse toward the bay',ms:1150,x:1.36,z:-.19,heading:38},
  {name:'Countersteer',ms:1150,x:.36,z:.63,heading:0},
  {name:'Center in the bay',ms:600,x:-.08,z:.64,heading:0},
] as const;
export const parkingOrigin={x:-3.05,z:-.51,heading:0};

export const selfParking:Build={
  id:'directory-61',title:'Advanced Automatic Self-Car Parking',
  outcome:'Build a three-sonar, two-wheel parking car. See how the right sensor times a curb opening, the two driven wheels create reverse arcs, and the front and rear sensors check travel clearance. Assemble the prepared classroom kit, calibrate each sensor and compare a wide bay, a short bay and an obstructed bay.',
  parts:[
    ['Arduino Uno R3','1','Runs the Arduino C++ sketch and reads three separate TRIG/ECHO pairs. Fit the populated board on four insulating spacers; corner 3 uses the reduced 3.9 mm washer. Its USB-B socket receives either bank power or the programming cable.'],
    ['HC-SR04 ultrasonic module','3','One right-facing curb sensor, one front sensor and one rear sensor. Each populated module uses four spacers, four PCB screws and a raised insulating fixture. Mount acoustic centres 84 mm above the bench, clear of the tyres.'],
    ['TB6612FNG breakout','1','A two-channel H-bridge controls left and right motor direction and PWM. VCC receives Uno-derived 5 V; VM receives switched AA power. Fit the populated board on its two insulating mounts before the motors obstruct access below.'],
    ['6 V geared DC motors and wheels','2 matched sets','Each motor has a prepared pigtail, insulating pads and a retaining cradle. Fit the treaded wheels to their own axles. Select physical motors whose stall current is within the driver rating; the visual model does not calculate motor current.'],
    ['Chassis and caster','1 prepared kit','160 × 240 mm drilled acrylic plate, bored caster, motor cradles, three sonar fixtures, board mounts, fasteners and straps. Three prepared counterbores take the shorter M2 × 6 mm teaching screws. A raised assembly jig leaves underside nuts accessible.'],
    ['Switched 4×AA holder','1 with 4 cells','The exposed cutoff switch disconnects motor positive. Its prepared switch and return pigtails feed VM and GND2 directly; they never feed the 5 V distribution. Secure the holder with a strap clear of the tyres.'],
    ['Momentary tactile start button','1 prepared carrier','A populated switch carrier with four spacers and through-fixings. Its teacher-prepared pigtails connect D2 to Uno GND when pressed. INPUT_PULLUP holds D2 high when released; a new press starts or stops a run.'],
    ['Breadboard and jumper wires','1 prepared distribution kit','A small solderless carrier provides two separate five-contact tie strips, one for 5 V and one for logic ground. Fit the 32 prepared leads in order. The motor return bypasses these strips, and the Start return uses the second Uno ground socket.'],
    ['5 V USB power bank','1 with USB-A to USB-B data cable','Feeds Uno logic during driving. The same cable moves from bank to computer for programming, then returns to the bank. Remove motor power during this handoff; never join bank and computer supplies together.'],
    ['Corrugated curb and parking blocks','1 course plus ruler','Broad targets must reach the 84 mm sonar height. The workshop compares a 130 cm bay with a 45 cm short bay and a removable obstruction. A ruler supplies 20 cm and 40 cm calibration distances for each sensor.'],
  ],
  assembly:[
    ['Prepare the plate on the raised jig','Disconnect bank USB and switch the AA holder off. Place the drilled plate on the four jig pads with FRONT correctly oriented. Insert the four motor anchor screws from above, including the short screw in counterbore 2, then offer the insulating motor pads underneath.','The plate rests on all four jig pads; every screw is centred in its real bore and no cable or motor is fitted yet.',[3,4]],
    ['Fit boards and fixture feet before the motors','Place the Uno and driver insulating spacers, lower each populated board, insert its top bolts and fit the lower nuts. Use the reduced washer at Uno corner 3. Bolt the three insulating sonar fixture feet to the plate now, while the underside remains accessible. The right fixture has an extended mounting ear.','Board solder joints clear the acrylic; lower nuts are fitted before motor cases block access. Fixtures face right, front and rear.',[0,1,2,4]],
    ['Complete the rolling chassis','Offer each motor and cradle to its captive screws and fit the lower nuts. Seat the two treaded wheels. Fit the caster plate and its screws: two short screws sit in the prepared recesses. Approach the caster nuts laterally above the fork before threading them upwards.','Each wheel spins freely on its own axle. The caster fork clears the nuts, and the recessed heads finish below the plate top.',[3,4]],
    ['Fit distribution, Start and power holders','Place the small distribution carrier on its flat mounting area. Fit the populated Start carrier with its spacers, bolts and lower nuts. Strap down the switched AA holder and the USB bank without covering the cutoff switch or trapping pigtails. Leave both sources off.','The distribution carrier clears the recessed screw head. Both supplies are secure, the cutoff is reachable and all leads stay away from tyres.',[4,5,6,7,8]],
    ['Offer the three prepared sonar subassemblies','For each sensor, prepare the populated PCB with its corner screws and bored spacers. Offer that unit to its fixed fixture and retain it with the separate rear nuts. Keep both acoustic cans unobstructed. Lift the complete car above the jig, slide the jig aside, then lower all wheels to the bench.','All three acoustic centres are at 84 mm. PCB screws pass through mounting holes, not the cans; no fastener or wire rubs a moving wheel.',[1,3,4,9]],
    ['Install the ordered harness with sources disconnected','Follow the connection map and each prepared lead label. Wire the two five-contact logic strips, separate sonar pairs, driver control pins, motor pigtails, direct AA return and Start switch. Seat both ends of each removable lead. Check the complete map before fitting the bank USB.','The 5 V strip has exactly five occupied contacts. AA positive goes only through the cutoff to VM; motor return goes directly to GND2. No loose jacket reaches a tyre.',[0,1,2,3,5,6,7,8]],
    ['Prepare the calibration targets and course','Keep motor power off. Mark 20 cm and 40 cm target positions measured from each sensor’s acoustic faces; actual readings will be recorded after uploading the diagnostic in Program & test. Lay out the tall curb blocks and mark the start beside the first block. Prepare the wide bay, short bay and removable obstruction before enabling a driving trial.','All six measurement positions are marked, each module faces its intended target and the lane is clear. Continue to Program & test to upload the diagnostic and record readings before driving.',[0,1,3,4,8,9]],
  ],
  wiring:[
    ['Uno 5 V / GND-P1','Separate five-contact strips → three sonar supplies and driver VCC / GND','Each strip uses one feed and four destinations; motor current bypasses both'],
    ['Uno A0 / A1','Right sonar TRIG / ECHO','Measures the curb gap'],
    ['Uno A2 / A3','Front sonar TRIG / ECHO','Checks clearance when driving forward'],
    ['Uno A4 / A5','Rear sonar TRIG / ECHO','Checks clearance when reversing'],
    ['Uno D2 / GND-P2','Opposite contacts of the prepared Start switch','Active low with INPUT_PULLUP; a fresh press starts or stops'],
    ['Uno D3 / D5','Driver PWMA / PWMB','Left and right motor speed'],
    ['Uno D4 / D7','Driver AIN1 / AIN2','Left motor direction'],
    ['Uno D8 / D11','Driver BIN1 / BIN2','Right motor direction'],
    ['Uno D12','Driver STBY','Disables motion at idle and after a stop'],
    ['Driver outputs A / B','Left / right motor leads','Reverse a lead pair if forward runs that wheel backward'],
    ['AA pack + / −','Cutoff switch → driver VM / direct driver GND2','Independent switched motor supply; no motor-current return through the logic strip'],
    ['Bank OR computer USB-A','Same data cable → Uno USB-B','One USB source at a time; motor power off for programming'],
  ],
  test:'Record 20 cm and 40 cm checks for all three sensors with motor power off. Raise the wheels to verify polarity, then try the wide bay on a clear course. Success requires the whole car inside the bay without target contact, not only a Parked message. Compare the short bay, a target in the travel path, a fresh Stop press and a missing front/rear echo. A missing right echo after the first curb is treated as open space by this sketch; it is not a reliable curb measurement.',
  demo:['Curb gap and rear clearance','Stopped','Backing into the bay','Driver standby disables both channels','The rover reverses in two arcs'],
};
