import board from './uno-r3-board-layout.json';
import {digitNames,mimicServoPins} from './mimic-hand';
export type MimicUnoPart={id:string;label:string;why:string};
const units=[
 ['pcb','Uno R3 board','The board holds the controller, USB interface and labelled sockets. Insulating supports keep solder joints clear of the bench. USB supplies logic; the five servo motors use their independent regulated rail.'],
 ['mcu','ATmega328P controller','Runs animatronic_mimic_hand.ino: reads five dividers, debounces D2, captures open/curl readings, and updates five independent servo commands every 20 ms. Each update changes a command by at most two degrees.'],
 ['usb','Uno USB-B receptacle','The USB-A/USB-B cable connects this socket to the computer for upload, logic power and Serial Monitor at 115200 baud. It does not supply the separate five-servo positive rail.'],
 ['bridge','USB serial interface','The ATmega16U2 bridges computer USB to the main controller serial connection. Uploads and calibration messages use this interface. It is separate from the ATmega328P running the glove program.'],
 ['power','Uno power conditioning','The regulators, capacitors and unused barrel connector belong to the Uno supply circuit. This build powers the board through USB. Servo current bypasses the Uno and sensor breadboard.'],
 ['reset','Uno reset button','On the physical board this restarts the sketch: all five command values begin at 90 degrees and glove calibration must be captured again. It is different from the D2 calibration switch beside the board.'],
 ['tracks','Uno copper traces','These board routes connect the controller, surrounding components and header pads. External jumper wires must terminate at the labelled sockets; the printed traces are not extra connection terminals.'],
 ['programming','ICSP programming headers','The two six-pin headers serve the main controller and USB-interface controller. They remain unconnected in this USB-uploaded project. Do not confuse them with the five servo signal sockets.'],
 ['leds','Uno power and serial indicators','ON belongs to logic power. RX/TX indicate USB serial activity on the physical board; the preview does not emulate USB packets. The D13 indicator is not used as an output by this sketch.'],
 ['headers','Uno labelled socket rows','Select an individual socket to see its exact role. A0–A4 read the glove, D3/D5/D6/D9/D10 command servos, D2 calibrates, and the three wired ground sockets have distinct destinations.'],
] as const;
function socket(name:string):MimicUnoPart{
 let why='';const servo=/^D(\d+)$/.exec(name),analog=/^A([0-4])$/.exec(name),i=servo?mimicServoPins.findIndex(p=>p===Number(servo[1])):-1;
 if(analog){const n=Number(analog[1]);why=`${digitNames[n]} divider junction → ${name}. A 10 kΩ resistor pulls the junction to Uno 5 V and this flex strip returns to GND. The sketch discards one settling read, then averages four readings before using this channel.`;}
 else if(i>=0)why=`${name} → ${digitNames[i]} servo SIG. The Servo library sends timed position-control pulses, not an analog voltage or motor power. After valid glove calibration this channel is commanded within 90–115 degrees. Its servo V+ is on the independent supply.`;
 else if(name==='D2')why='D2 → calibration switch → GND. INPUT_PULLUP holds it high while released. A fresh low press is debounced for 35 ms. The first press stores open readings; the second stores curled readings, requiring at least 25 counts of positive travel on every input.';
 else if(name==='5V')why='Uno 5 V → low-current sensor positive rail. This USB-derived rail feeds the five 10 kΩ divider pull-ups. It is separate from the regulated servo positive rail; do not bridge the two positive blocks.';
 else if(name==='GND-P1')why='GND-P1 → sensor breadboard ground rail. Each flex strip returns to this rail so the five ADC junction voltages share the Uno reference.';
 else if(name==='GND-P2')why='GND-P2 → rated servo ground distribution block. This shares the signal reference between the Uno and independent servo supply. Servo positive remains separate; motor return current uses the distribution block.';
 else if(name==='GND-D')why='GND-D → calibration switch return. Pressing the momentary switch joins D2 to this ground reference. The switch is an input device, not a servo power switch.';
 else if(name==='D0'||name==='D1')why=`${name} is the ${name==='D0'?'RX':'TX'} serial connection used by the Uno USB bridge. Leave it externally unwired in this project so the computer can upload the sketch and exchange 115200-baud calibration messages.`;
 else if(name==='A5')why='A5 is an unused analog socket in this five-input build. The glove occupies A0–A4. Leave A5 unconnected; adding another sensor requires a corresponding circuit and program change.';
 else if(name==='SDA'||name==='SCL')why=`${name} duplicates ${name==='SDA'?'A4':'A5'} on the Uno R3. A4 already reads the little-finger divider here, so this project does not connect an I²C bus to these sockets. Leave the duplicated contacts unwired.`;
 else if(name==='RESET')why='The RESET socket restarts the physical controller when driven low. It is unused here. The separate calibration button connects to D2, so calibration input is not wired to this reset contact.';
 else if(name==='AREF')why='AREF is the analog-reference contact. The supplied sketch uses the Uno default reference and does not connect an external reference here. It is not a spare sensor supply terminal.';
 else if(name==='VIN')why='VIN is an unused Uno input-supply contact in this USB-powered guide. The separate regulated 5 V servo supply does not connect here; its positive output feeds the rated servo distribution block.';
 else if(name==='3V3')why='The Uno 3.3 V output is unused in this build. The five divider pull-ups connect to the labelled 5 V rail, and servo motor power comes from the independent regulated supply.';
 else if(name==='IOREF')why='IOREF exposes the board logic-reference level for compatible shields. This project uses individual wires rather than a shield, so IOREF stays unconnected.';
 else if(name==='NC')why='NC is the reserved not-connected position on this Uno R3 header. It has no role in the hand circuit; do not use it as a power or ground terminal.';
 else why=`${name} is unused by the supplied hand sketch. Keep this socket unwired in the reference build. The five actuator signals are D3/D5/D6/D9/D10 and the calibration input is D2.`;
 return{id:'mimic-uno-socket-'+name,label:'Uno '+name,why};
}
export const mimicUnoParts:MimicUnoPart[]=[...units.map(([id,label,why])=>({id:'mimic-uno-'+id,label,why})),...board.headers.map(h=>socket(h.name))];
