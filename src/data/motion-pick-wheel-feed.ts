import {Curve,CurvePath,CubicBezierCurve3,LineCurve3,Quaternion,Vector3} from 'three';
import {motionDriverPin} from './motion-pick-rover-layout';
import {motionSources} from './motion-pick-sources';
const K=.5522847498307936,ease=(n:number)=>{const t=Math.max(0,Math.min(1,n));return t*t*(3-2*t);};
export const motionWheelFeedLinks=[
 {id:'return',pin:'GND1',polarity:'negative',color:'#4d5767',lane:10,low:23,height:72,row:0},
 {id:'positive',pin:'VM',polarity:'positive',color:'#cf6355',lane:4,low:11,height:78,row:3},
].map((l,index)=>({...l,index,source:new Vector3(motionSources.wheel.at[0]-29.5,motionSources.wheel.at[1]+8.7,motionSources.wheel.at[2]+motionSources.wheel.rows[l.row])}));
export const motionWheelFeedSamples=[0,.08,.16,.24,.30,.36,.42,.48,.54,.60,.67,.70,.75,.78,.82,.85,.88,.92,.96,1] as const;
function line(p:CurvePath<Vector3>,a:Vector3,b:Vector3){if(a.distanceToSquared(b)>1e-16)p.add(new LineCurve3(a.clone(),b.clone()));}
/** Rounded right-angle route. Trim both incident legs so adjacent corners
 * cannot overlap. The authored source, rear edge and board corridors stay fixed. */
export function motionWheelRoundedRoute(points:Vector3[],radius=4){points=points.filter((point,index)=>!index||point.distanceToSquared(points[index-1])>1e-16);const path=new CurvePath<Vector3>();let last=points[0];for(let i=1;i<points.length-1;i++){
 const a=points[i-1],b=points[i],c=points[i+1],incoming=b.clone().sub(a).normalize(),outgoing=c.clone().sub(b).normalize(),r=Math.min(radius,a.distanceTo(b)*.49,b.distanceTo(c)*.49);
 if(incoming.dot(outgoing)>.999999){continue;}
 const start=b.clone().addScaledVector(incoming,-r),end=b.clone().addScaledVector(outgoing,r);line(path,last,start);const curve=new CubicBezierCurve3(start,start.clone().addScaledVector(incoming,K*r),end.clone().addScaledVector(outgoing,-K*r),end);curve.arcLengthDivisions=256;path.add(curve);last=end;
 }line(path,last,points.at(-1)!);return path;}
function lower(index:number,rear:number){const l=motionWheelFeedLinks[index],s=l.source.clone().add(new Vector3(-1.8,0,0));return motionWheelRoundedRoute([
 s,new Vector3(l.lane,s.y,s.z),...(index===0?[new Vector3(l.lane,s.y,144),new Vector3(l.lane,40.5,144)]:[]),new Vector3(l.lane,index===0?40.5:s.y,208),new Vector3(l.lane,l.low,208),new Vector3(l.lane,l.low,rear),new Vector3(l.lane,l.low+8,rear),new Vector3(l.lane,l.low+8,220),new Vector3(l.lane,55.5,220),new Vector3(l.lane,55.5,128),
]);}
class SideSag extends Curve<Vector3>{constructor(readonly a:Vector3,readonly b:Vector3,readonly sag:number){super();this.arcLengthDivisions=512;}getPoint(t:number,target=new Vector3()){target.copy(this.a).lerp(this.b,t);target.y-=this.sag*16*t*t*(1-t)*(1-t);return target;}}
function ending(index:number,plug:Vector3){const l=motionWheelFeedLinks[index],end=plug.clone().add(new Vector3(0,8.05,0));if(index===1){
 const h=Math.max(82,end.y+16),path=motionWheelRoundedRoute([new Vector3(4,55.5,128),new Vector3(4,68,128),new Vector3(64,68,128),new Vector3(64,68,55),new Vector3(64,76,55),new Vector3(plug.x,76,55),new Vector3(plug.x,h,55),new Vector3(plug.x,h,plug.z),end]);
 path.curves=path.curves.map(curve=>curve instanceof LineCurve3&&Math.abs(curve.v1.y-curve.v2.y)<1e-8&&[68,76].some(y=>Math.abs(curve.v1.y-y)<1e-8)?new SideSag(curve.v1.clone(),curve.v2.clone(),Math.min(3,Math.max(0,curve.v1.distanceTo(curve.v2)-12)*.375)):curve);return path;
 }const near=end.clone().add(new Vector3(0,6,0)),height=Math.max(l.height,end.y+16),path=new CurvePath<Vector3>(),curve=new CubicBezierCurve3(new Vector3(l.lane,55.5,128),new Vector3(l.lane,height,128),new Vector3(plug.x,height,plug.z),near);curve.arcLengthDivisions=512;path.add(curve);line(path,near,end);return path;}
