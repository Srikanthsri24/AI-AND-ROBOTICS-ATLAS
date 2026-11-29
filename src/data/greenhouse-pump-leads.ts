import {CurvePath,CubicBezierCurve3,LineCurve3,Vector3} from 'three';
import {greenhousePlumbing} from './greenhouse-plumbing';
import {greenhouseBench} from './greenhouse-bench-layout';
import {greenhouseSoilWithdrawal} from './greenhouse-soil-harness';
import type {GreenhousePart} from './greenhouse-ethernet';
export const greenhousePumpPolarities=['positive','negative'] as const;
export type GreenhousePumpPolarity=typeof greenhousePumpPolarities[number];
export type GreenhousePumpLeadState=Readonly<Record<GreenhousePumpPolarity,readonly[number,number]>>;
export function greenhousePumpLeadPose(cursor:number):GreenhousePumpLeadState{if(!Number.isFinite(cursor)||cursor<0||cursor>4)throw new RangeError('Invalid pump-output fitting progress');const phase=(n:number)=>Math.max(0,Math.min(1,cursor-n));return {positive:[phase(0),phase(1)],negative:[phase(2),phase(3)]};}
export function greenhousePumpClampPress(state:GreenhousePumpLeadState){const press=(p:GreenhousePumpPolarity)=>{const [source,end]=state[p];if(source!==1)return 0;const t=Math.max(0,Math.min(1,end/.1,(1-end)/.1));return t*t*(3-2*t);};return {positive:press('positive'),negative:press('negative')};}
export function greenhousePumpTerminal(polarity:GreenhousePumpPolarity){return new Vector3(greenhousePlumbing.pump[0]+(polarity==='positive'?7:-7),greenhousePlumbing.pump[1],greenhousePlumbing.pump[2]-62);}
export function greenhousePumpOutput(polarity:GreenhousePumpPolarity){const b=greenhouseBench.pumpDriver;return new Vector3(b[0]+25,b[1]+3.91,b[2]-8.89+(polarity==='positive'?2:-2));}
function route(polarity:GreenhousePumpPolarity,phases:readonly[number,number],height:number){
 const a=greenhousePumpTerminal(polarity).add(new Vector3(0,0,-7-greenhouseSoilWithdrawal(phases[0]))),b=greenhousePumpOutput(polarity).add(new Vector3(greenhouseSoilWithdrawal(phases[1])*2/3,0,0)),rear=a.clone().add(new Vector3(0,0,-5)),approach=b.clone().add(new Vector3(.5,0,0)),swing=b.clone().add(new Vector3(1,8,-4)),middle=new Vector3((a.x+b.x)/2,height,(rear.z+b.z)/2+dressing[polarity].z),path=new CurvePath<Vector3>();
 path.add(new LineCurve3(a,rear));path.add(new CubicBezierCurve3(rear,rear.clone().add(new Vector3(0,0,-15)),middle.clone().add(new Vector3(40,0,0)),middle));path.add(new CubicBezierCurve3(middle,middle.clone().add(new Vector3(-dressing[polarity].handle,0,0)),swing.clone().add(new Vector3(0,10,0)),swing));path.add(new CubicBezierCurve3(swing,swing.clone().add(new Vector3(0,-4,0)),approach.clone().add(new Vector3(2,0,0)),approach));path.add(new LineCurve3(approach,b));path.arcLengthDivisions=1800;path.updateArcLengths();return path;
}
const dressing={"positive":{"handle":200,"z":-20,"extra":20},"negative":{"handle":200,"z":-20,"extra":20}};
const lengths=new Map<GreenhousePumpPolarity,number>();
export function greenhousePumpLeadLength(polarity:GreenhousePumpPolarity){let length=lengths.get(polarity);if(length!==undefined)return length;length=Math.ceil(Math.max(...[[0,0],[0,1],[1,0],[1,1]].map(p=>route(polarity,p as [number,number],120).getLength()))/10)*10+dressing[polarity].extra;lengths.set(polarity,length);return length;}
export function greenhousePumpLead(polarity:GreenhousePumpPolarity,state:GreenhousePumpLeadState){const length=greenhousePumpLeadLength(polarity);let lo=115,hi=350;if(route(polarity,state[polarity],lo).getLength()>length)throw new RangeError('Pump lead cannot reach');for(let i=0;i<35;i++){const mid=(lo+hi)/2;if(route(polarity,state[polarity],mid).getLength()<length)lo=mid;else hi=mid;}return route(polarity,state[polarity],(lo+hi)/2);}
export const greenhousePumpLeadParts:readonly GreenhousePart[]=greenhousePumpPolarities.flatMap(p=>{const prefix='greenhouse-pump-output-'+p,label=p==='positive'?'Positive':'Switched return';return[
 {id:prefix+'-jacket',label:label+' pump lead · '+greenhousePumpLeadLength(p)+' mm',description:'A prepared constant-length conductor connects the pump motor tab to its own driver '+(p==='positive'?'OUT+':'OUT−')+'. Motor current comes from the independent load supply, never D5.'},
 {id:prefix+'-receptacle',label:label+' · insulated motor-tab receptacle',description:'With both sources OFF, slide this prepared female terminal straight over the matching pump tab. Hold the insulating body rather than pulling the wire. Its open metal channel fits the flat tab.'},
 {id:prefix+'-contact',label:label+' · motor-tab spring leaves',description:'Two separate spring leaves grip the upper and lower faces of the motor tab. The rear bridge joins only this copper conductor; it stays separate from the other motor terminal.'},
 {id:prefix+'-bare',label:label+' · driver stripped copper end',description:'Hold the driver release tab, insert only this stripped copper section into '+(p==='positive'?'OUT+':'OUT−')+' and release the clamp. Keep insulation outside the metal grip and both sources disconnected.'},
 {id:prefix+'-spring',label:label+' · driver retaining spring',description:'The spring leaf presses the stripped copper against the driver lower contact. It belongs to this output, not the neighbouring terminal or the three-wire input.'},
 ];});
