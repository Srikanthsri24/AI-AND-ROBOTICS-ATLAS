import{Vector3}from'three';
import{blePadControls,blePadPinPoint,type BlePadPoint}from'./ble-pad-layout';
import devkit from'./esp32-devkitc-v4-layout.json';
import{lineBreadboardHole}from'./line-breadboard-layout';
import type{LineHarnessPort}from'./line-harness-ports';
import{mimicCableCurve}from'./mimic-cable-curve';
export type BlePadPort=Omit<LineHarnessPort,'location'>&{location:'controller'|'breadboard'};
const keyOf=(id:string)=>blePadControls.find(c=>c.id===id)!.key;
export function blePadNodeLabel(node:string){if(node==='ground')return'ESP32 J3.1 · GND';if(node.startsWith('gpio:'))return'ESP32 GPIO'+node.slice(5)+' (IO'+node.slice(5)+')';const[id,hole]=node.split(':');return keyOf(id)+' mini-board · '+hole;}
const groundOrder=['up','left','down','right','a','b'];
const colors=['#3f9695','#bd9160','#9573b2','#5f8dbc','#4b9c7c','#b36e8e'];
export const blePadWires=[
 ...blePadControls.map((c,i)=>({id:'signal-'+c.id,from:'gpio:'+c.pin,to:c.id+':C11',label:`GPIO${c.pin} → ${c.key} C11`,color:colors[i],why:`${c.key} uses its own GPIO lead. C11 shares a five-hole tie with switch leg E11; the opposite switch bank returns to ground.`,lane:73+(devkit.headers.find(h=>h.name==='IO'+c.pin)!.pad-7)*4,kind:'signal' as const})),
 ...groundOrder.map((id,i)=>({id:'ground-'+id,from:i?groundOrder[i-1]+':I11':'ground',to:id+':H11',label:i?`${keyOf(groundOrder[i-1])} I11 → ${keyOf(id)} H11`:'ESP32 GND → Up H11',color:'#485367',why:i?`This jumper carries ground from ${keyOf(groundOrder[i-1])} I11 to ${keyOf(id)} H11 using separate holes on a common tie. Removing it isolates ${groundOrder.slice(i).map(keyOf).join(', ')} from the return chain.`:'One ground socket supplies the return chain. Each switch has distinct incoming and outgoing holes on its F–J column11 tie.',lane:30,kind:'ground' as const})),
].map((w,index)=>({...w,index,nodes:[w.from,w.to]as const,radius:.45}));
export const blePadNodes=[...new Set(blePadWires.flatMap(w=>[w.from,w.to]))];
export const blePadEndId=(node:string)=>'bp-end-'+blePadNodes.indexOf(node);
export function blePadPort(node:string,withdrawal=0):BlePadPort{
 if(!blePadNodes.includes(node)||!Number.isFinite(withdrawal)||withdrawal<0||withdrawal>8)throw new RangeError('Unknown gamepad contact or travel outside0–8mm.');
 if(node==='ground'||node.startsWith('gpio:')){const h=node==='ground'?devkit.headers.find(h=>h.row==='J3'&&h.pad===1)!:devkit.headers.find(h=>h.name==='IO'+node.slice(5))!,tip=blePadPinPoint(h.row as'J2'|'J3',h.pad),mouth:BlePadPoint=[tip[0],21.375+withdrawal,tip[2]];return{node,location:'controller',family:'female',fixedOwner:`esp-pin-${h.row}-${h.pad}`,axis:[0,1,0],reference:[tip[0],21.3,tip[2]],connector:mouth,jacket:[mouth[0],mouth[1]+9.4,mouth[2]],fixedPinTip:tip};}
 const[id,hole]=node.split(':'),c=blePadControls.find(c=>c.id===id)!;const bank=hole==='C11'?-1:1,row=hole==='I11'?3:2,entry=lineBreadboardHole(10,bank,row).map((v,i)=>v+c.at[i])as BlePadPoint,tip:BlePadPoint=[entry[0],entry[1]-4.1+withdrawal,entry[2]];
 return{node,location:'breadboard',family:'male',fixedOwner:`bp-${id}/lf-bb-tie-11-${bank<0?'ae':'fj'}`,fixedMeshes:[`lf-bb-tie-11-${bank<0?'ae':'fj'}-leaves`],instanceIds:[row*2,row*2+1],axis:[0,1,0],reference:entry,connector:tip,jacket:[tip[0],tip[1]+13,tip[2]]};
}
export function blePadSpringHalf(node:string,withdrawal:number){const p=blePadPort(node,withdrawal);if(p.family!=='male')return null;const depth=Math.max(0,Math.min(.5,7-p.connector[1])),tip=.22/Math.SQRT2;return Math.max(.22,tip+(.32-tip)*depth/.5);}
export type BlePadFit=Record<string,number>;
export const blePadFitInitial=(travel=8):BlePadFit=>{if(!Number.isFinite(travel)||travel<0||travel>8)throw new RangeError('Travel must be0–8mm');return Object.fromEntries(blePadNodes.map(n=>[n,travel]));};
const groundLoops:Record<string,{x:number;z:number;direction:number;via?:[number,number]}>={
 'ground-up':{x:0,z:-80,direction:-1},
 'ground-left':{x:-110,z:-75,direction:-1,via:[-135,-25]},
 'ground-down':{x:-125,z:70,direction:1},
 'ground-right':{x:-30,z:85,direction:1},
 'ground-a':{x:5,z:45,direction:1},
 'ground-b':{x:118,z:70,direction:1},
};
/** Assigned flat routing layers and an accessible U service loop store the
 * prepared slack. Corner fillets stay inside their route triangles. */
