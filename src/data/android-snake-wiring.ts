import {CatmullRomCurve3,Vector3} from 'three';
import {snakeLogicLeads,type SnakeElectricalPoint as Point} from './android-snake-electronics';
import {snakeSourceFeed,snakePowerClamps,type SnakePowerClamp} from './android-snake-power';
export type SnakeWireMotion={fromWithdrawal:number;toWithdrawal:number;clampRelease:number};
export type SnakeWireState=Readonly<Record<string,SnakeWireMotion>>;
export const snakeWireFitted:SnakeWireMotion={fromWithdrawal:0,toWithdrawal:0,clampRelease:0};
type End={axis:Point;exit:Point;fixed?:boolean;context:string};
export type SnakeWireSpec={id:string;label:string;points:Point[];from:End;to:End;clamp?:SnakePowerClamp};
const vertical:Point=[0,1,0],zero:Point=[0,0,0],up:Point=[0,8,0];
const fromNames:Record<string,string>={'radio-vin':'snake-uno-socket-5V','radio-ground':'snake-uno-socket-GND-P1','radio-cts':'snake-radio-headers-pin-CTS','radio-uart':'snake-radio-headers-pin-TXO','ground-reference':'snake-uno-socket-GND-P2','signal-0':'snake-uno-socket-D5','signal-1':'snake-uno-socket-D6','signal-2':'snake-uno-socket-D9'};
const toNames:Record<string,string>={'radio-vin':'snake-radio-headers-pin-VIN','radio-ground':'snake-radio-headers-pin-GND','radio-cts':'snake-uno-socket-GND-D','radio-uart':'snake-uno-socket-D2','ground-reference':'bus-clamp-reference'};
export const snakeWireSpecs:SnakeWireSpec[]=[
 ...snakeLogicLeads.map(lead=>{const fixed=lead.id.startsWith('signal-'),terminal=lead.id==='ground-reference';return{id:'logic-wire-'+lead.id,label:lead.label,points:lead.points,from:{axis:vertical,exit:up,context:fromNames[lead.id]},to:terminal?{axis:[0,0,-1] as Point,exit:[0,0,-8] as Point,context:toNames[lead.id]}:{axis:fixed?zero:vertical,exit:fixed?zero:up,fixed,context:toNames[lead.id]??'servo-port-'+lead.id.slice(-1)},...(terminal?{clamp:'reference' as const}:{})};}),
 ...(['negative','positive'] as const).map(name=>{const curve=snakeSourceFeed(name),points=(curve.points as Vector3[]).map(p=>p.toArray() as [number,number,number]),side=snakePowerClamps[name].side;return{id:'source-feed-'+name,label:`Supply ${name} feed`,points,from:{axis:[0,0,1] as Point,exit:[0,0,8] as Point,context:'source-socket-'+name},to:{axis:[0,0,side] as Point,exit:[0,0,side*8] as Point,context:'bus-clamp-'+name},clamp:name};}),
];
export function snakeWireSpec(id:string){const s=snakeWireSpecs.find(s=>s.id===id);if(!s)throw new RangeError('Unknown snake wire '+id);return s;}
export function snakeValidateWire(id:string,m:SnakeWireMotion){const s=snakeWireSpec(id);if(![m.fromWithdrawal,m.toWithdrawal].every(n=>Number.isFinite(n)&&n>=0&&n<=12)||!Number.isFinite(m.clampRelease)||m.clampRelease<0||m.clampRelease>1||s.to.fixed&&m.toWithdrawal!==0||!s.clamp&&m.clampRelease!==0)throw new RangeError('Invalid connector or clamp travel');}
export function snakeWireEnd(id:string,end:'from'|'to',motion:SnakeWireMotion=snakeWireFitted){snakeValidateWire(id,motion);const s=snakeWireSpec(id),p=s.points[end==='from'?0:s.points.length-1],axis=s[end].axis,withdrawal=end==='from'?motion.fromWithdrawal:motion.toWithdrawal;return new Vector3(...p).addScaledVector(new Vector3(...axis),withdrawal);}
function route(s:SnakeWireSpec,m:SnakeWireMotion,slack:number){
 const index=snakeWireSpecs.indexOf(s),height=[60,68,76,84,92,100,108,116,40,56][index];
 const from=new Vector3(...s.points[0]).addScaledVector(new Vector3(...s.from.axis),m.fromWithdrawal),to=new Vector3(...s.points.at(-1)!).addScaledVector(new Vector3(...s.to.axis),m.toWithdrawal);
 const escape=(end:'from'|'to')=>{if(s[end].axis[1]===0)return 0;const p=s.points[end==='from'?0:s.points.length-1];if(p[2]>-100)return s.id.includes('radio-vin')?20:s.id.includes('radio-ground')?26:32;if(p[2]<-150)return s.id.includes('radio-cts')?6:s.id.includes('radio-uart')?26:s.id.includes('radio-vin')?14:18;return s.id.includes('signal-0')?-20:s.id.includes('signal-1')?-24:s.id.includes('signal-2')?-28:s.id.includes('radio-cts')?-32:-16;};
 const departure=(p:Vector3,end:'from'|'to')=>{const near=s[end].fixed?new Vector3(p.x,16,p.z+10):p.clone().add(new Vector3(...s[end].exit)),fan=near.clone().add(new Vector3(end==='to'&&s.clamp?(s.clamp==='reference'?30:s.clamp==='negative'?-85:0):0,0,escape(end)+(end==='to'&&s.clamp==='negative'?-16:end==='to'&&s.clamp==='positive'?20:0))),top=new Vector3(fan.x,height,fan.z);return[near,fan,fan.clone().lerp(top,.5),top];};
 const f=departure(from,'from'),t=departure(to,'to');let middle:Vector3[];
 if(s.id.includes('signal-')){const joint=Number(s.id.at(-1)),z=-180-joint*12-slack;middle=[new Vector3(-25,height,z),new Vector3(to.x,height,z)];}
 else if(s.id==='logic-wire-ground-reference')middle=[new Vector3(35,height,f[3].z),new Vector3(35,height,-165-slack)];
 else if(s.id==='source-feed-negative')middle=[new Vector3(-120,height,-190-slack),new Vector3(-10,height,-190-slack)];
 else if(s.id==='source-feed-positive')middle=[new Vector3(-25,height,-195-slack),new Vector3(0,height,-195-slack)];
 else{const x=(s.id.includes('radio-vin')?-120:s.id.includes('radio-ground')?-130:s.id.includes('radio-cts')?-145:-25)-slack;middle=[new Vector3(x,height,f[3].z),new Vector3(x,height,t[3].z)];}
 const points=[from,...f,...middle,...t.reverse(),to].filter((p,i,a)=>i===0||p.distanceTo(a[i-1])>1e-6);
 return new CatmullRomCurve3(points,false,'centripetal');
}
/** Authored service lengths include slack for all independent 12 mm connector strokes. */
export const snakeWireLengths=Object.fromEntries(snakeWireSpecs.map(s=>{const lengths=[0,12].flatMap(a=>(s.to.fixed?[0]:[0,12]).map(b=>route(s,{fromWithdrawal:a,toWithdrawal:b,clampRelease:0},0).getLength()));return[s.id,Math.ceil((Math.max(...lengths)+15)/5)*5];}));
export function snakeWireCurve(id:string,m:SnakeWireMotion=snakeWireFitted){snakeValidateWire(id,m);const s=snakeWireSpec(id),length=snakeWireLengths[id];let low=0,high=180;if(route(s,m,low).getLength()>length||route(s,m,high).getLength()<length)throw new RangeError('Wire service loop cannot reach');for(let i=0;i<30;i++){const h=(low+high)/2;if(route(s,m,h).getLength()<length)low=h;else high=h;}return route(s,m,(low+high)/2);}
export function snakeWireReady(id:string,m:SnakeWireMotion){snakeValidateWire(id,m);return m.fromWithdrawal===0&&m.toWithdrawal===0&&m.clampRelease===0;}
export function snakeClampMotion(name:SnakePowerClamp,state?:SnakeWireState){const id=name==='reference'?'logic-wire-ground-reference':'source-feed-'+name;return state?.[id]?.clampRelease??0;}
export const snakeWireMovement=(id:string,end:'from'|'to',m:SnakeWireMotion)=>{const s=snakeWireSpec(id),n=end==='from'?m.fromWithdrawal:m.toWithdrawal;return s[end].axis.map(v=>v*n) as [number,number,number];};
