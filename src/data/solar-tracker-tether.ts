import {Vector3,Quaternion,CurvePath,LineCurve3,QuadraticBezierCurve3} from 'three';
import {trackerHead,trackerHeadHeaders,trackerHeadCells,trackerHeadContinuity} from './solar-tracker-head';
import {trackerMechanics as M,trackerMechanicalPose,type TrackerPoint as Point} from './solar-tracker-mechanics';
import {trackerDividerOrigin,trackerDividerHole,trackerDividerChannels,trackerDividerPaths,type TrackerDividerPose} from './solar-tracker-divider';
export type TrackerTetherKey='5V'|'TL'|'TR'|'BL'|'BR';
export type TrackerTetherMotion={head:number;board:number};
export type TrackerTetherMotions=Record<TrackerTetherKey,TrackerTetherMotion>;
export const trackerTetherLength=350;
export const trackerTetherLeads=trackerHeadHeaders.map((h,i)=>({key:h.key as TrackerTetherKey,index:i,x:h.x,hole:i===0?'B1':trackerDividerChannels[i-1].headHole,color:i===0?'#d2635b':trackerHeadCells[i-1].color}));
export function trackerTetherInitial(withdrawal=6):TrackerTetherMotions{
 if(!Number.isFinite(withdrawal)||withdrawal<0||withdrawal>6)throw new RangeError('Tether ends withdraw 0–6 mm');
 return Object.fromEntries(trackerTetherLeads.map(l=>[l.key,{head:withdrawal,board:withdrawal}])) as TrackerTetherMotions;
}
export function trackerHeadWorldPoint(raw:Point,pan:number,tilt:number){const a=trackerMechanicalPose(pan,tilt,trackerHead.tiltIndex),qy=new Quaternion().setFromAxisAngle(new Vector3(0,1,0),a.yaw),qt=new Quaternion().setFromAxisAngle(new Vector3(1,0,0),a.tilt);return new Vector3(raw[0],raw[1]+M.payloadOffset,raw[2]+trackerHead.centreZ).applyQuaternion(qt).add(new Vector3(...M.tiltPivot)).applyQuaternion(qy);}
export function trackerTetherPorts(key:TrackerTetherKey,pan:number,tilt:number,m:TrackerTetherMotion){
 const lead=trackerTetherLeads.find(l=>l.key===key);if(!lead||[m.head,m.board].some(n=>!Number.isFinite(n)||n<0||n>6))throw new RangeError('Unknown tether lead or endpoint pose');
 const pose=trackerMechanicalPose(pan,tilt,trackerHead.tiltIndex),headRotation=new Quaternion().setFromAxisAngle(new Vector3(0,1,0),pose.yaw).multiply(new Quaternion().setFromAxisAngle(new Vector3(1,0,0),pose.tilt)),headQuaternion=headRotation.clone().multiply(new Quaternion().setFromAxisAngle(new Vector3(1,0,0),Math.PI)),headAxis=new Vector3(0,1,0).applyQuaternion(headQuaternion),p=trackerDividerHole(lead.hole);
 return{lead,head:trackerHeadWorldPoint([lead.x,15.4-m.head,17],pan,tilt),headAxis,headQuaternion,board:new Vector3(p[0]+trackerDividerOrigin[0],15+m.board,p[2]+trackerDividerOrigin[2]),boardQuaternion:new Quaternion(),guide:trackerHeadWorldPoint([lead.x+(lead.index-2)*1.5,8+lead.index*2,-22],pan,tilt)};
}
type Segment={a:Vector3;b:Vector3;c?:Vector3};
function quadraticLength(a:Vector3,b:Vector3,c:Vector3){const d=b.clone().sub(a).multiplyScalar(2),e=a.clone().add(c).addScaledVector(b,-2).multiplyScalar(2),size=e.length();if(size<1e-10)return d.length();const s=d.dot(e)/size,h2=Math.max(0,d.lengthSq()-s*s),h=Math.sqrt(h2),primitive=(u:number)=>h<1e-10?u*Math.abs(u)/2:(u*Math.hypot(u,h)+h2*Math.asinh(u/h))/2;return(primitive(s+size)-primitive(s))/size;}
function round(points:Vector3[]){const segments:Segment[]=[],p=points.filter((v,i)=>!i||v.distanceTo(points[i-1])>1e-8);let previous=p[0];for(let i=1;i<p.length-1;i++){const r=Math.min(i===1||i===p.length-2?1:i===3||i===4?28:i===5?18:5,p[i].distanceTo(p[i-1])*.42,p[i].distanceTo(p[i+1])*.42),enter=p[i].clone().addScaledVector(p[i-1].clone().sub(p[i]).normalize(),r),exit=p[i].clone().addScaledVector(p[i+1].clone().sub(p[i]).normalize(),r);segments.push({a:previous,b:enter},{a:enter,b:p[i],c:exit});previous=exit;}segments.push({a:previous,b:p.at(-1)!});return{segments,length:segments.reduce((sum,s)=>sum+(s.c?quadraticLength(s.a,s.b,s.c):s.a.distanceTo(s.b)),0)};}
function route(key:TrackerTetherKey,pan:number,tilt:number,m:TrackerTetherMotion,slack:number){const p=trackerTetherPorts(key,pan,tilt,m),g=p.guide,b=p.board,y=35+p.lead.index*2,z=-65-slack;
 return round([p.head,p.head.clone().addScaledVector(p.headAxis,4),g,new Vector3(g.x,g.y,z),new Vector3(b.x,y,z),new Vector3(b.x,y,-55),b.clone().add(new Vector3(0,4,0)),b]);
}
export function trackerTetherRoute(key:TrackerTetherKey,pan:number,tilt:number,m:TrackerTetherMotion={head:0,board:0}){
 let low=0,high=200;const minimum=route(key,pan,tilt,m,low).length;if(minimum>trackerTetherLength||route(key,pan,tilt,m,high).length<trackerTetherLength)throw new RangeError('Prepared tether cannot reach this pose');
 for(let n=0;n<30;n++){const middle=(low+high)/2;if(route(key,pan,tilt,m,middle).length<trackerTetherLength)low=middle;else high=middle;}
 const result=route(key,pan,tilt,m,(low+high)/2);return{...result,minimum,slack:(low+high)/2};
}
export function trackerTetherCurve(key:TrackerTetherKey,pan:number,tilt:number,m:TrackerTetherMotion={head:0,board:0}){const route=trackerTetherRoute(key,pan,tilt,m),curve=new CurvePath<Vector3>();for(const s of route.segments)curve.add(s.c?new QuadraticBezierCurve3(s.a,s.b,s.c):new LineCurve3(s.a,s.b));return curve;}
export function trackerTetherAdvance(actual:TrackerTetherMotions,target:TrackerTetherMotions,ms:number,paused=false){
 if(!Number.isFinite(ms)||ms<0||ms>100)throw new RangeError('Use a bounded tether frame');const next=trackerTetherInitial(0);for(const lead of trackerTetherLeads){const a=actual[lead.key],t=target[lead.key];trackerTetherPorts(lead.key,90,90,a);trackerTetherPorts(lead.key,90,90,t);for(const end of['head','board'] as const)next[lead.key][end]=paused?a[end]:a[end]+Math.sign(t[end]-a[end])*Math.min(ms*.006,Math.abs(t[end]-a[end]));}return next;
}
export function trackerTetherCircuit(motions:TrackerTetherMotions,divider:TrackerDividerPose){
 const links=Object.fromEntries(trackerTetherLeads.map(l=>{const m=motions[l.key];trackerTetherPorts(l.key,90,90,m);return[l.key,m.head<3.9-1e-9&&m.board<2.5-1e-9];})) as Record<TrackerTetherKey,boolean>;
 const prepared=trackerHeadContinuity(),returns=trackerDividerPaths(divider);
 return{links,channels:trackerHeadCells.map((c,i)=>({key:c.key,supplyLinked:links['5V']&&prepared[i].supply,senseLinked:links[c.key]&&prepared[i].sense,ohmsToReturnBus:returns[i].ohmsToReturnBus,readyForPower:links['5V']&&links[c.key]&&prepared[i].supply&&prepared[i].sense&&returns[i].ohmsToReturnBus===10000})),powered:false as const};
}
export const trackerTetherParts=trackerTetherLeads.flatMap(l=>[
 {id:'tracker-tether-'+l.key,name:l.key+' · 350 mm service lead',why:`This fixed-length insulated lead joins head ${l.key} to ${l.hole}. Its formed service loop changes shape with both axes and either plug; the wire does not stretch.`},
 {id:'tracker-tether-'+l.key+'-head',name:l.key+' head receptacle',why:'A hollow female sleeve and two spring leaves engage the actual square head pin. Its full orientation follows the head, including roll; withdrawing it opens this lead.'},
 {id:'tracker-tether-'+l.key+'-board',name:l.key+' male plug · '+l.hole,why:`The tinned male pin enters ${l.hole} and its own spring strip. ${l.key==='5V'?'A later Uno 5 V feed at E1 will supply this strip.':`The same strip joins ${trackerDividerChannels[l.index-1].pin} and its own 10 kΩ return resistor.`} No power is connected in this tether study.`},
]);
