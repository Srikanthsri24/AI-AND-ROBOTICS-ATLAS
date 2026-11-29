import {CurvePath,CubicBezierCurve3,LineCurve3,Vector3} from 'three';
import {greenhouseBench as bench} from './greenhouse-bench-layout';
import {greenhouseShieldContact,type GreenhousePart} from './greenhouse-ethernet';
import {carMiniHole} from './bluetooth-mini-breadboard';
import {greenhouseSoilWithdrawal} from './greenhouse-soil-harness';
import type {GreenhousePoint} from './greenhouse-plumbing';
import type {GreenhouseWireId} from './greenhouse-circuit';
type End={at:GreenhousePoint;tip:number;label:string};
export const greenhouseReferenceEndLabel=(end:End)=>end.label.startsWith('Shield')?end.label:'Breadboard '+end.label;
const shield=(name:string):End=>{const at=greenhouseShieldContact(name).map((v,i)=>v+bench.shield[i]) as [number,number,number];return {at,tip:at[1]-5.1,label:'Shield '+name};};
const board=(column:number,row:number):End=>{const at=carMiniHole(column-1,-1,row).map((v,i)=>v*50+bench.breadboard[i]) as [number,number,number];return {at,tip:at[1]-6,label:String.fromCharCode(65+row)+column};};
/** Separate five-contact clips, matching greenhouse-circuit's logical nodes.
 * Standard male pins have 8 mm exposed metal and a 6 mm hollow grip. */
export const greenhouseReferenceJumpers=[
 {id:'logic-5v',color:'#cd5367',ends:[shield('5V'),board(3,4)],nodes:['shield.5V','logic5.1'],why:'Powers the soil and temperature sensors from the Uno. This strip never connects to the independent motor supply.'},
 {id:'logic-ground',color:'#334453',ends:[shield('GND-P1'),board(6,4)],nodes:['shield.GND','logicGnd.1'],why:'Gives both analog sensors the same reference as the Uno analog inputs. A signal without this return cannot be read reliably.'},
 {id:'common-ground',color:'#52505e',ends:[board(6,3),board(13,3)],nodes:['logicGnd.4','loadGnd.4'],why:'Joins the two negative references so D5 and D6 commands have meaning at the load drivers. It does not join the two positive supplies.'},
] as const satisfies readonly {id:GreenhouseWireId;color:string;ends:readonly[End,End];nodes:readonly[string,string];why:string}[];
export type GreenhouseReferenceId=typeof greenhouseReferenceJumpers[number]['id'];
export type GreenhouseReferenceState=Readonly<Record<GreenhouseReferenceId,readonly[number,number]>>;
export function greenhouseReferencePose(cursor:number):GreenhouseReferenceState{
 if(!Number.isFinite(cursor)||cursor<0||cursor>6)throw new RangeError('Invalid reference-wiring progress');
 const phase=(i:number)=>Math.max(0,Math.min(1,cursor-i));
 return {'logic-5v':[phase(0),phase(1)],'logic-ground':[phase(2),phase(3)],'common-ground':[phase(4),phase(5)]};
}
function branch(jumper:typeof greenhouseReferenceJumpers[number],phase:readonly[number,number],height:number){
 const ends=jumper.ends.map((end,i)=>new Vector3(end.at[0],end.tip+14+greenhouseSoilWithdrawal(phase[i]),end.at[2]));
 const [a,b]=ends,upA=a.clone().add(new Vector3(0,4,0)),upB=b.clone().add(new Vector3(0,4,0)),path=new CurvePath<Vector3>();
 path.add(new LineCurve3(a,upA));
 path.add(new CubicBezierCurve3(upA,new Vector3(a.x,height,a.z+(jumper.id==='common-ground'?20:0)),new Vector3(b.x+(jumper.id==='common-ground'?0:30),height,b.z+(jumper.id==='common-ground'?20:0)),upB));
 path.add(new LineCurve3(upB,b));
 path.arcLengthDivisions=1600;path.updateArcLengths();return path;
}
const lengths=new Map<GreenhouseReferenceId,number>();
export function greenhouseReferenceLength(id:GreenhouseReferenceId){
 let length=lengths.get(id);if(length!==undefined)return length;
 const j=greenhouseReferenceJumpers.find(j=>j.id===id);if(!j)throw new RangeError('Unknown reference jumper');
 const top=Math.max(...j.ends.map(e=>e.tip+30));
 length=Math.ceil(Math.max(...[[0,0],[0,1],[1,0],[1,1]].map(p=>branch(j,p as [number,number],top).getLength()))/10)*10+20;
 lengths.set(id,length);return length;
}
export function greenhouseReferenceLead(id:GreenhouseReferenceId,state:GreenhouseReferenceState){
 const j=greenhouseReferenceJumpers.find(j=>j.id===id);if(!j)throw new RangeError('Unknown reference jumper');
 const phase=state[id],length=greenhouseReferenceLength(id);let lo=Math.max(...j.ends.map((e,i)=>e.tip+18+greenhouseSoilWithdrawal(phase[i]))),hi=220;
 if(branch(j,phase,lo).getLength()>length)throw new RangeError('Reference lead cannot reach');
 for(let i=0;i<34;i++){const mid=(lo+hi)/2;if(branch(j,phase,mid).getLength()<length)lo=mid;else hi=mid;}
 return branch(j,phase,(lo+hi)/2);
}
export function greenhouseReferenceContacts(state:GreenhouseReferenceState){return greenhouseReferenceJumpers.map(j=>({wire:j.id,ends:j.ends.map((end,i)=>({label:end.label,overlap:Math.max(0,(end.label.startsWith('Shield')?6.3:3)-greenhouseSoilWithdrawal(state[j.id][i]))})),seated:state[j.id].every(p=>p===1)}));}
export const greenhouseReferenceParts:readonly GreenhousePart[]=greenhouseReferenceJumpers.flatMap(j=>[
 {id:'greenhouse-reference-'+j.id,label:j.id==='logic-5v'?'Sensor 5 V supply jumper':j.id==='logic-ground'?'Sensor ground-reference jumper':'Shared negative-reference jumper',description:j.why+' Prepared '+greenhouseReferenceLength(j.id)+' mm conductor; fit both ends with USB and load power disconnected.'},
 ...j.ends.map((end,i)=>({id:'greenhouse-reference-'+j.id+'-end-'+i,label:greenhouseReferenceEndLabel(end)+' · '+(j.id==='logic-5v'?'sensor supply':j.id==='logic-ground'?'sensor return':'common reference'),description:'Insert the metal pin straight into '+greenhouseReferenceEndLabel(end)+'. Hold the plastic grip, keep the neighbouring contacts separate and leave both sources OFF. '+j.why})),
]);
