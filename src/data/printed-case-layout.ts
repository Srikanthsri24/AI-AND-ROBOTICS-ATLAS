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
