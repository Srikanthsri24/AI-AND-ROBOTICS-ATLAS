import {Curve,CurvePath,CubicBezierCurve3,LineCurve3,Vector3} from 'three';
import {motionUnoPin,motionDriverPin,motionBreadboardHole} from './motion-pick-rover-layout';
export type MotionControlPort={kind:'uno'|'mini'|'driver';name:string;point:Vector3;owner:string;strip?:string;row?:number};
const uno=(name:string):MotionControlPort=>({kind:'uno',name:'Uno '+name,point:new Vector3(...motionUnoPin(name)),owner:'motion-uno-socket-'+name});
const mini=(net:'5v'|'ground',row:number):MotionControlPort=>({kind:'mini',name:(net==='5v'?'Logic 5V':'Reference GND')+' · hole '+(row+1),point:new Vector3(...motionBreadboardHole(net==='5v'?0:16,net==='5v'?-1:1,row)),owner:'motion-logic-'+net+'-strip',strip:net,row});
const driver=(name:string):MotionControlPort=>({kind:'driver',name:'Driver '+name,point:new Vector3(...motionDriverPin(name)),owner:'motion-driver-inputs-pin-'+name});
const controlDefinitions=[
 {id:'ground-feed',from:uno('GND-P1'),to:mini('ground',4),color:'#505b6a',why:'Connects Uno ground (printed G1 beside 5V on the power header) to the blue-marked five-hole reference strip. The five holes in this strip share one copper contact. They do not connect across the centre gap or to a neighboring column.'},
 {id:'logic-feed',from:uno('5V'),to:mini('5v',4),color:'#c35d56',why:'Feeds the red-marked five-hole strip from the USB-powered Uno 5V rail. This low-current logic feed is separate from the AA wheel source and the external servo positive rail.'},
 {id:'driver-reference',from:mini('ground',3),to:driver('GND'),color:'#56677a',why:'Gives the driver the same signal reference as the Uno. Wheel current already has a separate direct return through GND1 to the AA pack; this breadboard lead is not that motor-current return.'},
 {id:'driver-vcc',from:mini('5v',3),to:driver('VCC'),color:'#c66d62',why:'Supplies driver logic VCC from the Uno 5V strip. VM, immediately beside it, receives separate AA wheel power. The later sonar and pad VIN leads use two other holes in this same 5V strip.'},
 {id:'standby',from:uno('D12'),to:driver('STBY'),color:'#498f9d',why:'The retained sketch drives D12 LOW before changing motor polarity. It raises STBY only when a wheel is requested to move. This project uses D12 for standby; D2 belongs to the handheld Enable button.'},
 {id:'left-pwm',from:uno('D5'),to:driver('PWMA'),color:'#4f83b3',why:'Carries the left-wheel PWM command. The sketch requests 90 out of 255 while that wheel is driven and zero while idle. The signal controls the bridge; motor energy comes from VM.'},
 {id:'right-pwm',from:uno('D6'),to:driver('PWMB'),color:'#4d957c',why:'Carries the independent right-wheel PWM command. Both wheels use the same requested value of 90/255, while their two direction pairs decide forward, reverse or a pivot.'},
 {id:'left-a',from:uno('D4'),to:driver('AIN1'),color:'#c28c42',why:'The first left-wheel direction input. Paired with D7 to AIN2, it selects the polarity of A01/A02. The sketch changes this pair while standby is LOW. This lead leaves toward the front before returning around the reserved analog sockets.'},
 {id:'left-b',from:uno('D7'),to:driver('AIN2'),color:'#b6a151',why:'The second left-wheel direction input. D4/D7 are driven as opposite states for motion; both are LOW when the left wheel is idle. Neither wire carries motor current.'},
 {id:'right-a',from:uno('D8'),to:driver('BIN1'),color:'#906eae',why:'The first right-wheel direction input. Together with D11 to BIN2 it controls the polarity of B01/B02 independently from the left wheel.'},
 {id:'right-b',from:uno('D11'),to:driver('BIN2'),color:'#b27294',why:'The second right-wheel direction input. This retained sketch uses D11 here, leaving D9 and D10 for direct lift/jaw Servo signals. Do not substitute the pin map from another car project.'},
];
/** Seat rear-most driver contacts first; each new descent stays in front
 * of earlier wire returns. Breadboard feeds use the rear-most strip holes. */
