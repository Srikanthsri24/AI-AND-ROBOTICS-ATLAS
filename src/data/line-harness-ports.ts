import {roomUnoSocket,roomUnoAt} from './room-uno-layout';
import {lineChassis} from './line-chassis-layout';
import {lineQtrPads} from './line-qtr-layout';
import {lineQtrConnectorDimensions as Q} from './line-qtr-connectors';
import {lineDriverPin,lineDriverAt,lineDriverDimensions as D} from './line-driver-layout';
import {lineBreadboardWorld} from './line-breadboard-layout';
import {lineWheelBattery,lineBatteryWorld} from './line-power-layout';
import {lineCircuitPorts,lineReferenceLeads} from './line-workshop-circuit';

type P=readonly[number,number,number];
export type LineHarnessPort={
 node:string;location:'uno'|'breadboard'|'sensor'|'driver'|'pack'|'motor';
 family:'male'|'female'|'prepared';fixedOwner:string;fixedMeshes?:string[];instanceIds?:number[];
 axis:[number,number,number];reference:[number,number,number];
 /** Male: pin tip. Female: socket mouth. Prepared: fixed solder/core joint.
  * These are construction coordinates, not evidence of electrical continuity.
  * Admission must use the real metal meshes and seating stops. */
 connector:[number,number,number];jacket:[number,number,number];
 fixedPinTip?:[number,number,number];
};
const add=(p:P,axis:P,d:number):[number,number,number]=>[p[0]+axis[0]*d,p[1]+axis[1]*d,p[2]+axis[2]*d];
const y:P=[0,1,0];
export const lineHarnessReferenceNodes=[...new Set(lineReferenceLeads.flatMap(w=>[w.from,w.to]))];

/** Source-layout/contact transforms in the assembled robot construction frame.
 * The earlier intact-lead study places its Uno lower; never reuse those world
 * coordinates on this chassis. A moving rover applies its body transform once
 * above both fixed hardware and these connector coordinates. Removable ends withdraw along their own axes.
 * Factory joins are fixed and cannot be "unplugged" as if they were sockets. */
export function lineHarnessPort(node:string,withdrawal=0):LineHarnessPort{
 if(!lineCircuitPorts.has(node))throw new RangeError('Unknown line-follower circuit contact '+node);
 if(!Number.isFinite(withdrawal)||withdrawal<0||withdrawal>12)throw new RangeError('Removable fitting travel is 0–12 mm.');
 if(node.startsWith('uno:')){
  const name=node.slice(4),q=roomUnoSocket(name),entry=q.entry.map((v,i)=>v-roomUnoAt[i]+lineChassis.uno[i])as[number,number,number],tip=add(entry,y,-4.1+withdrawal),id='room-uno-socket-'+name;
  return{node,location:'uno',family:'male',fixedOwner:id,fixedMeshes:[id+'-leaf--1',id+'-leaf-1'],axis:[...y],reference:entry,connector:tip,jacket:add(tip,y,13)};
 }
 if(node.startsWith('bb:')){
  const match=/^bb:(\d+):([A-J])$/.exec(node);if(!match)throw new RangeError('Unknown breadboard contact '+node);
  const column=Number(match[1])-1,letter=match[2].charCodeAt(0)-65,bank=letter<5?-1:1,row=letter%5,entry=lineBreadboardWorld(column,bank,row),tip=add(entry,y,-4.1+withdrawal),id=`lf-bb-tie-${column+1}-${bank<0?'ae':'fj'}`;
  return{node,location:'breadboard',family:'male',fixedOwner:id,fixedMeshes:[id+'-leaves'],instanceIds:[row*2,row*2+1],axis:[...y],reference:entry,connector:tip,jacket:add(tip,y,13)};
 }
 if(node.startsWith('driver:')){
  const name=node.slice(7),pin=lineDriverPin(name),mouth:[number,number,number]=[pin.tip[0],lineDriverAt[1]+D.headerBottom+D.headerHeight+.075+withdrawal,pin.tip[2]];
  return{node,location:'driver',family:'female',fixedOwner:'lf-driver-pin-'+name,axis:[...y],reference:[pin.tip[0],lineDriverAt[1]+D.headerBottom+D.headerHeight,pin.tip[2]],connector:mouth,jacket:add(mouth,y,Q.socketDepth+1),fixedPinTip:[...pin.tip]};
 }
 if(node.startsWith('sensor:')){
  const name=node.slice(7),key=({GND:'gnd',VCC:'vcc',OUT1:'out-1',OUT3:'out-3',OUT5:'out-5'}as Record<string,string>)[name],pad=lineQtrPads.find(p=>p.id===key);
  if(!pad)throw new RangeError('No populated sensor header contact '+node);
  const mouth:[number,number,number]=[lineChassis.sensor[0]+pad.x,lineChassis.sensor[1]-Q.socketMouth+withdrawal,lineChassis.sensor[2]+pad.y];
  return{node,location:'sensor',family:'female',fixedOwner:'lf-qtr-header-pin-'+key,axis:[...y],reference:[mouth[0],lineChassis.sensor[1]-Q.bodyFront+Q.bodyDepth,mouth[2]],connector:mouth,jacket:add(mouth,y,Q.socketDepth+1),fixedPinTip:[mouth[0],lineChassis.sensor[1]-Q.pinTip,mouth[2]]};
 }
 if(withdrawal!==0)throw new RangeError('A prepared factory joint cannot be unplugged.');
 if(node.startsWith('pack:')){
  const positive=node==='pack:+',reference=lineBatteryWorld([-29.25,8.7,lineWheelBattery.rows[positive?3:0]]),axis:[number,number,number]=[0,0,1];
  return{node,location:'pack',family:'prepared',fixedOwner:'lf-wheel-battery-'+(positive?'positive':'negative'),axis,reference,connector:[...reference],jacket:add(reference,axis,4)};
 }
 const match=/^motor:(left|right):([+-])$/.exec(node);if(!match)throw new RangeError('No modeled contact '+node);
 const left=match[1]==='left',positive=match[2]==='+',reference:[number,number,number]=[(left?-1:1)*lineChassis.motorX+(positive?-3.5:3.5),lineChassis.motorY,-50.75],axis:[number,number,number]=[0,0,-1];
 return{node,location:'motor',family:'prepared',fixedOwner:`lf-drive-${left?'left':'right'}-${positive?'positive':'negative'}`,axis,reference,connector:[...reference],jacket:add(reference,axis,4)};
}

/** Nominal spring-side clearance for the actual tapered 0.64 mm male pin.
 * The native fit check still has to compare rendered metal faces; this helper
 * spreads the leaves rather than drawing a rigid pin through the unloaded gap. */
export function lineHarnessSpringHalf(node:string,withdrawal:number|null){
 const p=lineHarnessPort(node,withdrawal??12);
 if(p.family!=='male')throw new RangeError('Only a male-pin socket has this spring model.');
 const empty=p.location==='uno'?.275:.22,top=p.reference[1]-(p.location==='uno'?2.3:3),depth=Math.max(0,Math.min(.5,top-p.connector[1])),tip=.22/Math.SQRT2;
 return Math.max(empty,tip+(.32-tip)*depth/.5);
}
