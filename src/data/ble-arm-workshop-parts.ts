import {bleArmCouplers,bleArmHarnessRows,bleArmMovingRetainers} from './ble-arm-harness';
import {bleArmPowerParts} from './ble-arm-power';
import {bleArmUsbParts} from './ble-arm-usb';
import {bleArmLogicParts} from './ble-arm-logic-harness';
import {raArmParts,raArmJoints} from './rover-arm-mechanics';
import {raServoParts} from './rover-arm-servo';
import {raPcaParts} from './rover-arm-pca';
import {raArmAnchorParts} from './rover-arm-anchors';
import uno from './uno-r3-board-layout.json';
import {bluetoothRadioHeaderNames} from './bluetooth-board-geometry';
const pinRole:Record<string,string>={
 A4:'I²C SDA carries six-channel requests to the PCA9685 at 0x40.',A5:'I²C SCL clocks those requests. The servo pulse outputs come from the PCA9685, not these sockets.',
 D2:'Receives the Bluefruit TXO UART bytes at 9600 baud through SoftwareSerial.',D3:'The sketch reserves this SoftwareSerial TX pin but leaves it unwired. The phone sends commands through Bluefruit TXO to D2.',
 '5V':'USB-powered logic supply for Bluefruit VIN and PCA9685 VCC. The independent actuator positive supply stays separate.',
 'GND-P1':'Logic reference for the Bluefruit and PCA9685.', 'GND-P2':'Reference shared with the independent servo supply negative. Servo motor current uses the rated actuator return.',
 'GND-D':'An additional common ground socket; do not confuse it with a positive supply.',
 D0:'Hardware UART RX is used by the USB serial/upload interface. Bluefruit uses D2 instead.',D1:'Hardware UART TX carries Serial Monitor messages at 115200 baud to the USB bridge.',
 SDA:'A duplicate of A4/SDA, not a second independent I²C bus.',SCL:'A duplicate of A5/SCL, not a second independent I²C bus.',RESET:'Restarts the sketch. Setup initializes the six PWM channels FULL OFF and waits for H.',
 };
