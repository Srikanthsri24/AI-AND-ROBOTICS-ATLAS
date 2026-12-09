import devkit from './esp32-devkitc-v4-layout.json';
export type BlePadPoint=[number,number,number];
export const blePadControls=[
 {key:'Up',id:'up',pin:25,at:[-65,0,-42]},
 {key:'Down',id:'down',pin:26,at:[-65,0,42]},
 {key:'Left',id:'left',pin:27,at:[-117,0,0]},
 {key:'Right',id:'right',pin:32,at:[-13,0,0]},
 {key:'A',id:'a',pin:33,at:[65,0,-21]},
 {key:'B',id:'b',pin:14,at:[117,0,21]},
]as const;
export const blePadBoardAt:BlePadPoint=[55,18,-82];
export const blePadPosts=[[-142,-112],[142,-112],[-142,112],[142,112]]as const;
export const blePadBoardParts=[
 ['esp-pcb','ESP32-DevKitC V4 carrier','The source-layout 38-contact carrier holds the WROOM module, USB bridge and regulator. This board has no mounting holes; insulating ledges and outside fences locate it without drilling the PCB. Keep the teaching fixture flat.'],
 ['esp-module','ESP32-WROOM-32E radio module','The original ESP32 runs the six-button BLE HID sketch. It reads six pulled-up GPIO inputs and sends a hat direction plus two action bits to the connected host.'],
 ['esp-antenna','Printed Bluetooth antenna','Keep this end of the module clear of metal and covering materials. The faceplate opening leaves the antenna area exposed. The browser preview does not transmit radio packets.'],
 ['esp-j2','J2 · input and power header','The six control wires use GPIO25,26,27,32,33 and14 on this nineteen-contact row. Each wire has its own pin; the supply pins are left unused.'],
 ['esp-j3','J3 · second header row','The upper GND pin is the common switch return. Most contacts on this row remain unused by this gamepad.'],
 ['esp-usb','Micro USB-B socket','A computer data cable supplies the board and carries the upload/serial connection. Wireless game reports use BLE, not the USB-UART bridge.'],
 ['esp-bridge','CP2102 USB–UART bridge','Converts computer USB data for sketch upload and serial diagnostics at 115200 baud. It is separate from the HID radio link.'],
 ['esp-regulator','3.3V board regulator','Converts USB-derived 5 V for the ESP32. Switch inputs use internal 3.3 V pull-ups; none is wired to 5 V.'],
 ['esp-autoreset','Automatic download circuit','USB bridge control signals operate reset/boot during an upload. These parts do not represent the six game buttons.'],
 ['esp-en','EN reset button','Restarts the controller and its BLE service. The host must reconnect and release every control before reports resume.'],
 ['esp-boot','BOOT / GPIO0 button','Used for firmware download when needed. GPIO0 is not one of the six game controls.'],
 ['esp-led','USB supply indicator','Shows board power. It does not prove pairing or report delivery.'],
 ['esp-passives','Supply and signal support parts','The capacitors and resistors support supply, reset and USB operation, with placement derived from the source board drawing.'],
]as const;
const p=(id:string,label:string,description:string)=>[id,{id,label,description}]as const;
export const blePadParts=new Map([
 ...blePadBoardParts.filter(([id])=>!['esp-j2','esp-j3'].includes(id)).map(([id,label,description])=>p(id,label,description)),
 ...devkit.headers.map(h=>{const control=blePadControls.find(c=>'IO'+c.pin===h.name);return p(`esp-pin-${h.row}-${h.pad}`,`${h.row}.${h.pad} · ${h.name}`,control?`${control.key} input uses GPIO${control.pin}. Its internal pull-up reads HIGH while released. Pressing the actual switch joins this pin to the common ground path.`:h.row==='J3'&&h.pad===1?'Common switch ground. A daisy chain uses separate holes on each mini-board tie to return all six switches to this one pin.':'Unused by this six-button build. Leave this contact free; do not join it to the switch wiring.');}),
 p('bp-base','Tabletop controller base','An authored 300 × 240 mm insulating base holds the oversized teaching layout. The D-pad is on the left and action switches are on the right; it is a tabletop prototype, not a compact commercial controller.'),
 p('bp-faceplate','Labelled controller faceplate','The bored insulating faceplate rests on four corner posts. Six clearance holes let the extended caps travel; a separate opening leaves the ESP32, antenna and USB area accessible.'),
 ...blePadPosts.flatMap((_,i)=>[p('bp-post-'+i,'Faceplate support '+(i+1),'The insulating corner support keeps the faceplate clear of the switches, board contacts and low-level wiring.'),p('bp-screw-'+i,'Faceplate retainer '+(i+1),'The nominal retainer passes through the real faceplate bore into its support. Fine threads and tightening torque are not simulated.')]),
 ...[0,1].map(i=>p('bp-board-support-'+i,'ESP32 insulating edge support '+(i+1),'A lower ledge supports the PCB edge; its outside fence locates the edge with nominal clearance for the header housing. It has no overhanging clip. Keep the teaching fixture flat; no adhesive strength or handling retention is certified.')),
 ...blePadControls.flatMap(control=>{const prefix='bp-'+control.id+'/';return[
 p('bp-hat-'+control.id,control.key+' extended cap',`The ${control.key} extension’s hollow sleeve locates on its tactile plunger. A 0.4 mm press closes that switch, joining GPIO${control.pin} to the ground return. Releasing opens the path and its pull-up restores HIGH. The cap itself is insulating.`),
 p(prefix+'lf-bb-base',control.key+' mini-board base','The bottom insulator supports 34 separate five-hole contact ties. It has no long power rail.'),
 p(prefix+'lf-bb-shell',control.key+'170-contact shell','A–E and F–J are separate five-hole ties in each numbered column. The switch straddles the centre gap atE11/E13/F11/F13.'),
 ...Array.from({length:17},(_,column)=>(['ae','fj']as const).map(bank=>p(prefix+`lf-bb-tie-${column+1}-${bank}`,`${control.key} · column ${column+1} ${bank==='ae'?'A–E':'F–J'} tie`,column===10?bank==='ae'?`C11 shares its metal tie with switch leg E11. The ${control.key} GPIO signal uses a separate hole from the fitted leg.`:'H11 and I11 share the return tie with F11. Use distinct holes for incoming and outgoing ground plugs; there is no full-length rail.':'Only these five holes share this metal strip. Adjacent columns and the opposite bank remain isolated.'))).flat(),
 p(prefix+'lf-start-case',control.key+' switch case and cover','The prepared four-leg 6 mm tactile switch straddles the mini-board centre gap. The metal cover supports the plunger; the body keeps terminal banks apart.'),
 p(prefix+'lf-start-terminal-a',control.key+' signal terminal pair','The two same-side legs are connected internally and enter E11/E13. The GPIO lead at C11 shares the first tie. The other bank is isolated until pressed.'),
 p(prefix+'lf-start-terminal-b',control.key+' ground terminal pair','These two legs enter F11/F13. The F–J column11 tie joins this bank to the ground daisy chain.'),
 p(prefix+'lf-start-cap',control.key+' tactile plunger',`A 0.4 mm ${control.key} press closes the two terminal banks. C11/E11 leads to GPIO${control.pin}; F11/H11 returns to common ground. The supplied sketch accepts a stable input after 20 ms. Releasing opens the path again.`),
 ];}),
]);
export function blePadPinPoint(row:'J2'|'J3',pad:number):BlePadPoint{const h=devkit.headers.find(h=>h.row===row&&h.pad===pad);if(!h)throw new RangeError('Unknown DevKitC contact');return[blePadBoardAt[0]-(h.at[0]-devkit.pcb.width/2),blePadBoardAt[1]+9.3,blePadBoardAt[2]-(devkit.pcb.length/2-h.at[1])];}
