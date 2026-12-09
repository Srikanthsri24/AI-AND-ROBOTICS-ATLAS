import source from './tb6612-board-layout.json';
import {bluetoothPadPosition,bluetoothDriverInputNames,bluetoothDriverOutputNames,type BluetoothCadElement,type BluetoothCadPad} from './bluetooth-board-geometry';
import type {LineQtrPart} from './line-qtr-parts';
export const lineDriverSource=source;
export const lineDriverAt=[0,41.825,-38.5] as const,lineDriverAngle=Math.PI/2;
export const lineDriverDimensions={width:19.05,length:26.67,thickness:1.6,pinWidth:.64,pinShoulder:8.9,pinTip:9.4,pinTail:-1.8,headerBottom:.85,headerHeight:2.54}as const;
export const lineDriverElements=source.elements as unknown as (BluetoothCadElement&{value?:string})[];
export function lineDriverPoint(x:number,y:number,height=0):[number,number,number]{return[x-9.525,height,13.335-y];}
export function lineDriverWorld(point:readonly[number,number,number]):[number,number,number]{const[x,y,z]=point;return[lineDriverAt[0]+x*Math.cos(lineDriverAngle)+z*Math.sin(lineDriverAngle),lineDriverAt[1]+y,lineDriverAt[2]-x*Math.sin(lineDriverAngle)+z*Math.cos(lineDriverAngle)];}
export const lineDriverPads=lineDriverElements.flatMap(e=>e.pads.map((pad,index)=>{const[x,y]=bluetoothPadPosition(e,pad);return{e,pad,index,x,y,at:lineDriverPoint(x,y),drill:Number(pad.drill??0),diameter:Number(pad.diameter??0)};}));
export const lineDriverPins=lineDriverPads.filter(p=>p.e.name==='JP1'||p.e.name==='JP3').map(p=>({...p,name:(p.e.name==='JP1'?bluetoothDriverInputNames:bluetoothDriverOutputNames)[p.index]}));
export const lineDriverMounts=lineDriverPads.filter(p=>p.e.package.startsWith('MOUNTING')).map((p,i)=>{const[x,,z]=lineDriverWorld(p.at);return{id:'lf-driver-mount-'+(i+1),x,z,local:p.at};});
export function lineDriverPin(name:string){const p=lineDriverPins.find(p=>p.name===name);if(!p)throw new RangeError('Unknown line follower driver header '+name);return{...p,tip:lineDriverWorld([p.at[0],lineDriverDimensions.pinTip,p.at[2]])};}
const purpose:Record<string,string>={
 VM:'Switched AA-pack positive enters the protected motor-supply path here. Keep it separate from the Uno-derived 5 V logic tie.',
 VCC:'The low-current 5 V breadboard tie supplies driver logic. It shares the same Uno-derived rail as sensor VCC; motor current uses VM instead.',
 GND:'This header contact belongs to the common ground net. The completed wiring uses GND2 for the Uno reference and GND1 for the direct motor-pack return, leaving this extra contact free.',
 PWMB:'Uno D5 supplies right-wheel PWM here. The H-bridge combines this duty command with BIN1/BIN2 and STBY.',
 BIN2:'Uno D11 supplies the second right-wheel direction input. The retained sketch pairs it with BIN1 before enabling the bridges.',
 BIN1:'Uno D8 supplies the first right-wheel direction input. This is a logic input, not a motor terminal.',
 STBY:'Uno D12 must drive this contact LOW to disable both bridges. This source board has a 10 kΩ pull-up to VCC, so leaving STBY unwired does not mean safely disabled.',
 AIN1:'Uno D4 supplies the first left-wheel direction input. It pairs with AIN2 and does not carry wheel current.',
 AIN2:'Uno D7 supplies the second left-wheel direction input. The motor itself connects to A01/A02.',
 PWMA:'Uno D3 supplies left-wheel PWM. Its duty command controls channel A, separately from the right-wheel PWM at D5.',
 A01:'First left-motor output. The H-bridge switches this terminal relative to A02; it is not a fixed logic supply.',
 A02:'Second left-motor output. Its paired lead completes channel A through the left geared motor. Check forward polarity with the wheels raised.',
 GND1:'Connect the AA-pack negative return directly here. Keep the wheel-current return out of the low-current breadboard tie.',
 GND2:'Connect the Uno ground reference here. It shares the board ground net with GND1 so the logic commands and wheel source have a common reference.',
 B02:'Second right-motor output. It pairs with B01; this output must not be mistaken for a permanent ground contact.',
 B01:'First right-motor output. The complete lead pair runs to the right geared motor and is checked in the raised-wheel test.',
};
export const lineDriverParts=new Map<string,LineQtrPart>([
 {id:'lf-driver-pcb',label:'TB6612FNG carrier PCB',description:'This source-layout board separates the low-current logic VCC rail from the AA motor VM rail. Its real drilled headers and two mounting bores locate the prepared contacts and insulating supports.'},
 {id:'lf-driver-tracks',label:'Driver factory copper routes',description:'These retained source routes connect the chip and support circuit to the labelled pads. They are permanent board connections, separate from the removable project wires.'},
 {id:'lf-driver-chip',label:'TB6612FNG dual H-bridge',description:'The two bridges independently drive the left and right motors. PWMA/PWMB set duty, AIN/BIN select direction and D12-controlled STBY disables both channels. Its 24 prepared leads follow the retained footprint.'},
 {id:'lf-driver-R1',label:'R1 · 10 kΩ standby pull-up',description:'This factory resistor joins STBY to VCC on the retained board. The sketch actively drives Uno D12 LOW to stop both bridges; an unconnected STBY wire is not equivalent to LOW.'},
 {id:'lf-driver-C2',label:'C2 · 10 µF logic bypass',description:'The source connects this factory capacitor between VCC and GND near the logic supply. It supports local supply stability; it is not a separate power source.'},
 {id:'lf-driver-C3',label:'C3 · 10 µF motor bypass',description:'The source connects this factory capacitor between the protected VMOTOR rail and GND. Its circuit is separate from the VCC bypass capacitor.'},
 {id:'lf-driver-Q1',label:'Q1 · motor-input protection MOSFET',description:'This factory DMG3415 belongs to the retained PWRIN-to-VMOTOR protection path. It is not either external motor output or the sketch’s standby control.'},
 ...lineDriverMounts.map((m,i)=>({id:m.id+'-land',label:`Driver mounting bore ${i+1}`,description:'This actual 2.5 mm finished bore has a plated rim. The insulating post and separate M2 retainers align with it; the installed screw later covers its centre.'})),
 ...lineDriverPads.filter(p=>p.e.name==='J1').map(p=>({id:'lf-driver-J1-'+p.pad.name,label:`Unused J1 ${p.pad.net==='GND'?'ground':'motor-input'} pad`,description:'This plated factory opening is for an optional terminal block. The reference kit leaves J1 unpopulated and uses the prepared VM/GND header contacts instead.'})),
 ...lineDriverPins.flatMap(p=>[
  {id:'lf-driver-pin-'+p.name,label:`Driver ${p.name} · male contact`,description:purpose[p.name]+' The supplied 0.64 mm square pin passes through its own plated bore and prepared insulator.'},
  {id:'lf-driver-insulator-'+p.name,label:`${p.name} · header insulator`,description:`This hollow 2.54 mm-pitch block locates the ${p.name} contact. It is part of the prepared header, not a socket or an extra electrical connection.`},
  {id:'lf-driver-solder-'+p.name,label:`${p.name} · prepared solder joint`,description:'This supplied joint joins the square pin to its plated land under the PCB. It is already prepared in the kit; this workshop does not ask students to solder while assembling the rover.'},
 ]),
].map(p=>[p.id,p]));
