import {CatmullRomCurve3,Vector3} from 'three';
import uno from './uno-r3-board-layout.json';
import {lockerElectronics as E} from './fingerprint-locker-electronics';
import {tapUsbParts} from './tap-usb';
import type {LockerPoint as P} from './fingerprint-locker-mechanics';
const socket=uno.elements.find(e=>e.name==='X2')!;
export const lockerUsbComputerOffset:P=[840,6,-180];
export const lockerUsbHostFace:P=[420,22,-190];
export const lockerUsbUnoFace:P=[E.uno[0]+Number(socket.x)-34.29-8,E.uno[1]+6.3,E.uno[2]+26.67-Number(socket.y)];
export const lockerUsbJacketLength=900;
/** Fixed-length teaching cord goes behind the cabinet and computer. Its free
 * host plug lifts clear of the worktop before sliding into the actual port. */
export function lockerUsbPose(withdrawal:number,hostWithdrawal=0){
 if(![withdrawal,hostWithdrawal].every(n=>Number.isFinite(n)&&n>=0&&n<=12))throw new RangeError('Use 0–12 mm USB withdrawal');
 const t=Math.max(0,(hostWithdrawal-6)/6),lift=20*t*t*(3-2*t),a:P=[lockerUsbUnoFace[0]-withdrawal,lockerUsbUnoFace[1],lockerUsbUnoFace[2]],b:P=[lockerUsbHostFace[0]+hostWithdrawal,lockerUsbHostFace[1]+lift,lockerUsbHostFace[2]];
 const points=(slack:number):readonly P[]=>[[a[0]-24,a[1],a[2]],[a[0]-32,a[1],a[2]],[125,16,-95],[135-slack,14,-150],[135-slack,14,-320],[480,22,-320],[480,22,-190],[b[0]+36,b[1],b[2]],[b[0]+24,b[1],b[2]]];
 const length=(s:number)=>new CatmullRomCurve3(points(s).map(p=>new Vector3(...p)),false,'centripetal').getLength();let lo=0,hi=250;
 if(length(lo)>lockerUsbJacketLength||length(hi)<lockerUsbJacketLength)throw new RangeError('Locker USB service cord cannot reach');
 for(let n=0;n<30;n++){const s=(lo+hi)/2;if(length(s)<lockerUsbJacketLength)lo=s;else hi=s;}
 return{uno:a,host:b,points:points((lo+hi)/2)};
}
export const lockerUsbParts=tapUsbParts.map(p=>({id:p.id.replace(/^tap-/,'locker-'),label:p.id==='tap-host-display'?'Locker · simulated Serial Monitor':p.label,does:p.id==='tap-host-display'?'Shows the unchanged locker sketch’s reader, acceptance, rejection and lock messages.':p.what,connects:p.id==='tap-host-platform'?'The prepared computer worktop rests on four feet behind and to the right of the cabinet. It carries no circuit current.':p.id==='tap-host-body'?'Download fingerprint_locker.ino for Arduino IDE. The standalone workshop rehearses Arduino C++ preparation; it does not upload to a physical board.':p.id==='tap-host-input'?'Select Arduino Uno, the simulated Uno port and the Adafruit Fingerprint library before preparing the sketch. Reader communication uses D2/D3 at 57600 baud.':p.id==='tap-host-display'?'Serial Monitor diagnostics use 115200 baud. A release message is a controller command; actual latch movement also needs D9, independent servo power and common ground.':p.id==='tap-usb-cable'?'The authored 900 mm jacket retains its service length through both plug movements. USB powers Uno logic and the optical reader; it does not replace the separate servo source.':p.id==='tap-host-port'?'Four actual contacts carry the illustrated USB power/data connection. Seat the host end first; remove the Uno end first when disconnecting.':p.id==='tap-usb-b-grip'?'Align with the Uno socket. USB logic power starts only once both animated plugs are fully seated.':p.id==='tap-usb-a-contacts'?'These fingers meet the actual model-computer receptacle; no real USB device is accessed.':p.connection}));
