import {CurvePath,CubicBezierCurve3,LineCurve3,Quaternion,Vector3} from 'three';
import {mpuPin} from './mpu6050-board';
import {motionUnoPin,motionBreadboardHole} from './motion-pick-rover-layout';
import {motionPadBoardAt,motionPadRotation,motionPadWireFeeds} from './motion-pick-pad';
import {motionTetherRoverStation,motionTetherPadStation} from './motion-tether-stations';
import type {MotionRaw} from './motion-pick-controller';

export const motionPadAt=new Vector3(-300,80,110);
export {motionPadWireFeeds,motionPadRotation};
export type MotionTetherRover={x:number;z:number;yaw:number};
export const motionTetherOrigin:MotionTetherRover={x:0,z:0,yaw:0};
const Y=new Vector3(0,1,0),down=new Quaternion().setFromAxisAngle(new Vector3(1,0,0),Math.PI);
export function motionPadWorld(local:Vector3,raw:MotionRaw=[0,0,16384]){return local.clone().applyQuaternion(motionPadRotation(raw)).add(motionPadAt);}
const pin=(name:'VIN'|'GND'|'SDA'|'SCL')=>new Vector3(...mpuPin(name)).add(new Vector3(...motionPadBoardAt));
const uno=(name:string)=>({kind:'uno' as const,name:'Uno '+name,point:new Vector3(...motionUnoPin(name)),owner:'motion-uno-socket-'+name});
const mini=(net:'ground'|'5v')=>({kind:'mini' as const,row:net==='ground'?0:1,name:(net==='ground'?'Common GND':'Logic 5V')+' · hole '+(net==='ground'?1:2),point:new Vector3(...motionBreadboardHole(net==='ground'?16:0,net==='ground'?1:-1,net==='ground'?0:1)),owner:'motion-logic-'+net+'-strip'});
export const motionPadTetherLinks=[
 {id:'ground',from:mini('ground'),target:pin('GND'),kind:'female',owner:'motion-pad-imu-pin-GND',name:'Pad GND',color:'#56616b',height:116,rear:202,why:'Common logic reference reaches MPU GND. Two separately soldered local branches connect the opposite sides of Enable and Gripper switches to this same net. Wheel and servo currents do not use the tether.'},
 {id:'scl',from:uno('A5'),target:pin('SCL'),kind:'female',owner:'motion-pad-imu-pin-SCL',name:'Pad SCL',color:'#bfa65b',height:120,rear:144,why:'Uno A5 supplies I²C clock to SCL on the matched level-shifting Adafruit MPU-6050 board. The retained program polls address 0x68; this is a signal wire, not an actuator feed.'},
 {id:'sda',from:uno('A4'),target:pin('SDA'),kind:'female',owner:'motion-pad-imu-pin-SDA',name:'Pad SDA',color:'#5997ae',height:124,rear:148,why:'Uno A4 exchanges I²C data with SDA. The sketch reads six accelerometer bytes to estimate tilt. Swapping SCL and SDA prevents a valid read and requires a reset after the read fault.'},
 {id:'enable',from:uno('D2'),target:new Vector3(-24+3.81,-3,18-2.54),kind:'solder',owner:'motion-pad-enable-leads',name:'Enable signal leg',color:'#9474be',height:128,rear:152,why:'D2 uses INPUT_PULLUP. This prepared signal lead is soldered to the right-hand switch leg. Pressing Enable bridges it to the grounded left side; two legs on the same side would be permanently common.'},
 {id:'grip',from:uno('D3'),target:new Vector3(24+3.81,-3,18-2.54),kind:'solder',owner:'motion-pad-grip-leads',name:'Gripper signal leg',color:'#60a999',height:132,rear:156,why:'D3 is the momentary Gripper mode input. A press bridges the right-hand signal leg to the grounded left side. Release Enable before changing modes; this is not a toggle switch.'},
 {id:'power',from:mini('5v'),target:pin('VIN'),kind:'female',owner:'motion-pad-imu-pin-VIN',name:'Pad VIN',color:'#c56c64',height:136,rear:206,why:'Uno logic 5V powers breakout VIN through its onboard regulator and level shifting. Fit this lead last with all sources off. Leave 3Vo and INT unused; never join regulated 3Vo to Uno 5V.'},
] as const;
const ease=(x:number)=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
/** Smooth lead ends with explicit vertical exits. The middle service bow pays
 * out to preserve prepared length as either connector or the handheld pad moves. */
