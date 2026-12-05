import {CatmullRomCurve3,Vector3} from 'three';
import uno from './uno-r3-board-layout.json';
import {interlockElectronics as E} from './light-interlock-electronics';
import {tapUsbParts} from './tap-usb';
type P=readonly[number,number,number];
const socket=uno.elements.find(e=>e.name==='X2')!;
export const interlockUsbComputerOffset:P=[470,6,-180];
export const interlockUsbHostFace:P=[50,22,-190];
export const interlockUsbUnoFace:P=[E.uno[0]+Number(socket.x)-34.29-8,E.uno[1]+6.3,E.uno[2]+26.67-Number(socket.y)];
export const interlockUsbJacketLength=600;
/** Prepared service cord passes behind the enclosure, outside its right wall.
 * Host insertion is lifted clear of the computer worktop before sliding home. */
export function interlockUsbPose(withdrawal:number,hostWithdrawal=0){
 if(![withdrawal,hostWithdrawal].every(n=>Number.isFinite(n)&&n>=0&&n<=12))throw new RangeError('USB withdrawal must be 0–12 mm');
 const f=Math.max(0,(hostWithdrawal-6)/6),lift=20*f*f*(3-2*f),a:P=[interlockUsbUnoFace[0]-withdrawal,interlockUsbUnoFace[1],interlockUsbUnoFace[2]],b:P=[interlockUsbHostFace[0]+hostWithdrawal,interlockUsbHostFace[1]+lift,interlockUsbHostFace[2]];
 const points=(slack:number):readonly P[]=>[[a[0]-24,a[1],a[2]],[a[0]-24,18,-105],[140,14,-135],[180+slack,10,-165],[180+slack,10,-260],[110,22,-270],[110,22,-190],[b[0]+24,b[1],b[2]]];
 const length=(s:number)=>new CatmullRomCurve3(points(s).map(p=>new Vector3(...p)),false,'centripetal').getLength();let low=0,high=250;
 if(length(low)>interlockUsbJacketLength||length(high)<interlockUsbJacketLength)throw new RangeError('Interlock USB service cord cannot reach');
 for(let n=0;n<30;n++){const s=(low+high)/2;if(length(s)<interlockUsbJacketLength)low=s;else high=s;}
 return{uno:a,host:b,points:points((low+high)/2)};
}
export const interlockUsbParts=tapUsbParts.map(p=>({id:p.id.replace(/^tap-/,'interlock-'),label:p.id==='tap-host-display'?'Interlock · Serial Monitor':p.label,does:p.id==='tap-host-display'?'Shows actual simulated sketch messages: lid state, blocked Start, cycle start, interruption and completion.':p.what,connects:p.id==='tap-host-platform'?'Its feet rest on the dry bench behind the enclosure. The worktop has no electrical role.':p.id==='tap-host-body'?'Download visible_light_interlock.ino and use Arduino IDE with Arduino Uno and your board’s USB port. This standalone page simulates preparation; it does not upload to a physical board.':p.id==='tap-host-input'?'The downloadable Arduino C++ sketch uses D2/D3 INPUT_PULLUP, D9 output, 35 ms button debounce and an eight-second non-blocking timer. No external library is required.':p.id==='tap-host-display'?'Open Serial Monitor at 115200 baud. A Cycle started message reports a controller command; visible illumination also requires the complete resistor/anode/cathode return path.':p.id==='tap-usb-cable'?'The illustrated 600 mm jacket retains its prepared length during connector seating. USB supplies the Uno and this small current-limited visible LED circuit.':p.id==='tap-host-port'?'Its four contacts carry USB power and data. The computer end seats first; the Uno end is withdrawn first when disconnecting.':p.id==='tap-usb-b-grip'?'Seat both ends only after checking the unpowered wiring. The simulated board receives power only after the actual connector movement finishes.':p.id==='tap-usb-a-contacts'?'These fingers meet the computer receptacle. The browser does not access a real USB device.':p.connection}));