const fittedRear=[252,240];
const cache=motionWheelFeedLinks.map((l,index)=>{const pin=new Vector3(...motionDriverPin(l.pin)),plug=pin.clone().add(new Vector3(0,-2.75,0)),tail=ending(index,plug),curve=lower(index,fittedRear[index]);curve.add(tail);return{pin,plug,rotation:new Quaternion(),curve,length:curve.getLength(),base:lower(index,fittedRear[index]).getLength()};});
export function motionWheelFeedFitted(index:number){const p=cache[index];if(!p)throw new RangeError('Unknown wheel-power lead');return p;}
export function motionWheelFeedPose(index:number,progress:number){const l=motionWheelFeedLinks[index],f=cache[index];if(!l||!Number.isFinite(progress)||progress<0||progress>1)throw new RangeError('Use a known wheel-power lead and 0…1 progress');
 const parkedX=index===1?58:l.lane,parkedY=index===1?74:62,parkedZ=index===1?f.pin.z:116,plug=new Vector3(parkedX,parkedY,parkedZ);if(progress<=.3)plug.y=parkedY+(82-parkedY)*ease(progress/.3);else if(progress<=.7){const t=ease((progress-.3)/.4);plug.set(parkedX+(f.pin.x-parkedX)*t,82,parkedZ+(f.pin.z-parkedZ)*t);}else plug.set(f.pin.x,82+(f.plug.y-82)*ease((progress-.7)/.3),f.pin.z);
 const tail=ending(index,plug),remaining=f.length-tail.getLength();let rear=fittedRear[index]+(remaining-f.base)/2;
 // Above 229 mm the corner radii are fixed and both slack legs vary linearly.
 // Compact poses below that point need an exact solve as the trims change.
 if(rear<229){let lo=224,hi=350;if(lower(index,lo).getLength()>remaining||lower(index,hi).getLength()<remaining)throw new RangeError('Wheel-power slack exceeds the rear workspace');for(let n=0;n<20;n++){const mid=(lo+hi)/2;if(lower(index,mid).getLength()<remaining)lo=mid;else hi=mid;}rear=(lo+hi)/2;}
 if(rear<224||rear>350)throw new RangeError('Wheel-power slack exceeds the rear workspace');const curve=lower(index,rear);curve.add(tail);
 return{pin:f.pin,plug,rotation:f.rotation,curve,length:f.length,slackRear:rear,phase:progress<.3?'Lift the prepared connector clear of the deck':progress<.7?(index===1?'Carry it through the right-side corridor':'Carry it above the fitted boards and motor leads'):progress<1?'Lower onto '+l.pin:'Seated on '+l.pin};
}
export const motionWheelFeedParts=motionWheelFeedLinks.flatMap(l=>[
 {id:'motion-wheel-feed-'+l.id+'-wire',label:l.pin+' · '+(l.id==='return'?'direct wheel return':'switched wheel positive'),description:l.id==='return'?'This separate dark lead returns wheel current directly from driver GND1 to the AA pack negative lug. It bypasses the mini breadboard and Uno ground socket. The later logic-ground tie carries only the shared signal reference.':'This red lead connects the switched AA positive lug to driver VM. Four alkaline cells provide nominal 6 V before load and discharge. This is separate from driver VCC, Uno 5V and the regulated 5V servo source. The shorter rear slack loop pays out without stretching the prepared lead. The right-side corridor keeps this supply clear of the logic fan-out. Its front approach leaves the neighboring VCC pin clear for the separate logic connector.'},
 {id:'motion-wheel-feed-'+l.id+'-joint',label:'AA '+l.polarity+' · prepared output joint',description:'The kit lead is already attached to the actual exposed metal lug. Its joint stays fixed while the free female connector is carried to the driver. Turn all three sources off before assembly; students do not solder a live battery holder.'},
 {id:'motion-wheel-feed-'+l.id+'-plug',label:'TB6612 '+l.pin+' · wheel-power connector',description:l.id==='return'?'The open female connector seats around the actual GND1 output-side header. Fit this return before the positive lead. This is not A01, A02 or a permanent motor-output polarity; both motor outputs remain separate.':'The open female connector seats around VM on the input-side header. Its neighbor VCC is a different rail: keep the two separate. This source harness alone cannot drive the car; logic VCC, reference and control wiring are still required.'},
]);
export type MotionWheelFeedAssembly={current:number;completed:number;progress:number;playing:boolean};
export const motionWheelFeedInitial=():MotionWheelFeedAssembly=>({current:0,completed:0,progress:0,playing:false});
export const motionWheelFeedPlay=(s:MotionWheelFeedAssembly,powered=false)=>powered||s.completed>s.current?s:{...s,playing:true};
export const motionWheelFeedPause=(s:MotionWheelFeedAssembly)=>s.playing?{...s,playing:false}:s;
export function motionWheelFeedTick(s:MotionWheelFeedAssembly,ms:number,powered=false){if(!Number.isFinite(ms)||ms<0||ms>100)throw new RangeError('Bound a fitting frame to 0…100 ms');if(powered)return motionWheelFeedPause(s);if(!s.playing)return s;const progress=Math.min(1,s.progress+ms/12000);return{...s,progress,playing:progress<1,completed:progress===1?s.current+1:s.completed};}
export const motionWheelFeedNext=(s:MotionWheelFeedAssembly,powered=false)=>powered||s.playing||s.progress!==1||s.completed!==s.current+1||s.current===1?s:{...s,current:1,progress:0};
export const motionWheelFeedPoses=(s:MotionWheelFeedAssembly,preview:number|null=null)=>[0,1].map(i=>i<s.completed?1:i===s.current?preview??s.progress:0);
