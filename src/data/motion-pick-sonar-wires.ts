import {Curve,CurvePath,CubicBezierCurve3,LineCurve3,Quaternion,Vector3} from 'three';
import {motionUnoPin,motionBreadboardHole} from './motion-pick-rover-layout';
import {motionSonarPin} from './motion-pick-sonar';
import type {MotionControlPort} from './motion-pick-driver-controls';
const uno=(name:string):MotionControlPort=>({kind:'uno',name:'Uno '+name,point:new Vector3(...motionUnoPin(name)),owner:'motion-uno-socket-'+name});
const mini=(net:'ground'|'5v',row:number):MotionControlPort=>({kind:'mini',name:(net==='ground'?'Reference GND':'Logic 5V')+' · hole '+(row+1),point:new Vector3(...motionBreadboardHole(net==='ground'?16:0,net==='ground'?1:-1,row)),owner:'motion-logic-'+net+'-strip',strip:net,row});
/** Left-to-right at the downward header. Later fitting paths do not cross
 * previously seated vertical entries. Outer-to-inner lanes avoid crossings at
 * the underside approach; power remains off and VCC fits last. */
export const motionSonarLinks=[
 {id:'ground',pin:'GND',from:mini('ground',1),color:'#526170',lane:74,sourceHeight:78,corridor:115.35,why:'Gives the HC-SR04 the same reference as Uno A0/A1 through the blue-marked strip. The wheel return and servo currents use separate source leads.'},
 {id:'echo',pin:'ECHO',from:uno('A1'),color:'#5a8eb7',lane:70,sourceHeight:82,corridor:95,why:'Carries the echo pulse to Uno A1. The retained sketch times this input with a 12000 µs timeout. A missing echo blocks forward travel rather than granting clearance.'},
 {id:'trigger',pin:'TRIG',from:uno('A0'),color:'#bd9653',lane:66,sourceHeight:89,corridor:95,why:'Carries the 10 µs trigger request from Uno A0. This analog-labeled socket is used as a digital output in the retained program. It does not measure distance by itself.'},
 {id:'vcc',pin:'VCC',from:mini('5v',2),color:'#c76b60',lane:62,sourceHeight:84,corridor:88,why:'Powers the sonar from the Uno logic 5V strip. This is separate from wheel VM and the regulated servo source. Fit it after the reference and signal leads, with all sources still off.'},
].map((l,index)=>({...l,index,destination:new Vector3(...motionSonarPin(l.pin)),owner:'motion-sonar-'+l.id,bottom:70+index*2}));
export const motionSonarWireSamples=[0,.15,.30,.45,.50,.55,.70,.85,1] as const;
const K=.5522847498307936,ease=(n:number)=>{const t=Math.max(0,Math.min(1,n));return t*t*(3-2*t);};
class Bow extends Curve<Vector3>{constructor(readonly a:Vector3,readonly b:Vector3,readonly sag:number){super();this.arcLengthDivisions=512;}getPoint(t:number,target=new Vector3()){target.copy(this.a).lerp(this.b,t);target.y-=16*this.sag*t*t*(1-t)*(1-t);return target;}}
function span(p:CurvePath<Vector3>,a:Vector3,b:Vector3){const length=a.distanceTo(b);if(length<1e-8)return;p.add(Math.abs(a.y-b.y)<1e-8&&length>12?new Bow(a.clone(),b.clone(),Math.min(2,length/20)):new LineCurve3(a.clone(),b.clone()));}
function rounded(points:Vector3[]){points=points.filter((p,i)=>!i||p.distanceToSquared(points[i-1])>1e-12);const p=new CurvePath<Vector3>();let last=points[0];for(let i=1;i<points.length-1;i++){const a=points[i-1],b=points[i],c=points[i+1],u=b.clone().sub(a).normalize(),v=c.clone().sub(b).normalize(),r=Math.min(3,a.distanceTo(b)*.49,b.distanceTo(c)*.49);if(u.dot(v)>.999999)continue;const s=b.clone().addScaledVector(u,-r),e=b.clone().addScaledVector(v,r);span(p,last,s);const q=new CubicBezierCurve3(s,s.clone().addScaledVector(u,K*r),e.clone().addScaledVector(v,-K*r),e);q.arcLengthDivisions=256;p.add(q);last=e;}span(p,last,points.at(-1)!);return p;}
const inverted=new Quaternion().setFromAxisAngle(new Vector3(1,0,0),Math.PI);
export function motionSonarWirePose(index:number,progress:number){const l=motionSonarLinks[index];if(!l||!Number.isFinite(progress)||progress<0||progress>1)throw new RangeError('Use a known sonar lead and 0…1 fitting progress');
 const sourceWithdrawal=10*(1-ease(progress/.45)),destinationWithdrawal=10*(1-ease((progress-.55)/.45)),source=l.from.point.clone().add(new Vector3(0,.001+sourceWithdrawal,0)),destination=l.destination.clone().add(new Vector3(0,2.75-destinationWithdrawal,0)),start=source.clone().add(new Vector3(0,8.05,0)),end=destination.clone().add(new Vector3(0,-8.05,0)),height=l.sourceHeight,bottom=l.bottom-(sourceWithdrawal+destinationWithdrawal)/2,z=l.destination.z,frontZ=z+index*2,entry=112+index*2;
 // Pay out the low front bend while the plugs are withdrawn. Its two
 // vertical sides retain length without lifting the source span through
 // already seated driver-control leads.
 const points=[start,new Vector3(start.x,height,start.z),new Vector3(start.x,height,l.corridor),new Vector3(l.lane,height,l.corridor),new Vector3(l.lane,height,frontZ),new Vector3(l.lane,bottom,frontZ),new Vector3(end.x,bottom,frontZ),new Vector3(end.x,entry,frontZ),new Vector3(end.x,entry,z),end];
 return{source,destination,rotation:inverted,start,end,curve:rounded(points),sourceWithdrawal,destinationWithdrawal,phase:progress===1?'Connected '+l.from.name+' → HC-SR04 '+l.pin:progress<.45?'Seat '+l.from.name:progress<.55?'Check the source end':'Seat upward onto sonar '+l.pin};
}
export const motionSonarWireParts=motionSonarLinks.flatMap(l=>(['wire','source','destination'] as const).map(kind=>({id:'motion-sonar-wire-'+l.id+'-'+kind,label:kind==='wire'?l.from.name+' → HC-SR04 '+l.pin:kind==='source'?l.from.name+' · male plug':'HC-SR04 '+l.pin+' · upward-facing female socket',description:l.why+(kind==='wire'?' The low service bend runs inside the deck outline, outside the lift links, then rises underneath the header. It must stay clear throughout lift and jaw motion.':kind==='source'?' The square pin enters the actual open source socket. The two copper spring contacts inside establish the connection.':' This header points downward. Raise the open socket onto the pin; its housing and insulated entry remain below the module. Two internal springs contact the metal pin.')})));
export type MotionSonarWireAssembly={current:number;completed:number;progress:number;playing:boolean};
export const motionSonarWireInitial=():MotionSonarWireAssembly=>({current:0,completed:0,progress:0,playing:false});
export const motionSonarWirePlay=(s:MotionSonarWireAssembly,powered=false)=>powered||s.completed>s.current?s:{...s,playing:true};
export const motionSonarWirePause=(s:MotionSonarWireAssembly)=>s.playing?{...s,playing:false}:s;
export function motionSonarWireTick(s:MotionSonarWireAssembly,ms:number,powered=false){if(!Number.isFinite(ms)||ms<0||ms>100)throw new RangeError('Bound a fitting frame to 0…100 ms');if(powered)return motionSonarWirePause(s);if(!s.playing)return s;const progress=Math.min(1,s.progress+ms/12000);return{...s,progress,playing:progress<1,completed:progress===1?s.current+1:s.completed};}
export const motionSonarWireNext=(s:MotionSonarWireAssembly,powered=false)=>powered||s.playing||s.progress!==1||s.completed!==s.current+1||s.current===3?s:{...s,current:s.current+1,progress:0};
export const motionSonarWirePoses=(s:MotionSonarWireAssembly,preview:number|null=null)=>motionSonarLinks.map((_,i)=>i<s.completed?1:i===s.current?preview??s.progress:0);
