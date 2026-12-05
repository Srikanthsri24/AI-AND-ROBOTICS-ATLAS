import {lockerFactoryWires,lockerFactoryCurve,lockerRoundedFactoryCurve} from './fingerprint-locker-harness';
import type {LockerPoint} from './fingerprint-locker-mechanics';
const readers=lockerFactoryWires.filter(w=>w.family==='reader');
export const lockerReaderLengths=Object.fromEntries(readers.map(w=>[w.id,lockerFactoryCurve(w.id).getLength()]));
function route(id:string,withdrawal:number,slack:number){const w=readers.find(w=>w.id===id);if(!w)throw new RangeError('Unknown reader conductor');return lockerRoundedFactoryCurve(w.points.map((p,i)=>[p[0],p[1],p[2]-(i<2?withdrawal:i===3?slack:0)] as LockerPoint));}
/** Fixed bench receptacle; four parallel authored service bends absorb plug travel. */
export function lockerReaderCurve(id:string,withdrawal:number){if(!Number.isFinite(withdrawal)||withdrawal<0||withdrawal>12)throw new RangeError('Reader plug travel is 0–12 mm');const length=lockerReaderLengths[id];if(!length)throw new RangeError('Unknown reader conductor');if(withdrawal===0)return lockerFactoryCurve(id);let lo=0,hi=30;if(route(id,withdrawal,lo).getLength()>length+1e-7||route(id,withdrawal,hi).getLength()<length)throw new RangeError('Reader service bend cannot retain its length');for(let n=0;n<30;n++){const mid=(lo+hi)/2;if(route(id,withdrawal,mid).getLength()<length)lo=mid;else hi=mid;}return route(id,withdrawal,(lo+hi)/2);}