export const motionControlLinks=[0,1,5,8,7,4,9,10,6,2,3].map(i=>controlDefinitions[i]);
export const motionControlStrips=[
 {id:'motion-logic-5v-strip',net:'5v',column:0,bank:-1 as const,label:'Logic 5V · five-hole copper strip',description:'These five real contacts share one copper strip under the red marking. Count holes 1–5 from the robot’s front toward its rear. Hole 5 receives Uno 5V, hole 4 feeds driver VCC, holes 3 and 2 are reserved for sonar and pad VIN, and hole 1 stays spare. The opposite bank is isolated; this mini board has no continuous power rails.'},
 {id:'motion-logic-ground-strip',net:'ground',column:16,bank:1 as const,label:'Reference GND · five-hole copper strip',description:'These five contacts share one strip under the blue marking. Count holes 1–5 from the robot’s front toward its rear. Hole 5 receives Uno ground and hole 4 feeds driver GND. Holes 1–3 are reserved for pad, sonar and the servo-source reference tie. Wheel and servo currents return directly to their own sources.'},
];
export const motionControlSamples=[0,.15,.30,.45,.50,.55,.70,.85,1] as const;
const K=.5522847498307936,ease=(n:number)=>{const t=Math.max(0,Math.min(1,n));return t*t*(3-2*t);};
/** Dressed-wire sag with horizontal end tangents. Translating this span
 * during seating leaves its length unchanged; this is not a stiffness solver. */
class CableBow extends Curve<Vector3>{
 constructor(readonly a:Vector3,readonly b:Vector3,readonly sag:number){super();this.arcLengthDivisions=512;}
 getPoint(t:number,target=new Vector3()){target.copy(this.a).lerp(this.b,t);target.y-=this.sag*16*t*t*(1-t)*(1-t);return target;}
}
function span(path:CurvePath<Vector3>,a:Vector3,b:Vector3){const length=a.distanceTo(b);if(length<1e-8)return;path.add(Math.abs(a.y-b.y)<1e-8&&length>12?new CableBow(a.clone(),b.clone(),Math.min(3.5,length/16)):new LineCurve3(a.clone(),b.clone()));}
function rounded(points:Vector3[]){const p=new CurvePath<Vector3>();let last=points[0];for(let i=1;i<points.length-1;i++){const a=points[i-1],b=points[i],c=points[i+1],u=b.clone().sub(a).normalize(),v=c.clone().sub(b).normalize(),r=Math.min(3,a.distanceTo(b)*.49,b.distanceTo(c)*.49),s=b.clone().addScaledVector(u,-r),e=b.clone().addScaledVector(v,r);span(p,last,s);const arc=new CubicBezierCurve3(s,s.clone().addScaledVector(u,K*r),e.clone().addScaledVector(v,-K*r),e);arc.arcLengthDivisions=256;p.add(arc);last=e;}span(p,last,points.at(-1)!);return p;}
/** Separate rear lanes keep each descent clear of the adjacent strip holes.
 * These are the shorter prepared logic leads for the compact loom. */
export const motionControlRouting:Record<string,{height:number;rear:number;escape?:{x:number;y:number;z:number}}>={
 'ground-feed':{height:72,rear:130},'logic-feed':{height:74,rear:112},
 'left-pwm':{height:76,rear:96},'left-b':{height:79,rear:130},
 'left-a':{height:87,rear:131,escape:{x:-5.5,y:72,z:47.87}},standby:{height:92,rear:113},
 'right-a':{height:95,rear:116},'right-b':{height:98,rear:119},
 'right-pwm':{height:101,rear:122},'driver-reference':{height:104,rear:131},
 'driver-vcc':{height:107,rear:125},
};
export function motionControlSeat(port:MotionControlPort,withdrawal=0){return port.point.clone().add(new Vector3(0,port.kind==='driver'?-2.75+withdrawal:.001+withdrawal,0));}
/** A prepared lead starts with both ends positioned 10 mm clear. Seat the
 * source first, then the destination. Lowering its arch preserves wire length. */