export const bleArmWorkshopParts=[
 ...bleArmMovingRetainers.flatMap(r=>[
  {id:`ble-arm-servo-${r.channel}-retainer`,label:bleArmCouplers[r.channel].label+' · insulated moving cable guide',description:'Three separate open bores keep the brown, red and orange jackets apart. The guide follows this fixed servo case and separates its loom before the flexible span reaches the bench. It does not conduct current or turn with this servo’s output shaft. The complete moving support/cable envelope is still under review.'},
  {id:`ble-arm-servo-${r.channel}-retainer-clamp`,label:bleArmCouplers[r.channel].label+' · guide edge clamp',description:'The two jaws bear against the top and bottom of the solid cradle edge, away from the servo mounting slots. The outside web joins them without drilling another cradle hole. This authored fixture supports the cable guide; it is not a current-carrying terminal.'},
  {id:`ble-arm-servo-${r.channel}-retainer-screw`,label:bleArmCouplers[r.channel].label+' · guide clamp screw',description:'This screw passes through the upper jaw’s actual bore and bears on the cradle face. Its head seats against the upper jaw. It secures the fixed guide mount and remains separate from the screws on the rotating servo horn.'},
  {id:`ble-arm-servo-${r.channel}-retainer-arm`,label:bleArmCouplers[r.channel].label+' · guide support arm',description:'The offset support connects the edge clamp to the outside of the insulated guide. It follows the fixed case while the joint and cable change pose. Its route keeps the support away from the three guide bores; complete mechanism and cable clearance still needs verification.'}
 ]),
 {id:'ble-arm-harness-bench',label:'Raised cable-routing bench',description:'Separate holes carry each insulated conductor through the tabletop. Six three-hole guides direct the moving leads, and separate under-bench layers store the prepared service lengths. These authored supports and the complete moving-clearance envelope are still under review; no cable force or elasticity is simulated.'},
 ...bleArmCouplers.flatMap(c=>[
  {id:`ble-arm-servo-${c.channel}-extension-plug`,label:c.label+' · male extension plug',description:'Each square pin continues through its own bored housing to a crimped copper core. Three separate square metal pins enter the factory socket: brown return, red motor supply and orange pulse. Withdraw this plug or the factory socket to open this whole channel. Switch both sources off before fitting. The opposite half and the other five channels remain in place.'},
  ...bleArmHarnessRows.flatMap(r=>[
   {id:`ble-arm-servo-${c.channel}-${r.id}-extension`,label:c.label+' · '+r.label+' extension',description:(r.id==='signal'?'Connects this servo to its own PCA signal pin. Header pulses may remain present when this lead is open.':r.id==='power'?'Connects this servo to its separately clamped positive motor supply.':'Connects this servo to its separately clamped motor-current return.')+' This independent prepared 2.8 m conductor joins the actual extension plug and board or splice end through the under-bench storage route. Fully seated connections gate the illustrated channel; cable elasticity and full swept clearance remain unverified.'},
   {id:`ble-arm-servo-${c.channel}-${r.id}-extension-end`,label:c.label+' · '+r.label+' terminal end',description:r.id==='signal'?'This hollow female housing fits only this channel’s PCA signal pin. A rear crimp barrel joins the coloured wire core to the two metal leaves, which engage the pin when fully seated. Withdrawal removes the servo command while keeping the driver header pulse and other channels independent. Switch both sources off before moving it.':'This prepared bare conductor enters its named splice port. Open that specific lever fully, seat the metal end and then close it. Red and brown use separate positive and return blocks. An open lead or lever removes the corresponding accepted connection for this servo.'}
  ])
 ]),
 ...bleArmCouplers.flatMap(c=>[
  ...bleArmHarnessRows.map(r=>({id:`ble-arm-servo-${c.channel}-${r.id}-factory`,label:c.label+' · '+r.label+' factory lead',description:(r.id==='ground'?'Returns motor current to the brown contact.':r.id==='power'?'Carries the separate motor supply to the red contact.':'Carries the channel pulse command to the orange contact.')+' This individual insulated conductor leaves the actual servo strain relief and meets its own female contact. The service loop follows the fixed case, not its rotating output shaft. Extension wiring and full moving-clearance verification are still in progress.'})),
  {id:`ble-arm-servo-${c.channel}-factory-socket`,label:c.label+' · three-way female servo socket',description:'Three separate open cavities contain paired metal contact leaves. Rear crimp barrels join those leaves to their own copper wire cores. Brown is return, red is motor supply and orange is pulse command. This socket belongs to the factory lead and follows the servo case. Its matching male extension plug moves independently. Both halves must be fully seated before this channel accepts power, return and command. The visible factory socket alone does not prove a live connection.'}
 ]),
 ...bleArmLogicParts,...bleArmUsbParts,...bleArmPowerParts,
 {id:'ble-arm-host-support',label:'Computer support platform',description:'The low insulating platform supports the computer feet at the same bench height as the arm fixture. The USB lead runs outside the fixture and does not feed the servo motors.'},
 {id:'ble-arm-logic-tie',label:'Five-hole logic supply and return ties',description:'Only the five contacts in each marked outer bank are internally connected. The left marked strip distributes Uno 5 V; the right marked strip distributes logic ground and grounds CTS. Other columns are separate. Servo current stays outside this board.'},
 ...raArmParts(),...raArmJoints.flatMap(j=>raServoParts('ra-arm-'+j.id+'-servo',j.label)),...raArmAnchorParts,...raPcaParts().map(p=>({...p,description:p.id==='ra-pca-logic-oe'?'Leave OE unwired in this guide. The authored breakout holds it low; the sketch arms with H and the channel FULL OFF registers, rather than switching this pin.':p.id==='ra-pca-terminal'||p.id==='ra-pca-terminal-positive'||p.id==='ra-pca-terminal-return'||p.id==='ra-pca-logic-vplus'?'Unused actuator-supply connection in this build. Motor current uses the separate lever-splice distribution and bypasses the PCA V+ rail. Leave this terminal/header unwired.':/^ra-pca-ch-\d+-(power|ground)$/.test(p.id)?'Unused in this build. The servo power and return conductors go to the external splice distribution. Only the channel signal pin connects to the pulse lead.':p.id.startsWith('ra-pca-header-')?'Only channels 0–5 signal pins are used. Servo power and return bypass this three-row header and use the external distribution. Leave other contacts unwired.':p.id==='ra-pca-capacitor'?'This capacitor is across the unused PCA actuator V+ rail. It is not connected to the external servo distribution in this build.':p.description})),
 ...(['uno','pca','radio'] as const).flatMap(board=>['spacers','fasteners','nuts'].map(kind=>({id:`ble-arm-${board}-${kind}`,label:({uno:'Uno',pca:'PWM driver',radio:'Bluefruit'})[board]+' · '+kind,description:kind==='spacers'?(board==='radio'?'Two':'Four')+' hollow insulating spacers support this PCB at its mounting bores. The underside solder joints clear the fixture.':kind==='fasteners'?'Screws and spreader washers pass through the actual board holes and the hollow spacers. They retain the board without clamping a socket.':'The underside nuts retain the screws below the drilled fixture. The raised feet leave clearance beneath them.'}))),
 {id:'ble-arm-benchplate',label:'Drilled insulating workbench fixture',description:'The six-servo arm, Uno, Bluefruit and PCA9685 share a drilled fixture. Board holes align with the insulating spacers; four separate anchors secure the arm base. Raised feet leave room for the underside nuts.'},
 ...[
  ['pcb','Uno R3 logic board','Runs this project’s six-channel Bluetooth sketch. USB supplies the logic domain.'],
  ['mcu','ATmega328P controller','Consumes one available UART byte per loop, clamps the selected target, then advances each moving channel by at most one source unit per due 25 ms update.'],
  ['usb','Uno USB-B socket','Connects the computer for upload, logic power and Serial Monitor at 115200 baud. It does not feed the servo positive rail.'],
  ['bridge','USB serial bridge','Carries upload and diagnostic traffic. The phone command path is a separate 9600-baud SoftwareSerial input on D2.'],
  ['power','Logic supply conditioning','Regulators and capacitors condition the Uno supply. The barrel connector is unused in this USB-powered guide.'],
  ['reset','Reset button','Restarts setup, initializes the driver channels FULL OFF and waits for H. It is not a servo-power disconnect.'],
  ['tracks','Uno copper tracks','Join the MCU, headers and support components. A4/A5 carry I²C while D2 receives the radio bytes.'],
  ['programming','ICSP programming headers','Remain unused for the USB upload in this guide.'],
  ['leds','Uno power and activity indicators','ON follows logic power. These indicators are not proof that the external servo supply is on.'],
  ['headers','Uno socket banks','Use D2, A4, A5, logic 5 V and ground according to this guide; servo signals are on driver channels 0–5.'],
 ].map(([id,label,description])=>({id:'ble-arm-uno-'+id,label,description})),
 ...uno.headers.map(h=>({id:'ble-arm-uno-socket-'+h.name,label:'Uno socket · '+h.name,description:pinRole[h.name]??'Unused by this six-channel Bluetooth arm sketch. Leave this socket unwired unless a guide step explicitly names it.'})),
 ...[
  ['pcb','Bluefruit LE UART Friend PCB','Supports the BLE radio, antenna, UART mode switch, regulator and eight breakout contacts.'],
  ['module','MDBT40 BLE radio','Receives phone UART text and presents the bytes at TXO. The Arduino sketch does not contain a phone-disconnection timeout.'],
  ['antenna','Radio antenna','Keep the antenna end clear of the arm’s metal brackets and the servo supply.'],
  ['mode','UART / CMD switch','UART/Data mode forwards received text to TXO. CMD mode is for radio configuration, not arm jog commands.'],
  ['regulator','Bluefruit 3.3 V regulator','Converts the VIN logic supply for the radio. It is outside the actuator-current path.'],
  ['components','Radio support components','Soldered supply bypass and UART support components connect the radio to its breakout contacts.'],
  ['tracks','Bluefruit copper tracks','Follow the imported manufacturer PCB layout between component and header pads.'],
  ['mounting-pads','Radio mounting rings','The plated rings surround the actual open board bores, aligned to the insulating supports.'],
  ['leds','Bluefruit MODE and CONN indicators','Show radio mode and simulated BLE connection. A connection indicator does not arm the six servo outputs.'],
 ].map(([id,label,description])=>({id:'ble-arm-radio-'+id,label,description})),
 ...bluetoothRadioHeaderNames.map(name=>({id:'ble-arm-radio-headers-pin-'+name,label:'Bluefruit contact · '+name,description:({VIN:'Receives Uno 5 V logic power; never connect the servo positive rail here.',GND:'Shares the Uno logic reference.',CTS:'Connect to ground to permit the radio’s UART transmit output.',TXO:'Connect to Uno D2, the SoftwareSerial receive pin.',RXI:'Unused: this sketch receives phone commands but does not transmit replies through the radio.',DFU:'Leave unused; this is a radio firmware-update control.',RTS:'Unused flow-control output for this one-way classroom command link.',MOD:'Leave unused; select UART/Data using the board mode switch.'} as Record<string,string>)[name]})),
];
