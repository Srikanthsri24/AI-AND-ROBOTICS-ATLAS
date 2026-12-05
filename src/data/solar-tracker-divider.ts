import {Vector3,QuadraticBezierCurve3} from 'three';
import {classHole,classHoleName,classTieNet,classRails} from './classroom-circuit';
import {trackerHeadCells} from './solar-tracker-head';
import type {TrackerPoint as Point} from './solar-tracker-mechanics';
export const trackerDividerOrigin:Point=[95,0,0];
export const trackerDividerChannels=trackerHeadCells.map((c,i)=>{
  const column=[3,10,17,24][i],slot=[2,8,14,20][i];
  return{...c,column,slot,resistorId:'tracker-divider-'+c.key,wireId:'tracker-return-'+c.key,
    headHole:classHoleName(column,-1,1),adcHole:classHoleName(column,-1,4),
    resistorHoles:[classHoleName(column,-1,3),classHoleName(column,1,1)],
    returnHole:classHoleName(column,1,4)};
});
export const trackerDividerTies=[{column:0,bank:-1 as const},...trackerDividerChannels.flatMap(c=>[{column:c.column,bank:-1 as const},{column:c.column,bank:1 as const}])];
export const trackerDividerTieId=(column:number,bank:-1|1)=>'tracker-bb-tie-'+(bank<0?'upper':'lower')+'-'+(column+1);
export function trackerDividerHole(hole:string):Point{
  const m=/^([A-J])(\d+)$/.exec(hole);if(!m)throw new RangeError('Unknown tracker breadboard hole');const row='ABCDEFGHIJ'.indexOf(m[1]);return classHole(+m[2]-1,row<5?-1:1,row%5);
}
export function trackerDividerRail(slot:number):Point{
  if(!Number.isInteger(slot)||slot<0||slot>=25)throw new RangeError('Unknown tracker return-rail hole');
  return[-35.56+(slot+Math.floor(slot/5))*2.54,10,24];
}
export type TrackerDividerPose={resistors:number[];ends:[number,number][]};
export type TrackerDividerAssembly={completed:number;action:null|{direction:1|-1;elapsed:number};paused:boolean};
export const trackerDividerSteps=[
  ...trackerDividerChannels.map(c=>({id:c.resistorId,label:`Fit ${c.key} 10 kΩ resistor`,why:`Seat its two bare leads in ${c.resistorHoles.join(' and ')}. The centre trench keeps these two strips separate; the resistor bridges them with 10 kΩ.`,kind:'resistor' as const,channel:trackerDividerChannels.indexOf(c),end:0 as const})),
  ...trackerDividerChannels.flatMap((c,channel)=>([0,1] as const).map(end=>({id:c.wireId+(end===0?'-tie-end':'-rail-end'),label:`Seat ${c.key} return · ${end===0?c.returnHole:'GND rail'}`,why:end===0?`Seat this bare tip in ${c.returnHole}, on the same lower strip as ${c.resistorHoles[1]}. The other end still needs its own rail connection.`:'Seat the other tip in the front return rail. This rail remains unpowered until the later Uno GND connection is fitted.',kind:'end' as const,channel,end}))),
];
export function trackerDividerInitial(completed=0):TrackerDividerAssembly{
  if(!Number.isInteger(completed)||completed<0||completed>12)throw new RangeError('Unknown divider assembly checkpoint');
  return{completed,action:null,paused:false};
}
export function trackerDividerStart(s:TrackerDividerAssembly,direction:1|-1):TrackerDividerAssembly{
  return s.action||direction===1&&s.completed===12||direction===-1&&s.completed===0?s:{...s,action:{direction,elapsed:0},paused:false};
}
export function trackerDividerAdvance(s:TrackerDividerAssembly,ms:number):TrackerDividerAssembly{
  if(!Number.isFinite(ms)||ms<0||ms>100)throw new RangeError('Use a bounded divider animation frame');
  if(!s.action||s.paused)return s;const elapsed=Math.min(900,s.action.elapsed+ms);
  return elapsed===900?{completed:s.completed+s.action.direction,action:null,paused:false}:{...s,action:{...s.action,elapsed}};
}
export function trackerDividerPose(s:TrackerDividerAssembly):TrackerDividerPose{
  const p:TrackerDividerPose={resistors:[10,10,10,10],ends:[[6,6],[6,6],[6,6],[6,6]]};
  const assign=(index:number,fit:number)=>{const step=trackerDividerSteps[index];if(step.kind==='resistor')p.resistors[step.channel]=10*(1-fit);else p.ends[step.channel][step.end]=6*(1-fit);};
  for(let i=0;i<s.completed;i++)assign(i,1);
  if(s.action){const t=s.action.elapsed/900,e=t*t*(3-2*t);assign(s.completed-(s.action.direction===-1?1:0),s.action.direction===1?e:1-e);}
  return p;
}
export function trackerDividerContact(lift:number){return Number.isFinite(lift)&&lift>=0&&6+lift<8.5;}
export function trackerDividerVisible(s:TrackerDividerAssembly){const active=s.action?s.completed-(s.action.direction===-1?1:0):-1;return new Set(trackerDividerSteps.filter((_,i)=>i<s.completed||i===active).map(step=>step.kind==='resistor'?step.id:trackerDividerChannels[step.channel].wireId));}
export function trackerDividerPaths(p:TrackerDividerPose){return trackerDividerChannels.map((c,i)=>{
  const resistor=trackerDividerContact(p.resistors[i]),tie=trackerDividerContact(p.ends[i][0]),rail=trackerDividerContact(p.ends[i][1]);
  return{key:c.key,resistor,tie,rail,ohmsToReturnBus:resistor&&tie&&rail?10000:Infinity};
});}
/** Neither the head source nor Uno GND is fitted in this passive subassembly. */
export function trackerDividerResistance(p:TrackerDividerPose,a:string,b:string){
  const node=(s:string)=>s==='return-rail'?'return-rail':'bb:'+classTieNet(s),start=node(a),end=node(b),edges:[string,string,number][]=[];
  trackerDividerChannels.forEach((c,i)=>{if(trackerDividerContact(p.resistors[i]))edges.push([node(c.resistorHoles[0]),node(c.resistorHoles[1]),10000]);if(p.ends[i].every(trackerDividerContact))edges.push([node(c.returnHole),'return-rail',0]);});
  const distances=new Map([[start,0]]),visited=new Set<string>();while(true){let current:string|undefined,best=Infinity;for(const[k,d]of distances)if(!visited.has(k)&&d<best){current=k;best=d;}if(current===undefined)return Infinity;if(current===end)return best;visited.add(current);for(const[x,y,r]of edges){const next=x===current?y:y===current?x:null;if(next&&best+r<(distances.get(next)??Infinity))distances.set(next,best+r);}}
}
/** Insulated span; the two bare tails each add 5.2 mm. */
export const trackerGroundWireLength=35;
export function trackerGroundCurve(channel:number,lifts:readonly[number,number]){
  const c=trackerDividerChannels[channel];if(!c||lifts.some(n=>!Number.isFinite(n)||n<0||n>6))throw new RangeError('Unknown tracker ground-wire pose');
  const a=trackerDividerHole(c.returnHole),b=trackerDividerRail(c.slot),start=new Vector3(a[0],11.2+lifts[0],a[2]),end=new Vector3(b[0],11.2+lifts[1],b[2]),mid=start.clone().add(end).multiplyScalar(.5);let low=0,high=30;
  const curve=(h:number)=>new QuadraticBezierCurve3(start,mid.clone().add(new Vector3(0,2*h,0)),end);
  const horizontal=Math.hypot(end.x-start.x,end.z-start.z),dy=end.y-start.y,primitive=(u:number)=>.5*(u*Math.hypot(horizontal,u)+horizontal*horizontal*Math.asinh(u/horizontal));
  const length=(h:number)=>h<1e-9?Math.hypot(horizontal,dy):(primitive(dy+4*h)-primitive(dy-4*h))/(8*h);
  for(let n=0;n<40;n++){const h=(low+high)/2;if(length(h)<trackerGroundWireLength)low=h;else high=h;}
  return curve((low+high)/2);
}
export const trackerDividerParts=[
  {id:'tracker-bb-shell',name:'400-contact breadboard',why:'Thirty columns have separate upper and lower five-hole strips. The centre trench separates the two resistor leads. Printed red and blue lines do not supply power.'},
  ...trackerDividerTies.map(t=>{const channel=trackerDividerChannels.find(c=>c.column===t.column);return{id:trackerDividerTieId(t.column,t.bank),name:(t.bank<0?'A–E':'F–J')+(t.column+1)+' contact strip',why:!channel?'B1 will receive the head 5 V lead; E1 will receive Uno 5 V. These five holes share only this one unpowered strip.':t.bank<0?`${channel.headHole} receives ${channel.key}; ${channel.adcHole} goes to ${channel.pin}; ${channel.resistorHoles[0]} holds the resistor. These different holes share one metal strip.`:`The resistor in ${channel.resistorHoles[1]} and the return wire in ${channel.returnHole} share this strip. Its connection to the return rail depends on both actual wire tips being seated.`};}),
  {id:'tracker-bb-unused',name:'Unused independent strips',why:'The remaining metal strips are grouped for inspection. Each five-hole strip is still separate; this highlight does not connect neighbouring columns.'},
  ...classRails.map(r=>({id:'tracker-bb-rail-'+r.key,name:r.key+' rail',why:r.key==='front-ground'?'The four return jumpers join this metal rail. A later Uno GND lead will establish the circuit reference; this subassembly is unpowered.':'This separate 25-contact rail is unused here. Its colour stripe does not connect it to another rail, to 5 V or to ground.'})),
  ...trackerDividerChannels.flatMap(c=>[
    {id:c.resistorId,name:c.key+' 10 kΩ resistor',why:`Brown, black, orange and gold identify 10 kΩ ±5%. The leads enter ${c.resistorHoles.join(' and ')} across the trench; the finite resistance makes the lower divider leg for ${c.pin}.`},
    {id:c.wireId,name:c.key+' return-wire jacket',why:'This prepared wire has a 35 mm insulated span and two bare tails. It joins one lower strip to the front return bus. Its shape changes while either tip moves, retaining its authored length.'},
    {id:c.wireId+'-tie-end',name:c.key+' bare tip · '+c.returnHole,why:`This copper tip enters ${c.returnHole} and overlaps the real spring contact below the opening. Its insulation stays above the plastic; an unseated tip does not complete the return.`},
    {id:c.wireId+'-rail-end',name:c.key+' bare tip · return rail',why:'This second copper tip needs its own seating action. The return path opens when either end leaves the spring contact, even if the other end is still fitted.'},
  ]),
];

export function trackerDividerAvailable(s:TrackerDividerAssembly){const visible=trackerDividerVisible(s);return trackerDividerParts.filter(p=>p.id.startsWith('tracker-bb-')||visible.has(p.id)||trackerDividerChannels.some(c=>visible.has(c.wireId)&&p.id.startsWith(c.wireId)));}