function route(start:Vector3,end:Vector3,index:number,height:number,rear:number,bow:number,direction:Vector3,padZ:Vector3,padX:Vector3,rover:MotionTetherRover=motionTetherOrigin){
 const path=new CurvePath<Vector3>(),left=-135-index*3,lane=220+[2,3,4,0,5,1][index]*6,floor=3+index*1.8;
 const localStart=start.clone().sub(new Vector3(rover.x,0,rover.z)).applyAxisAngle(Y,-rover.yaw),a=localStart.clone().addScaledVector(Y,3),b=new Vector3(localStart.x+(index===0?10:index===5?-10:0),index===0||index===5?78:height,localStart.z),rise=new Vector3(b.x,height,b.z),c=new Vector3(left,height,lane),d=new Vector3(left,floor+10,lane),e=new Vector3(left-16,floor,260+bow),g=new Vector3(end.x,floor,260+bow),station=motionTetherPadStation(index),j=motionPadAt.clone().addScaledVector(padX,station.x).addScaledVector(direction,station.y*(motionPadTetherLinks[index].kind==='female'?1:-1)).addScaledVector(padZ,station.z),ja=j.clone().addScaledVector(padZ,station.approach-station.z),jb=j.clone().addScaledVector(padZ,-5),h=new Vector3(ja.x,floor,330+index*4),f=end.clone().addScaledVector(direction,10),rs=motionTetherRoverStation(index),before=new Vector3(rs.x+3,rs.y,rs.z),after=new Vector3(rs.x-3,rs.y,rs.z);
 const T=(p:Vector3)=>p.clone().applyAxisAngle(Y,rover.yaw).add(new Vector3(rover.x,0,rover.z)),D=(p:Vector3)=>p.clone().applyAxisAngle(Y,rover.yaw);
 path.add(new LineCurve3(start,T(a)));
 path.add(new CubicBezierCurve3(T(a),T(a.clone().addScaledVector(Y,2)),T(b.clone().add(new Vector3(index===5?4:-4,0,0))),T(b)));
 if(rise.distanceTo(b)>1e-8)path.add(new CubicBezierCurve3(T(b),T(b.clone().add(new Vector3(index===5?-1.5:1.5,0,0))),T(rise.clone().add(new Vector3(index===5?-1.5:1.5,-5,0))),T(rise)));
 path.add(new CubicBezierCurve3(T(rise),T(new Vector3(rise.x,height,rs.z)),T(before.clone().add(new Vector3(12,0,0))),T(before)));
 path.add(new LineCurve3(T(before),T(after)));
 path.add(new CubicBezierCurve3(T(after),T(after.clone().add(new Vector3(-12,0,0))),T(new Vector3(left+15,height,lane)),T(c)));
 path.add(new CubicBezierCurve3(T(c),T(c.clone().add(new Vector3(-5,-5,0))),T(d.clone().add(new Vector3(0,10,0))),T(d)));
 path.add(new CubicBezierCurve3(T(d),T(d.clone().add(new Vector3(0,-10,10))),T(e.clone().add(new Vector3(8,0,0))),T(e)));
 const movingE=T(e);path.add(new CubicBezierCurve3(movingE,movingE.clone().add(D(new Vector3(-8,0,0))),g.clone().add(new Vector3(0,0,12)),g));
 path.add(new CubicBezierCurve3(g,g.clone().add(new Vector3(0,0,-12)),h.clone().add(new Vector3(0,0,12)),h));
 path.add(new CubicBezierCurve3(h,h.clone().addScaledVector(Y,6).addScaledVector(padZ,Math.max(0,-6*padZ.y)),ja.clone().addScaledVector(padZ,8),ja));
 path.add(new LineCurve3(ja,jb));
 path.add(new CubicBezierCurve3(jb,jb.clone().addScaledVector(padZ,-8),f.clone().addScaledVector(direction,4),f));path.add(new LineCurve3(f,end));
 path.curves.forEach(c=>c.arcLengthDivisions=128);return path;
}
function endpoints(index:number,p:number,raw:MotionRaw,rover:MotionTetherRover=motionTetherOrigin){const l=motionPadTetherLinks[index],sourceWithdrawal=10*(1-ease(p/.45)),destinationWithdrawal=10*(1-ease((p-.55)/.45)),rotation=motionPadRotation(raw),female=l.kind==='female';
 const source=l.from.point.clone().addScaledVector(Y,.001+sourceWithdrawal).applyAxisAngle(Y,rover.yaw).add(new Vector3(rover.x,0,rover.z)),local=l.target.clone().addScaledVector(Y,female?-2.75+destinationWithdrawal:-destinationWithdrawal),destination=motionPadWorld(local,raw),out=Y.clone().multiplyScalar(female?1:-1).applyQuaternion(rotation),start=source.clone().addScaledVector(Y,8.05),end=destination.clone().addScaledVector(out,female?8.05:3);
 return {source,sourceRotation:new Quaternion().setFromAxisAngle(Y,rover.yaw),destination,start,end,rotation:female?rotation:rotation.clone().multiply(down),out,sourceWithdrawal,destinationWithdrawal,padZ:new Vector3(0,0,1).applyQuaternion(rotation),padX:new Vector3(1,0,0).applyQuaternion(rotation)};}
