import type {Curve,Vector3} from 'three';
import type {CarPoint} from './bluetooth-car-layout';
import flexLayout from './self-parking-flex-layout.json';
import {ParkingCableFlex,type ParkingFlexEnd} from './parking-cable-flex';
import {parkingLeadCurve,parkingPortAt,type ParkingLead,type ParkingLeadMotion} from './self-parking-wiring';

type Tail={direction:CarPoint;amplitude:number;windowMm:number};
const layout=flexLayout as unknown as Record<string,Tail>;
const prepared=new WeakMap<ParkingLead,{base:ReturnType<typeof parkingLeadCurve>;length:number}>();
const poses=new WeakMap<ParkingLead,Map<string,Curve<Vector3>>>();
function rest(lead:ParkingLead){
  let data=prepared.get(lead);if(data)return data;
  const base=parkingLeadCurve(lead),ends=lead.ends.map(p=>({axis:p.axis,withdrawal:0,direction:[0,0,0] as CarPoint,amplitude:0,windowMm:1})) as [ParkingFlexEnd,ParkingFlexEnd];
  // Measure the same arc-parameterised centreline used by the local flex. This
  // avoids pumping arc-table approximation error into the last animation frame.
  data={base,length:new ParkingCableFlex(base,ends).getLength()};prepared.set(lead,data);return data;
}
export function parkingPreparedArcLength(lead:ParkingLead){return rest(lead).length;}
export function parkingInsertionCurve(lead:ParkingLead,motion:ParkingLeadMotion={from:0,to:0}):Curve<Vector3>{
  const moves=[motion.from,motion.to];
  lead.ends.forEach((p,i)=>{parkingPortAt(p,moves[i]);if(p.kind==='solder'&&moves[i]!==0)throw new RangeError('Prepared solder joints do not unplug');});
  const data=rest(lead);if(moves.every(m=>m===0))return data.base;
  const key=motion.from+':'+motion.to,cache=poses.get(lead)??new Map<string,Curve<Vector3>>();
  if(!poses.has(lead))poses.set(lead,cache);
  const existing=cache.get(key);if(existing)return existing;
  const remember=(curve:Curve<Vector3>)=>{if(cache.size>=128)cache.delete(cache.keys().next().value!);cache.set(key,curve);return curve;};
  const factors:number[]=[],ends=lead.ends.map((p,i)=>{
    const tail=layout[lead.id+(i?'-to':'-from')];
    if(moves[i]&&!tail)throw new RangeError('Missing authored parking insertion tail');
    factors.push(moves[i]&&tail?tail.amplitude*Math.sqrt(moves[i]/6):0);
    return {axis:p.axis,withdrawal:moves[i],direction:tail?.direction??[0,0,0],amplitude:0,windowMm:tail?.windowMm??1};
  }) as [ParkingFlexEnd,ParkingFlexEnd];
  const both=moves.every(m=>m>0);
  if(both){
    const a=parkingInsertionCurve(lead,{from:motion.from,to:0}) as ParkingCableFlex,b=parkingInsertionCurve(lead,{from:0,to:motion.to}) as ParkingCableFlex;
    factors[0]=a.ends[0].amplitude;factors[1]=b.ends[1].amplitude;
  }
  const curve=new ParkingCableFlex(data.base,ends),error=(factor:number)=>{ends.forEach((p,i)=>{p.amplitude=factors[i]*(both&&i===1?1:factor);});curve.updateArcLengths();return curve.getLength()-data.length;};
  let low=0,high=0,fl=error(0);if(Math.abs(fl)<1e-7)return remember(curve);
  let bracketed=false;
  for(let i=1;i<=48;i++){high=i/12;const fh=error(high);if(fl*fh<=0){bracketed=true;break;}low=high;fl=fh;}
  if(!bracketed)throw new RangeError('Prepared parking cable cannot hold its length at this insertion pose');
  for(let i=0;i<24;i++){const mid=(low+high)/2,fm=error(mid);if(fl*fm<=0)high=mid;else{low=mid;fl=fm;}}
  error((low+high)/2);return remember(curve);
}
