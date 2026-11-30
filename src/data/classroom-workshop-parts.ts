import{classroomUsbContactParts}from'./classroom-workshop-usb';
import{classroomSonarFixingParts}from'./classroom-sonar-mount';
import{classBoardParts}from'./classroom-circuit';
const uno=[['uno-pcb','Uno R3 circuit board'],['uno-mcu','ATmega328P controller'],['uno-headers','Labelled Uno sockets'],['uno-usb','USB-B supply and upload port'],['uno-bridge','USB serial interface'],['uno-power','Power-conditioning components'],['uno-reset','Reset pushbutton'],['uno-tracks','Board copper routes'],['uno-programming','ICSP programming headers'],['uno-leds','Board indicators']];
export const classroomParts=[
 ...classBoardParts,
 ...classroomUsbContactParts,
 ...classroomSonarFixingParts,
 ...(['switch','range']as const).flatMap(station=>[
 {id:'class-'+station+'-computer',label:(station==='switch'?'Switch':'Range')+' station computer',description:'An authored prepared computer supplies one Uno and displays its reference sketch result.',connection:'The USB-A end is prepared at the computer. Seat the USB-B end at the matching Uno before its experiment runs. This is a local teaching model, not a connection to your computer’s USB hardware.'},
 {id:'class-'+station+'-usb',label:(station==='switch'?'Switch':'Range')+' USB supply and hollow USB-B plug',description:'The plug lifts from the table, aligns with the existing Uno socket and slides along its insertion axis.',connection:'Completing the motion enables that station’s reference sketch. Stopping or leaving before it finishes does not connect the supply. The route marker has no USB supply.'}
 ]),

 ...(['cs-','cr-']as const).flatMap(prefix=>uno.map(([id,label])=>({id:prefix+id,label:(prefix==='cs-'?'Switch station · ':'Range station · ')+label,description:prefix==='cs-'?'This independent Uno runs classroom_switch.ino: D2 uses INPUT_PULLUP and D9 follows the active-low contact.':'This independent Uno runs classroom_range.ino: D5 sends a 10 µs trigger and D6 measures ECHO with a 12 ms timeout.',connection:prefix==='cs-'?'USB supplies logic power. D2 connects through the switch to GND; D9 goes through 220 Ω to the LED anode. ICSP and the barrel socket are not used.':'USB supplies logic power and serial at 115200. The HC-SR04 uses 5 V, GND, D5 TRIG and D6 ECHO. This is separate from the switch station.'}))),
 ...(['cs-','cr-']as const).map(prefix=>({id:prefix+'supports',label:(prefix==='cs-'?'Switch':'Range')+' Uno supports and fixings',description:'Four insulating bored supports use the existing Uno mounting-hole positions.',connection:'The supports keep the PCB underside above the table. Prepared screws pass through the board and supports.'})),
 ...[['class-switch-table','Switch station table','A prepared low-voltage circuit station.','Its labelled Uno and breadboard form one independent activity.'],
 ['class-range-table','Range station table','The long lane leaves room for the 25 and 60 cm target positions.','Measure from the transducer face, not the table edge.'],
 ['class-route-table','Route station table','The passive route activity uses a 4-column, 3-row grid.','One command rotates the chassis or moves it exactly one square.'],
 ['class-button','Tactile switch and moving cap','Pressing closes the input contact. There is no debounce logic in the supplied sketch.','LOW on D2 makes D9 HIGH; releasing lets the internal pull-up return D2 HIGH.'],
 ['class-led','Red LED and two leads','The red indicator follows the active-low switch input.','The anode receives D9 through the 220 Ω resistor; the cathode returns to GND.'],
 ['class-resistor','220 Ω series resistor','Red, red, brown, gold bands identify the teaching resistor.','The resistor is in series with the LED, not across the supply.'],
 ['class-switch-d2','D2 input jumper','Connects the first Uno D2 socket to B24 and the switch leg at E24.','The opposite switch pair at F24/F26 returns through J24 to the front GND bus.'],
 ['class-switch-d9','D9 output jumper','D9 enters B11. The resistor leads enter A11 and A15; the LED anode enters E15.','A11/B11 and A15/E15 are different five-contact strips, so the resistor remains in series.'],
 ['class-uno-ground','Uno ground supply jumper','Connects the first Uno GND to the first socket of the front blue bus.','The blue stripe is not grounded until this jumper is fitted.'],
 ['class-led-ground','LED cathode return jumper','Connects B16 to front ground-bus socket 19.','B16 shares the same five-hole strip as the LED cathode at E16.'],
 ['class-button-ground','Switch return jumper','Connects J24 to front ground-bus socket 24.','J24 shares the opposite switch pair at F24/F26, allowing the D2 input to reach ground when pressed.'],
 ['class-sonar-support','Sensor support','Two bored uprights, insulating spacers and four prepared screw stacks hold both sensor mounting rows.','The 25 and 60 cm marks start at the front face of the transducers.'],
 ['class-target','Movable flat card and stand','A wide perpendicular card provides the prepared reflector.','Move it to a mark, then measure; movement alone is not evidence.'],
 ['class-ruler','Centimetre ruler and distance marks','The two labelled trial positions are 25 and 60 cm from the transducer face.','Compare return-pulse durations; farther readings take longer.'],
 ['class-pulse','Slowed acoustic teaching marker','Shows an outgoing and returning pulse at a deliberately reduced visual speed.','The reported duration comes from the reference calculation, not animation travel time.'],
 ['class-rover','Unpowered chassis plates and spacers','A passive classroom route marker with no connected battery or motor controller.','The operator moves it by hand using command cards. The animation represents that placement.'],
 ['class-tyres','Tyres and tread blocks','The two tyres roll as the passive chassis advances one square.','No motor or autonomous obstacle avoidance is being demonstrated.'],
 ['class-axle','Passive axle and support blocks','Supports the two wheels beneath the prepared chassis.','The route uses manual placement; no motor driver is fitted.'],
 ['class-caster','Front ball caster','Supports the front of the passive chassis.','Its unpowered ball supports the frame while the operator changes direction.'],
 ['class-grid','Route grid and coordinate labels','Four columns and three rows provide discrete destinations.','Start at row 1, column 1, facing east. The goal is row 3, column 4.'],
 ['class-obstacle','Blocked route square','The block occupies row 1, column 2.','A forward command into it is refused without moving or recording a completed command.'],
 ['class-goal','Goal marker','The route finishes at row 3, column 4.','Reaching this square records route evidence; explaining the sequence remains the learner’s task.'],
 ].map(([id,label,description,connection])=>({id,label,description,connection})),
 ...[['sonar-pcb','HC-SR04 circuit board'],['sonar-transmitter','Ultrasonic transmitter'],['sonar-receiver','Ultrasonic receiver'],['sonar-controller','Timing electronics'],['sonar-vcc','VCC contact → 5 V'],['sonar-trigger','TRIG contact → D5'],['sonar-echo','ECHO contact → D6'],['sonar-ground','GND contact → GND']].map(([id,label])=>({id:'cr-'+id,label,description:'The prepared HC-SR04 belongs to the second Uno measurement station.',connection:'D5 triggers the burst; D6 measures the high ECHO pulse. Distance is pulse duration × 0.01715, displayed with one decimal. A timeout is No echo, never zero distance.'})),
 ...[['vcc','5 V supply',5,'5 V','VCC'],['trigger','D5 trigger',11,'D5','TRIG'],['echo','D6 echo',17,'D6','ECHO'],['ground','Ground return',23,'GND','GND']].flatMap(([id,label,column,uno,sensor])=>[
 {id:'class-range-'+id+'-source',label:label+' · Uno-to-board jumper',description:'One physical male-to-male jumper connects the second Uno '+uno+' to B'+column+'.',connection:'B'+column+' shares a strip with D'+column+'. This is the source half of the '+sensor+' connection.'},
 {id:'class-range-'+id+'-sensor',label:label+' · board-to-sensor jumper',description:'A separate male-to-female jumper connects D'+column+' to the sensor '+sensor+' pin.',connection:'Raise the hollow female housing onto the labelled sensor pin, then seat the board end in D'+column+'. The two plugs and flexible lead form this one jumper.'}
 ]),
];