const lengths=motionPadTetherLinks.map((l,i)=>{const p=endpoints(i,1,[0,0,16384]);return route(p.start,p.end,i,l.height,l.rear,30,p.out,p.padZ,p.padX).getLength()+140;});
export function motionPadTetherPose(index:number,progress:number,raw:MotionRaw=[0,0,16384],rover:MotionTetherRover=motionTetherOrigin,bowHint?:number){if(!motionPadTetherLinks[index]||!Number.isFinite(progress)||progress<0||progress>1||![rover.x,rover.z,rover.yaw].every(Number.isFinite))throw RangeError('Unknown tether lead, progress or rover pose');const l=motionPadTetherLinks[index],p=endpoints(index,progress,raw,rover),build=(bow:number)=>route(p.start,p.end,index,l.height,l.rear,bow,p.out,p.padZ,p.padX,rover),measure=(bow:number)=>build(bow).getLength();let low=0,high=240,bow=bowHint;
 if(measure(low)>lengths[index]+.001||measure(high)<lengths[index]-.001)throw RangeError('Pad moved beyond the prepared tether reach');
 if(bow!==undefined&&Number.isFinite(bow)&&bow>=low&&bow<=high){for(let n=0;n<6;n++){const error=measure(bow)-lengths[index];if(Math.abs(error)<.0005)return{...p,curve:build(bow),bow,preparedLength:lengths[index],phase:progress===1?'Connected '+l.from.name+' → '+l.name:progress<.45?'Seat '+l.from.name:progress<.55?'Check the first end':l.kind==='female'?'Seat '+l.name:'Attach prepared '+l.name+' joint'};const a=Math.max(0,bow-.05),b=Math.min(240,bow+.05),slope=(measure(b)-measure(a))/(b-a);if(Math.abs(slope)<.01)break;bow=Math.max(low,Math.min(high,bow-error/slope));}}
 for(let n=0;n<28;n++){const mid=(low+high)/2;if(measure(mid)<lengths[index])low=mid;else high=mid;}bow=(low+high)/2;
 return {...p,curve:build(bow),bow,preparedLength:lengths[index],phase:progress===1?'Connected '+l.from.name+' → '+l.name:progress<.45?'Seat '+l.from.name:progress<.55?'Check the first end':l.kind==='female'?'Seat '+l.name:'Attach prepared '+l.name+' joint'};}

export function motionPadTetherCanReach(raw:MotionRaw,rover:MotionTetherRover){if(![rover.x,rover.z,rover.yaw].every(Number.isFinite))return false;return motionPadTetherLinks.every((l,i)=>{const p=endpoints(i,1,raw,rover),length=(bow:number)=>route(p.start,p.end,i,l.height,l.rear,bow,p.out,p.padZ,p.padX,rover).getLength();return length(0)<=lengths[i]+.001&&length(240)>=lengths[i]-.001;});}