export function motionControlPose(index:number,progress:number){const l=motionControlLinks[index];if(!l||!Number.isFinite(progress)||progress<0||progress>1)throw new RangeError('Use a known control lead and 0…1 progress');
 const sourceWithdrawal=10*(1-ease(progress/.45)),destinationWithdrawal=10*(1-ease((progress-.55)/.45)),source=motionControlSeat(l.from,sourceWithdrawal),destination=motionControlSeat(l.to,destinationWithdrawal),start=source.clone().add(new Vector3(0,8.05,0)),end=destination.clone().add(new Vector3(0,8.05,0)),routing=motionControlRouting[l.id],height=routing.height+(sourceWithdrawal+destinationWithdrawal)/2,rear=routing.rear;
 const escape=routing.escape,sourceX=escape?.x??start.x,sourceZ=escape?.z??start.z;
 const approach=escape?[new Vector3(start.x,escape.y+sourceWithdrawal,start.z),new Vector3(start.x,escape.y+sourceWithdrawal,sourceZ),new Vector3(sourceX,escape.y+sourceWithdrawal,sourceZ)]:[];
 const curve=rounded([start,...approach,new Vector3(sourceX,height,sourceZ),new Vector3(sourceX,height,rear),new Vector3(end.x,height,rear),new Vector3(end.x,height,end.z),end]);
 return{source,destination,start,end,curve,height,rear,sourceWithdrawal,destinationWithdrawal,phase:progress===1?'Connected '+l.from.name+' → '+l.to.name:progress<.45?'Seat '+l.from.name:progress<.55?'Check the first end before the second':'Seat '+l.to.name};
}
export const motionControlParts=[...motionControlStrips,...motionControlLinks.flatMap(l=>(['wire','source','destination'] as const).map(kind=>({id:'motion-control-'+l.id+'-'+kind,label:kind==='wire'?l.from.name+' → '+l.to.name:((kind==='source'?l.from:l.to).name+' · '+((kind==='source'?l.from:l.to).kind==='driver'?'female socket':'male plug')),description:l.why+(kind==='wire'?' Follow this actual insulated lead from its source to its destination. Its prepared length stays fixed while the arch lowers.':(kind==='source'?l.from:l.to).kind==='driver'?' The open female housing and paired spring contacts seat around this real driver pin.':' The square male contact enters the real open socket and touches the two metal springs inside.')})))];
export type MotionControlAssembly={current:number;completed:number;progress:number;playing:boolean};
export const motionControlInitial=():MotionControlAssembly=>({current:0,completed:0,progress:0,playing:false});
export const motionControlPlay=(s:MotionControlAssembly,powered=false)=>powered||s.completed>s.current?s:{...s,playing:true};
export const motionControlPause=(s:MotionControlAssembly)=>s.playing?{...s,playing:false}:s;
export function motionControlTick(s:MotionControlAssembly,ms:number,powered=false){if(!Number.isFinite(ms)||ms<0||ms>100)throw new RangeError('Bound a fitting frame to 0…100 ms');if(powered)return motionControlPause(s);if(!s.playing)return s;const progress=Math.min(1,s.progress+ms/12000);return{...s,progress,playing:progress<1,completed:progress===1?s.current+1:s.completed};}
export const motionControlNext=(s:MotionControlAssembly,powered=false)=>powered||s.playing||s.progress!==1||s.completed!==s.current+1||s.current===motionControlLinks.length-1?s:{...s,current:s.current+1,progress:0};
export const motionControlPoses=(s:MotionControlAssembly,preview:number|null=null)=>motionControlLinks.map((_,i)=>i<s.completed?1:i===s.current?preview??s.progress:0);
