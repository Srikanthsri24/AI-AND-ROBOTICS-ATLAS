import {CatmullRomCurve3,Vector3} from 'three';
import layout from './uno-r3-board-layout.json';
import {trackerUnoAt} from './solar-tracker-uno';
import {tapUsbParts} from './tap-usb';
type P=readonly[number,number,number];
const socket=layout.elements.find(e=>e.name==='X2')!;
export const trackerUsbComputerOffset:P=[120,6,-80];
export const trackerUsbHostFace:P=[-300,22,-90];
export const trackerUsbUnoFace:P=[trackerUnoAt[0]+Number(socket.x)-34.29-8,trackerUnoAt[1]+6.3,trackerUnoAt[2]+26.67-Number(socket.y)];
export const trackerUsbLength=650;
/** Prepared cord runs beside the hub, then around the front of the tracker.
 * Fixed jacket length, not a gravity, strain or manufacturer-cable model. */
export function trackerUsbPose(unoWithdrawal:number,hostWithdrawal=0){
 if([unoWithdrawal,hostWithdrawal].some(n=>!Number.isFinite(n)||n<0||n>12))throw new RangeError('Use USB withdrawal 0–12 mm');
 const f=Math.max(0,(hostWithdrawal-6)/6),lift=20*f*f*(3-2*f),uno:P=[trackerUsbUnoFace[0]-unoWithdrawal,trackerUsbUnoFace[1],trackerUsbUnoFace[2]],host:P=[trackerUsbHostFace[0]+hostWithdrawal,trackerUsbHostFace[1]+lift,trackerUsbHostFace[2]],points=(slack:number):readonly P[]=>[
 [uno[0]-24,uno[1],uno[2]],[uno[0]-26,uno[1],uno[2]],[28,15,135],[-100,5,165+slack],[-240,5,165+slack],[-260,15,-60],[host[0]+36,host[1],host[2]],[host[0]+24,host[1],host[2]]
 ];
 const length=(slack:number)=>{const c=new CatmullRomCurve3(points(slack).map(p=>new Vector3(...p)),false,'centripetal');c.arcLengthDivisions=600;return c.getLength();};
 let low=0,high=250;
 if(length(0)>trackerUsbLength||length(high)<trackerUsbLength)throw new RangeError('Prepared USB service cord cannot reach');
 for(let i=0;i<30;i++){const mid=(low+high)/2;if(length(mid)<trackerUsbLength)low=mid;else high=mid;}
 return {uno,host,points:points((low+high)/2)};
}
export const trackerUsbParts=tapUsbParts.map(p=>({id:p.id.replace(/^tap-/,'tracker-'),name:p.id==='tap-host-display'?'Tracker · simulated Serial Monitor':p.label,why:p.id==='tap-host-body'?'The programming computer represents Arduino IDE and the USB host. Download dual_axis_solar_tracker.ino for the physical board. This static browser simulation does not upload to real hardware.':p.id==='tap-host-input'?'Use Arduino C++ in Arduino IDE. Select Arduino Uno and its serial port; install Adafruit SHT31 Library and its dependencies. Servo and Wire are bundled with the Arduino AVR core. Open Serial Monitor at 115200 baud after upload.':p.id==='tap-host-display'?'The sketch reports light level, pan error, tilt error, requested pan/tilt degrees, temperature and humidity every second. These are simulated sketch values, not measurements from attached hardware. Weather probe availability is latched at boot.':p.id==='tap-usb-cable'?'This prepared 650 mm USB data cable carries computer power and programming data to the Uno. Sensor 5 V comes from USB. Servo motors use the separate regulated source; the two positive rails are never joined.':p.id==='tap-host-platform'?'Four feet support the computer on the same dry bench plane as the tracker. The platform has no electrical role.':p.what+' '+p.connection}));
