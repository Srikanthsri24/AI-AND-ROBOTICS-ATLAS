import {CatmullRomCurve3,Vector3,type Curve} from 'three';
import {ParkingCableFlex,type ParkingFlexEnd} from './parking-cable-flex';
import {carUsbCable} from './bluetooth-car-usb';
import type {CarPoint} from './bluetooth-car-layout';

// Same real socket datums as the detailed kit, expressed in parking millimetres.
const mm=(p:CarPoint):CarPoint=>[p[0]*50,p[1]*50-7,p[2]*50];
export const parkingUsbPorts={a:mm(carUsbCable.bank),b:mm(carUsbCable.uno)};
export type ParkingUsbPose={a:number;b:number};
export const parkingUsbSeated:ParkingUsbPose={a:0,b:0};
export const parkingUsbRadius=1.25;
// The actual A shell projects 4.5 mm into its socket: 6 mm withdrawal
// leaves a 1.5 mm open gap. B uses 10 mm to expose the square shell fully.
export const parkingUsbTravel={a:6,b:10} as const;
export function parkingUsbAt(end:'a'|'b',withdrawal=0):CarPoint{
  if(!Number.isFinite(withdrawal)||withdrawal<0||withdrawal>parkingUsbTravel[end])throw new RangeError('USB withdrawal is outside this plug’s authored travel');
  const p=parkingUsbPorts[end];return[p[0],p[1],p[2]-withdrawal];
}
function preparedUsbCurve(){
  const pose=parkingUsbSeated;
  const a=parkingUsbAt('a',pose.a),b=parkingUsbAt('b',pose.b);
  const points:CarPoint[]=[
    [a[0],a[1],a[2]-17.5],[a[0],a[1],a[2]-21],
    [62,57,-5],[68,65,-45],[60,70,-85],[17,70,-108],
    [-30,67,-108],[-30,61,-118],
    [b[0],b[1],b[2]-20.5],[b[0],b[1],b[2]-17],
  ];
  const curve=new CatmullRomCurve3(points.map(p=>new Vector3(...p)),false,'centripetal');
  curve.arcLengthDivisions=1024;return curve;
}
const base=preparedUsbCurve(),zeroEnds=():[ParkingFlexEnd,ParkingFlexEnd]=>[0,1].map(()=>({axis:[0,0,-1],withdrawal:0,direction:[1,0,0],amplitude:0,windowMm:50})) as [ParkingFlexEnd,ParkingFlexEnd];
const preparedFlex=new ParkingCableFlex(base,zeroEnds());
export const parkingUsbPreparedLength=preparedFlex.getLength();
const cache=new Map<string,Curve<Vector3>>();
/** The A tail bows outward, clear of the right-sonar loom; the B tail
 * bows inboard through the front fixture access opening.
 * Only the two authored free tails flex; the middle route stays in place.
 * Compensate the tail bow to retain the prepared jacket length at every pose. */
export function parkingUsbCurve(pose:ParkingUsbPose=parkingUsbSeated):Curve<Vector3>{
 parkingUsbAt('a',pose.a);parkingUsbAt('b',pose.b);if(pose.a&&pose.b)throw new RangeError('Practise one USB plug at a time');if(pose.a===0&&pose.b===0)return preparedFlex;
 const key=pose.a+':'+pose.b,found=cache.get(key);if(found)return found;
 const ends=zeroEnds();ends[0].withdrawal=pose.a;ends[1].withdrawal=pose.b;ends[1].direction=[1,0,0];
 const curve=new ParkingCableFlex(base,ends),error=(factor:number)=>{ends[0].amplitude=Math.sqrt(pose.a/10)*factor;ends[1].amplitude=Math.sqrt(pose.b/10)*factor;curve.updateArcLengths();return curve.getLength()-parkingUsbPreparedLength;};
 let low=0,high=0,fl=error(0),bracketed=false;
 for(let i=1;i<=60;i++){high=i*.5;const fh=error(high);if(fl*fh<=0){bracketed=true;break;}low=high;fl=fh;}
 if(!bracketed)throw new RangeError('USB tail cannot retain its prepared length at this pose');
 for(let i=0;i<25;i++){const mid=(low+high)/2,fm=error(mid);if(fl*fm<=0)high=mid;else{low=mid;fl=fm;}}error((low+high)/2);
 if(cache.size>=256)cache.delete(cache.keys().next().value!);cache.set(key,curve);return curve;
}
export const parkingUsbParts=[
  {id:'parking-usb',label:'USB power and upload cable',why:'This shielded USB-A to USB-B cable carries regulated 5 V and its return from the power bank to the Uno. The Uno then supplies the three sensors and driver logic through the distribution board. The separate AA pack supplies the motors. For programming, unplug the A end from the bank and connect it to a computer; never connect two USB sources at once.'},
  {id:'parking-usb-a',label:'USB-A plug · power bank',why:'The flat USB-A plug seats in the power-bank socket. Its four contacts carry 5 V, two data lines and ground. The bank provides power only; it does not upload the sketch. During upload move this end to a computer and keep the AA motor switch off.'},
  {id:'parking-usb-b',label:'USB-B plug · Uno',why:'The square USB-B plug seats in the Uno socket. Power reaches the board through its USB input; data reaches the separate USB serial interface during computer upload. Hold the moulded housing when unplugging, and keep the strain relief clear of the front sonar fixture.'},
];
