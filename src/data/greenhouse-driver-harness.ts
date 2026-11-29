import {CurvePath,CubicBezierCurve3,LineCurve3,Vector3} from 'three';
import {greenhouseBench as bench} from './greenhouse-bench-layout';
import {greenhouseShieldContact,type GreenhousePart} from './greenhouse-ethernet';
import {greenhouseSoilWithdrawal} from './greenhouse-soil-harness';
import {carMiniHole} from './bluetooth-mini-breadboard';
import type {GreenhouseDriverChannel} from './greenhouse-drivers';
export const greenhouseDriverConductors=['ground','vin','signal'] as const;
export type GreenhouseDriverConductor=typeof greenhouseDriverConductors[number];
export type GreenhouseDriverHarnessState=Readonly<Record<GreenhouseDriverChannel,{plug:number;ends:Readonly<Record<GreenhouseDriverConductor,number>>}>>;
export const greenhouseDriverHarnessOrigin=(channel:GreenhouseDriverChannel)=>bench[channel==='pump'?'pumpDriver':'fanDriver'];
export function greenhouseDriverHarnessPose(cursor:number):GreenhouseDriverHarnessState{
 if(!Number.isFinite(cursor)||cursor<0||cursor>8)throw new RangeError('Invalid driver harness progress');
 const phase=(i:number)=>Math.max(0,Math.min(1,cursor-i));
 return {pump:{plug:phase(0),ends:{ground:phase(1),vin:phase(2),signal:phase(3)}},fan:{plug:phase(4),ends:{ground:phase(5),vin:phase(6),signal:phase(7)}}};
}
export const greenhouseDriverPlugWithdrawal=(phase:number)=>greenhouseSoilWithdrawal(phase)*2/3;
export function greenhouseDriverDestination(channel:GreenhouseDriverChannel,conductor:GreenhouseDriverConductor){
 const signal=conductor==='signal',socket=channel==='pump'?'D5':'D6',column=conductor==='ground'?12:9,row=channel==='pump'?1:conductor==='ground'?2:4;
 const at=(signal?greenhouseShieldContact(socket).map((v,i)=>v+bench.shield[i]):carMiniHole(column,-1,row).map((v,i)=>v*50+bench.breadboard[i])) as [number,number,number];
 return{at,tip:at[1]-(signal?5.1:6),label:signal?'Shield '+socket:'Breadboard '+String.fromCharCode(65+row)+(column+1)};
}
export function greenhouseDriverHarnessSource(channel:GreenhouseDriverChannel,conductor:GreenhouseDriverConductor,phase:number){const origin=greenhouseDriverHarnessOrigin(channel),index=greenhouseDriverConductors.indexOf(conductor);return new Vector3(origin[0]-4.2-greenhouseDriverPlugWithdrawal(phase),origin[1]+4.65,origin[2]-6.89-index*2);}
function route(channel:GreenhouseDriverChannel,conductor:GreenhouseDriverConductor,plug:number,endPhase:number,height:number){
 const a=greenhouseDriverHarnessSource(channel,conductor,plug),dest=greenhouseDriverDestination(channel,conductor),b=new Vector3(dest.at[0],dest.tip+14+greenhouseSoilWithdrawal(endPhase),dest.at[2]),exit=a.clone().add(new Vector3(-2,0,0)),corner=a.clone().add(new Vector3(-4,6,(1-greenhouseDriverConductors.indexOf(conductor))*4)),up=corner.clone().add(new Vector3(0,6,0)),top=b.clone().add(new Vector3(0,4,0)),path=new CurvePath<Vector3>();
 path.add(new LineCurve3(a,exit));path.add(new CubicBezierCurve3(exit,exit.clone().add(new Vector3(-2,0,0)),corner.clone().add(new Vector3(0,-2,0)),corner));path.add(new LineCurve3(corner,up));
 path.add(new CubicBezierCurve3(up,new Vector3(up.x,height,up.z),new Vector3(b.x+dressing[channel][conductor].x,height,b.z+dressing[channel][conductor].z),top));path.add(new LineCurve3(top,b));path.arcLengthDivisions=1600;path.updateArcLengths();return path;
}
const dressing={"pump":{"ground":{"x":25,"z":0,"extra":60},"vin":{"x":25,"z":0,"extra":100},"signal":{"x":15,"z":0,"extra":60}},"fan":{"ground":{"x":-25,"z":0,"extra":20},"vin":{"x":20,"z":0,"extra":20},"signal":{"x":0,"z":0,"extra":20}}};
const lengths=new Map<string,number>();
export function greenhouseDriverHarnessLength(channel:GreenhouseDriverChannel,conductor:GreenhouseDriverConductor){const key=channel+'-'+conductor;let length=lengths.get(key);if(length!==undefined)return length;const dest=greenhouseDriverDestination(channel,conductor),height=Math.max(greenhouseDriverHarnessOrigin(channel)[1]+24,dest.tip+30);length=Math.ceil(Math.max(...[[0,0],[0,1],[1,0],[1,1]].map(([a,b])=>route(channel,conductor,a,b,height).getLength()))/10)*10+dressing[channel][conductor].extra;lengths.set(key,length);return length;}
export function greenhouseDriverHarnessLead(channel:GreenhouseDriverChannel,conductor:GreenhouseDriverConductor,state:GreenhouseDriverHarnessState){const s=state[channel],dest=greenhouseDriverDestination(channel,conductor),length=greenhouseDriverHarnessLength(channel,conductor);let lo=Math.max(greenhouseDriverHarnessOrigin(channel)[1]+17,dest.tip+18+greenhouseSoilWithdrawal(s.ends[conductor])),hi=260;if(route(channel,conductor,s.plug,s.ends[conductor],lo).getLength()>length)throw new RangeError('Driver harness cannot reach');for(let i=0;i<34;i++){const mid=(lo+hi)/2;if(route(channel,conductor,s.plug,s.ends[conductor],mid).getLength()<length)lo=mid;else hi=mid;}return route(channel,conductor,s.plug,s.ends[conductor],(lo+hi)/2);}
export function greenhouseDriverHarnessContacts(state:GreenhouseDriverHarnessState){return (['pump','fan'] as const).flatMap(channel=>greenhouseDriverConductors.map(conductor=>{const s=state[channel],withdraw=greenhouseDriverPlugWithdrawal(s.plug);return{channel,conductor,wire:channel+'-'+(conductor==='ground'?'ground':conductor==='vin'?'vin':'signal'),plugOverlap:Math.max(0,Math.min(7.1855,5.9-withdraw)-Math.max(2.8855,2.9-withdraw)),endOverlap:Math.max(0,(conductor==='signal'?6.3:3)-greenhouseSoilWithdrawal(s.ends[conductor])),seated:s.plug===1&&s.ends[conductor]===1};}));}
export const greenhouseDriverHarnessParts:readonly GreenhousePart[]=(['pump','fan'] as const).flatMap(channel=>[
 {id:'greenhouse-'+channel+'-input-plug',label:(channel==='pump'?'Pump':'Fan')+' · keyed STEMMA input housing',description:'Fit this prepared three-position connector straight into its own MOSFET driver with both sources OFF. All three contacts move with the housing; the output terminal is a separate connector.'},
 {id:'greenhouse-'+channel+'-input-key',label:(channel==='pump'?'Pump':'Fan')+' · input orientation rib',description:'Align the upper rib with the driver input. Do not reverse GND, V+ and SIG or substitute the output connector.'},
 ...greenhouseDriverConductors.flatMap(conductor=>{const dest=greenhouseDriverDestination(channel,conductor),prefix='greenhouse-'+channel+'-input-'+conductor,why=conductor==='ground'?'Shares the independent load return and Uno signal reference.':conductor==='vin'?'Carries the independent 5 V load supply, never the Uno sensor supply.':'Carries the Uno command only; it does not supply motor current.';return[
 {id:prefix+'-contact',label:channel+' · '+conductor+' spring contact',description:'The two spring jaws grip this driver input pin. Its crimp joins only this conductor. '+why},
 {id:prefix+'-lead',label:channel+' · '+conductor+' lead · '+greenhouseDriverHarnessLength(channel,conductor)+' mm',description:'Prepared constant-length insulated lead from the keyed input to '+dest.label+'. '+why},
 {id:prefix+'-end',label:dest.label+' · '+channel+' '+conductor,description:'Fit this male pin into '+dest.label+' with both sources OFF. Hold its hollow plastic grip, not the wire. '+why},
 ];}),
]);
