import {enclosure as caseSize} from './printed-enclosure';
import uno from './uno-r3-board-layout.json';
export type CasePoint=[number,number,number];
/** Millimetres. The case uses its downloadable OpenSCAD coordinate system.
 * Support/plug dimensions are an authored reference kit, not universal hardware tolerances.
 */
export const printedCaseKit={supportHeight:6,footDiameter:6,pcbThickness:1.6,plugWidth:16,plugHeight:12,socketFaceX:9.4,plugInsertion:4,gripFrontFromSocket:-6} as const;
const socket=uno.elements.find(e=>e.name==='X2')!;
const boardOrigin={x:printedCaseKit.socketFaceX-(Number(socket.x)-8),y:caseSize.usbCenter-Number(socket.y)};
export const casePoint=(x:number,y:number,z:number):CasePoint=>[x-caseSize.length/2,z,caseSize.width/2-y];
export function caseUnoCenter(supportHeight:number=printedCaseKit.supportHeight):CasePoint{
 if(!Number.isFinite(supportHeight)||supportHeight<0)throw new RangeError('Invalid support height');
 return casePoint(boardOrigin.x+34.29,boardOrigin.y+26.67,caseSize.floor+supportHeight+printedCaseKit.pcbThickness/2);
}
export const caseSupportPositions=uno.holes.map((h,i)=>({id:'printed-case-support-'+i,at:casePoint(boardOrigin.x+Number(h.x),boardOrigin.y+Number(h.y),caseSize.floor),holeDiameter:Number(h.drill)}));
export function caseUsbCenter(supportHeight:number=printedCaseKit.supportHeight):CasePoint{const center=caseUnoCenter(supportHeight);return [printedCaseKit.socketFaceX-caseSize.length/2,center[1]+6.3,caseSize.width/2-caseSize.usbCenter];}
export function casePlugFit(width:number,height:number=printedCaseKit.plugHeight,supportHeight:number=printedCaseKit.supportHeight){
 if(![width,height].every(n=>Number.isFinite(n)&&n>0))throw new RangeError('Measure positive plug dimensions');
 const [,center]=caseUsbCenter(supportHeight),side=(caseSize.usbWidth-width)/2,bottom=center-height/2-caseSize.usbBottom,top=caseSize.height-center-height/2;
 return {side,bottom,top,physicalClear:side>=0&&bottom>=0&&top>=0,recommended:side>=1&&bottom>=1&&top>=1};
}
export function caseBoardClearances(){return {front:boardOrigin.x-caseSize.wall,rear:caseSize.length-caseSize.wall-boardOrigin.x-68.58,left:boardOrigin.y-caseSize.wall,right:caseSize.width-caseSize.wall-boardOrigin.y-53.34};}
/** Lift the 3 mm tabs clear before lateral travel; rest the removed lid on its tabs. */
export function caseLidOffset(progress:number):CasePoint{
 if(!Number.isFinite(progress)||progress<0||progress>1)throw new RangeError('Lid progress must be 0–1');
 const smooth=(n:number)=>n*n*(3-2*n);
 if(progress<=.2)return [0,12*smooth(progress/.2),0];
 if(progress<=.65)return [0,12,110*smooth((progress-.2)/.45)];
 return [0,12-36*smooth((progress-.65)/.35),110];
}
export const printedCaseParts=[
 {id:'printed-case-uno-pcb',label:'Arduino Uno R3 board',description:'The reference board outline and mounting holes come from the actual Uno R3 layout.',connection:'Four supports carry the board. Its USB-B socket aligns with the case notch; no additional external circuit is required for Blink.'},
 {id:'printed-case-uno-mcu',label:'ATmega328P controller',description:'Runs the downloaded Arduino Blink sketch on the built-in L indicator.',connection:'Programming and power use USB. LED_BUILTIN goes HIGH for one second, then LOW for one second.'},
 {id:'printed-case-uno-usb',label:'Recessed USB-B socket',description:'The socket sits inside the front wall so the molded plug shoulder must pass through the opening.',connection:'The 16 mm reference shoulder needs an 18 mm notch for 1 mm clearance per side. Use a data cable to upload the sketch.'},
 {id:'printed-case-uno-leds',label:'Uno power and L indicators',description:'ON indicates USB power. L is the separate built-in indicator used by Blink.',connection:'Lift the opaque lid to inspect L directly; the case has vent slots, not a transparent viewing panel.'},
 {id:'printed-case-base',label:'Printed open-top base',description:'The actual downloadable base has a 2.4 mm floor and walls, with an open USB notch in its front wall.',connection:'The adhesive support feet attach to the floor. The socket and plug must align with the notch.'},
 {id:'printed-case-lid',label:'Vented lift-off lid',description:'The actual downloaded lid has five open slots and four underside locating tabs. Its printing orientation is flipped for assembly.',connection:'The tabs register against the long walls with 0.35 mm nominal clearance per side. Lift them clear before moving the lid sideways.'},
 {id:'printed-case-gauge',label:'USB shoulder fit gauge',description:'A small sample of the same notch lets you check the disconnected plug before printing the complete base.',connection:'The 18 mm slot gives the reference 16 mm shoulder 1 mm clearance on each side. Your printed result still needs a measured trial fit.'},
 ...caseSupportPositions.map((p,i)=>({id:p.id,label:`Adhesive PCB support ${i+1}`,description:'An example 6 mm support stack lifts the underside of the board above the case floor.',connection:'Its position comes from the corresponding real Uno mounting hole. Measure the height and retention style of your own support before printing.'})),
];
const usbLabels:Record<string,string>={'host-platform':'Computer worktop','host-body':'Programming computer','host-input':'Keyboard and touchpad','host-display':'Arduino sketch display','host-port':'Computer USB-A port','usb-cable':'USB data and power cable','usb-b-shield':'USB-B plug shield','usb-b-grip':'Measured molded USB shoulder','usb-b-contacts':'USB-B contact insert','usb-a-shield':'USB-A plug shield','usb-a-grip':'Host-side strain relief','usb-a-contacts':'USB-A contact insert'};
export const printedCaseWorkbenchParts=[...printedCaseParts,
 ...[
  ['case-caliper-stand','Caliper teaching stand','Supports the generic digital caliper above the fit gauge.','The fixture keeps the jaws aligned with the shoulder measurement axis; it is not part of the printed enclosure.'],
  ['case-gauge-cradle','Upright gauge cradle','Two rails and soft pads support the actual printed gauge on its narrow edge.','The cradle grips only the solid lower strip, leaving the 18 mm trial opening clear.'],
  ['case-gauge-clamp','Gauge retaining thumb clamp','A small shaft passes through a real bore in the outer rail and retains the gauge against its opposite pad.','This prepared teaching fixture holds the thin gauge upright; it is separate from the USB fit surfaces.'],
  ['case-caliper-beam','Caliper scale and beam','Guides the sliding carriage along the measurement axis.','The engraved scale and digital readout describe the actual jaw gap in this nominal model.'],
  ['case-caliper-fixed-jaw','Fixed outside-measuring jaw','Its inner face contacts one side of the molded USB shoulder.','Zero the clean empty jaws before opening them around the plug.'],
  ['case-caliper-moving-jaw','Sliding outside-measuring jaw','Moves until its inner face reaches the other shoulder edge.','The gap between the two actual faces must equal the housing width before the reading is recorded.'],
  ['case-caliper-slider','Sliding carriage','Carries the moving jaw and digital display.','Open the jaws before moving the plug to the fit gauge.'],
  ['case-caliper-display','Nominal jaw-gap readout','Displays the current modeled jaw gap, not a reading from a real instrument.','The recorded measurement is saved only after contact. The live readout changes when the jaws reopen.'],
  ['case-caliper-zero','Empty-jaw zero check','Close the empty faces and verify a zero readout before measuring.','The model rejects zeroing while the plug is held at the measurement station.'],
  ['case-caliper-wheel','Carriage thumbwheel','Represents the fine adjustment used to move a real caliper carriage.','The guided controls animate the carriage; clicking this wheel inspects its role.'],
 ].map(([id,label,description,connection])=>({id,label,description,connection})),
 {id:'printed-case-worktop',label:'Dry enclosure worktop',description:'Supports the actual-size printed case, fit gauge and removed lid.',connection:'A separate computer extension supports the programming host. The worktop has no electrical connection.'},
 ...Object.entries(usbLabels).map(([suffix,label])=>({id:'greenhouse-'+suffix,label,description:suffix==='usb-b-grip'?'The modeled shoulder dimensions match the selected reference plug. Its front must cross the actual case wall.':suffix==='host-display'?'Shows the model Arduino C++ sketch. Blink does not produce a serial data trace.':'A separately inspectable part of the detailed USB programming connection.',connection:'Computer USB-A → data cable → Uno USB-B. This browser model does not upload to real hardware.'})),
 ...(['bridge','power','reset','headers','programming','tracks'] as const).map(suffix=>({id:'printed-case-uno-'+suffix,label:'Uno '+({bridge:'USB serial interface',power:'power circuitry',reset:'reset button',headers:'GPIO headers',programming:'ICSP headers',tracks:'copper routes'}[suffix]),description:'A real component group on the detailed Uno R3 layout.',connection:'The enclosure trial uses USB and the built-in L indicator; the remaining GPIO and ICSP contacts stay unconnected.'})),
 ...uno.headers.map(p=>({id:'printed-case-uno-socket-'+p.name,label:'Uno '+p.name,description:'An individual socket in the Uno header.',connection:'Unused for the enclosure Blink test. Measure any future shield or wiring before closing this case.'})),
];
