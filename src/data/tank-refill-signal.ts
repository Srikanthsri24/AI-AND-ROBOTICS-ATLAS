import {CubicBezierCurve3,Vector3} from 'three';
import uno from './uno-r3-board-layout.json';
import {refillUno} from './tank-refill-electronics';
import {refillDriverTail} from './tank-refill-driver-plug';
const header=uno.headers.find(h=>h.name==='D9')!;
export const refillD9Socket:[number,number,number]=[refillUno[0]+header.x-34.29,refillUno[1]+9.3,refillUno[2]+26.67-header.y];
/** Illustrative 120 mm service lead. Preserve length during the authored plug
 * motion; this is not a claim about the manufacturer's cable specification. */
export const refillSignalLength=120;
export function refillSignalCurve(phase:number,unoLift=0){if(!Number.isFinite(unoLift)||unoLift<0||unoLift>12)throw new RangeError('Invalid D9 insertion offset');const start=new Vector3(...refillDriverTail('signal',phase)),end=new Vector3(refillD9Socket[0],refillD9Socket[1]+7+unoLift,refillD9Socket[2]);const make=(height:number)=>new CubicBezierCurve3(start,start.clone().add(new Vector3(-12,0,0)),end.clone().add(new Vector3(0,height,0)),end);let lo=0,hi=250;if(make(lo).getLength()>refillSignalLength||make(hi).getLength()<refillSignalLength)throw new RangeError('Signal service lead cannot reach');for(let i=0;i<35;i++){const mid=(lo+hi)/2;if(make(mid).getLength()<refillSignalLength)lo=mid;else hi=mid;}return make((lo+hi)/2);}
export const refillSignalParts=[{id:'refill-signal-lead',label:'White SIG → Uno D9',description:'The white control lead stays attached to the keyed driver plug. Its insulated route retains an illustrated 120 mm length as the plug moves; the free end has a male contact and insulated boot.',connection:'Uno D9 → white SIG contact inside the keyed plug → driver gate input. This carries the control signal, not pump current. Ground and motor-supply connections are still required.'}];