/** Both local grounds use the opposite X side from their D2/D3 leads. The
 * feed bores are real card holes; soldering is an adult-prepared operation. */
export const motionPadGroundBranches=[-1,1].map((side,i)=>{const ground=pin('GND').setY(motionPadBoardAt[1]-2.2),start=ground.clone().add(new Vector3(side*.38,0,0)),feed=motionPadWireFeeds[i],end=new Vector3(side*24-3.81,-3,18-2.54),curve=new CurvePath<Vector3>();
 const a=start.clone().add(new Vector3(side*1.2,-1.4,0)),b=new Vector3(feed.x,4.3,feed.z-2),c=new Vector3(feed.x,3.2,feed.z),d=new Vector3(feed.x,-5,feed.z),e=new Vector3(end.x,-6, end.z);
 curve.add(new CubicBezierCurve3(start,start.clone().add(new Vector3(side*.5,-.6,0)),a,a));curve.add(new CubicBezierCurve3(a,a.clone().add(new Vector3(side*2,0,1)),b,b));curve.add(new CubicBezierCurve3(b,b.clone().add(new Vector3(0,0,1)),c.clone().add(new Vector3(0,1,0)),c));curve.add(new LineCurve3(c,d));curve.add(new CubicBezierCurve3(d,d.clone().add(new Vector3(0,-2,0)),e.clone().add(new Vector3(-side*3,0,0)),e));curve.add(new LineCurve3(e,end));
 return{id:i===0?'enable':'grip',owner:i===0?'motion-pad-enable-leads':'motion-pad-grip-leads',start,end,curve,feed,label:(i===0?'Enable':'Gripper')+' local ground branch'};});
export const motionPadTetherParts=[...motionPadTetherLinks.flatMap(l=>['wire','source','destination'].map(kind=>({id:'motion-pad-tether-'+l.id+'-'+kind,label:kind==='wire'?l.from.name+' → '+l.name:kind==='source'?l.from.name+' · male plug':l.name+(l.kind==='female'?' · female socket':' · prepared solder joint'),description:l.why+(kind==='destination'&&l.kind==='solder'?' Adult-prepared joint at the exposed underside leg. Switch all power off before assembly.':'')}))),...motionPadGroundBranches.flatMap(l=>['wire','sensor-joint','switch-joint'].map(kind=>({id:'motion-pad-ground-'+l.id+'-'+kind,label:l.label+' · '+kind.replaceAll('-',' '),description:'Adult-prepared insulated wire joins the lower MPU GND pin to the left switch side through its own card bore. The D2/D3 signal attaches to the opposite side. Common ground runs back through the black tether; no wheel or servo current passes here.'})))];
export type MotionPadTetherAssembly={current:number;completed:number;progress:number;playing:boolean};
export const motionPadTetherInitial=():MotionPadTetherAssembly=>({current:0,completed:0,progress:0,playing:false});
export const motionPadTetherPlay=(s:MotionPadTetherAssembly,powered=false)=>powered||s.completed>s.current?s:{...s,playing:true};
export const motionPadTetherPause=(s:MotionPadTetherAssembly)=>s.playing?{...s,playing:false}:s;
export function motionPadTetherTick(s:MotionPadTetherAssembly,ms:number,powered=false){if(!Number.isFinite(ms)||ms<0||ms>100)throw RangeError('Bound fitting frame to 0–100 ms');if(powered)return motionPadTetherPause(s);if(!s.playing)return s;const progress=Math.min(1,s.progress+ms/12000);return{...s,progress,playing:progress<1,completed:progress===1?s.current+1:s.completed};}
export const motionPadTetherNext=(s:MotionPadTetherAssembly,powered=false)=>powered||s.playing||s.progress!==1||s.completed!==s.current+1||s.current===5?s:{...s,current:s.current+1,progress:0};
export const motionPadTetherPoses=(s:MotionPadTetherAssembly,preview:number|null=null)=>motionPadTetherLinks.map((_,i)=>i<s.completed?1:i===s.current?preview??s.progress:0);