export function blePadAuthoredCurve(index:number,fit:readonly[number,number],extraLoop:number){
 const w=blePadWires[index];if(!w||!Number.isFinite(extraLoop)||extraLoop<0)throw new RangeError('Unknown lead or loop allowance');
 const a=blePadPort(w.from,fit[0]).jacket,b=blePadPort(w.to,fit[1]).jacket,level=w.kind==='signal'?15.5+w.index*1.1:14.2,depth=6+extraLoop,points:BlePadPoint[]=[a,[a[0],a[1]+2,a[2]]];
 if(w.from==='ground'||w.from.startsWith('gpio:'))points.push([w.lane,a[1]+2,a[2]],[w.lane,a[1]+2,-50],[w.lane,level,-50]);
 else{points.push([a[0],a[1]+2,a[2]+5],[a[0],level,a[2]+5]);if(w.id==='ground-left')points.push([a[0],level,a[2]+15],[-135,level,a[2]+15],[-135,level,-75]);else points.push([a[0]+6,level,a[2]+5]);}
 if(w.kind==='signal'){
  points.push([105,level,0],[30,level,60],[30,level,60+depth],[38,level,60+depth],[38,level,60],[113,level,0]);
  if(w.id==='signal-b')points.push([b[0]-12,level,b[2]-5]);
  else{points.push([w.lane+6,level,-51.2],[20,level,-51.2]);const rear=w.id==='signal-a'?-46:-65;points.push([20,level,rear],[b[0]-12,level,rear],[b[0]-12,level,b[2]-5]);}
 }else{const loop=groundLoops[w.id];points.push([loop.x,level,loop.z],[loop.x,level,loop.z+loop.direction*depth],[loop.x+8,level,loop.z+loop.direction*depth],[loop.x+8,level,loop.z]);
  if(w.id==='ground-up')points.push([15,level,loop.z],[15,level,loop.z-depth-5],[b[0]-18,level,loop.z-depth-5],[b[0]-18,level,b[2]-5]);
  else if(w.id==='ground-left')points.push([-95,level,loop.z],[-95,level,loop.z-depth-5],[-145,level,loop.z-depth-5],[-145,level,b[2]-5]);
  else points.push([b[0]-6,level,b[2]-5]);
 }
 const head=Math.max(level,b[1]+2);points.push([b[0],level,b[2]-5]);if(Math.abs(head-level)>1e-7)points.push([b[0],head,b[2]-5]);points.push([b[0],head,b[2]],b);
 const path=mimicCableCurve(points,1.5);path.arcLengthDivisions=512;const tangent=path.getTangent.bind(path);path.getTangent=(t:number,out=new Vector3())=>t<=0?out.set(0,1,0):t>=1?out.set(0,-1,0):tangent(t,out);return path;
}
export const blePadWireLengths=blePadWires.map((w,i)=>Math.ceil((Math.max(...[[0,0],[0,8],[8,0],[8,8],[4,4]].map(f=>blePadAuthoredCurve(i,f as[number,number],0).getLength()))+3)/5)*5);
export function blePadWireCurve(index:number,fit:readonly[number,number]){if(!Array.isArray(fit)||fit.length!==2||fit.some(v=>!Number.isFinite(v)||v<0||v>8))throw new RangeError('Expected two withdrawals within0–8mm');const length=blePadWireLengths[index];if(!length)throw new RangeError('Unknown gamepad lead');let low=0,high=180;if(blePadAuthoredCurve(index,fit,0).getLength()>length+.001)throw new RangeError('Prepared lead cannot span this pose');for(let i=0;i<22;i++){const mid=(low+high)/2;if(blePadAuthoredCurve(index,fit,mid).getLength()<length)low=mid;else high=mid;}return blePadAuthoredCurve(index,fit,(low+high)/2);}
type Part={id:string;label:string;description:string};
const meta=(id:string,label:string,description:string):[string,Part]=>[id,{id,label,description}];
export const blePadHarnessParts=new Map<string,Part>([
 ...blePadNodes.flatMap(node=>{const p=blePadPort(node),id=blePadEndId(node);return[
 meta(id+'-metal',blePadNodeLabel(node)+' · contact metal',p.family==='male'?'The actual square pin and crimp enter a selected mini-board spring tie.':'The two actual socket leaves meet the source board pin sides; their nominal gap matches its 0.6 mm width.'),
 meta(id+'-grip',blePadNodeLabel(node)+' · insulating grip','The hollow housing guides this contact. Its coloured boot supports the prepared jacket; it does not conduct.'),
 ];}),
 ...blePadWires.map((w,i)=>meta('bp-wire-'+w.id,w.label,w.why+` The prepared jacket is ${blePadWireLengths[i]} mm long and retains its length during fitting.`)),
]);
