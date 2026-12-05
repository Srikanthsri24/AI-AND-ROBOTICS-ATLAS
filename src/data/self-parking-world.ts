import {parkingControllerSetup,parkingControllerLoop,parkingControl,type ParkingController} from './self-parking-controller';
/** Prepared 160 × 240 mm two-wheel classroom kit. World axes: right +X, forward −Z. */
export const parkingKit={chassisWidth:160,chassisLength:240,track:190,wheelRadius:32.5,wheelWidth:22.5,axleZ:-25,footprint:{halfWidth:106.25,front:-134,rear:134},sensorY:84,sensors:[{key:'side',x:93.3,z:-5,dx:1,dz:0},{key:'front',x:0,z:-133.3,dx:0,dz:-1},{key:'rear',x:0,z:133.3,dx:0,dz:1}],maxWheelMmPerSecond:900} as const;
export const parkingEchoLimitMm=parkingControl.echoTimeoutUs/5.8;
export const parkingSensorBoards=[{key:'side',at:[81,84,-5] as[number,number,number],yaw:Math.PI/2},{key:'front',at:[0,84,-121] as[number,number,number],yaw:Math.PI},{key:'rear',at:[0,84,121] as[number,number,number],yaw:0}] as const;
export type ParkingPose={x:number;z:number;yaw:number;leftAngle:number;rightAngle:number};
export type ParkingTarget={id:string;x0:number;x1:number;z0:number;z1:number;height:number};
export type ParkingCourse={gapMm:number;targets:ParkingTarget[]};
export function parkingCourse(narrow=false,obstacle=false):ParkingCourse{const gapMm=narrow?450:1300;return{gapMm,targets:[{id:'first-curb',x0:130,x1:550,z0:0,z1:700,height:150},{id:'second-curb',x0:130,x1:550,z0:-2000,z1:-gapMm,height:150},{id:'outer-bay-wall',x0:550,x1:570,z0:-2000,z1:700,height:150},{id:'front-target',x0:-140,x1:125,z0:-1770,z1:-1750,height:150},{id:'rear-target',x0:-140,x1:125,z0:700,z1:720,height:150},...(obstacle?[{id:'bay-obstacle',x0:300,x1:450,z0:-700,z1:-500,height:150}]:[])]};}
export function parkingPose():ParkingPose{return{x:0,z:150,yaw:0,leftAngle:0,rightAngle:0};}
function rotate(x:number,z:number,yaw:number){return{x:x*Math.cos(yaw)+z*Math.sin(yaw),z:-x*Math.sin(yaw)+z*Math.cos(yaw)};}
/** Midpoint between the two can faces is the equivalent acoustic origin.
 * Central-ray echo approximation against the same broad target faces used by the 3D scene. */
export function parkingSonar(p:ParkingPose,sensor:number,course:ParkingCourse){const s=parkingKit.sensors[sensor];if(!s)throw new RangeError('Unknown parking sonar');const local=rotate(s.x,s.z,p.yaw),direction=rotate(s.dx,s.dz,p.yaw),origin={x:p.x+local.x,z:p.z+local.z};let nearest=Infinity,hit:string|null=null;
 for(const b of course.targets){if(b.height<parkingKit.sensorY)continue;let enter=0,exit=parkingEchoLimitMm;for(const axis of['x','z'] as const){const low=axis==='x'?b.x0:b.z0,high=axis==='x'?b.x1:b.z1,o=origin[axis],d=direction[axis];if(Math.abs(d)<1e-10){if(o<low||o>high){exit=-1;break;}}else{const a=(low-o)/d,c=(high-o)/d;enter=Math.max(enter,Math.min(a,c));exit=Math.min(exit,Math.max(a,c));}}if(exit>=enter&&enter<nearest){nearest=enter;hit=b.id;}}
 const echoUs=Number.isFinite(nearest)?Math.max(1,Math.floor(nearest*5.8)):0;return{origin,direction,distanceMm:Number.isFinite(nearest)?nearest:null,echoUs:echoUs<=13000?echoUs:0,hit};}
/** Oriented footprint vs rendered axis-aligned card targets, including protruding sonar cans. */
export function parkingCollision(p:ParkingPose,course:ParkingCourse){const f=parkingKit.footprint,corners=[[-f.halfWidth,f.front],[f.halfWidth,f.front],[f.halfWidth,f.rear],[-f.halfWidth,f.rear]].map(([x,z])=>{const q=rotate(x,z,p.yaw);return{x:p.x+q.x,z:p.z+q.z};}),axes=[{x:1,z:0},{x:0,z:1},rotate(1,0,p.yaw),rotate(0,1,p.yaw)];for(const b of course.targets){const other=[{x:b.x0,z:b.z0},{x:b.x1,z:b.z0},{x:b.x1,z:b.z1},{x:b.x0,z:b.z1}];if(axes.every(a=>{const one=corners.map(c=>c.x*a.x+c.z*a.z),two=other.map(c=>c.x*a.x+c.z*a.z);return Math.max(...one)>Math.min(...two)&&Math.max(...two)>Math.min(...one);}))return b.id;}return null;}
export function parkingInsideBay(p:ParkingPose,course:ParkingCourse){const f=parkingKit.footprint;return[[-f.halfWidth,f.front],[f.halfWidth,f.front],[f.halfWidth,f.rear],[-f.halfWidth,f.rear]].every(([x,z])=>{const q=rotate(x,z,p.yaw);return p.x+q.x>=130&&p.x+q.x<=550&&p.z+q.z>=-course.gapMm&&p.z+q.z<=0;});}
/** Signed wheel speeds in mm/s; integrate about the actual wheel axle, 25 mm ahead of the chassis datum. */
export function parkingDriveStep(p:ParkingPose,left:number,right:number,dt:number):ParkingPose{if([left,right,dt].some(n=>!Number.isFinite(n))||dt<0||dt>.1)throw new RangeError('Invalid parking drive substep');const v=(left+right)/2,w=(right-left)/parkingKit.track,mid=p.yaw+w*dt/2,yaw=p.yaw+w*dt,axle=rotate(0,parkingKit.axleZ,p.yaw),nextAxle=rotate(0,parkingKit.axleZ,yaw);return{...p,x:p.x+axle.x-v*Math.sin(mid)*dt-nextAxle.x,z:p.z+axle.z-v*Math.cos(mid)*dt-nextAxle.z,yaw,leftAngle:p.leftAngle-left/parkingKit.wheelRadius*dt,rightAngle:p.rightAngle-right/parkingKit.wheelRadius*dt};}
export type ParkingWorld={controller:ParkingController;pose:ParkingPose;now:number;accumulator:number;collision:string|null;powered:boolean;samples:[number,number,number];pending:{until:number;controller:ParkingController;echo:{sensor:number;at:number;distanceMm:number|null;hit:string|null}}|null;lastEcho:{sensor:number;at:number;distanceMm:number|null;hit:string|null}|null};
export function parkingWorldInitial():ParkingWorld{return{controller:parkingControllerSetup(),pose:parkingPose(),now:0,accumulator:0,collision:null,powered:true,samples:[0,0,0],pending:null,lastEcho:null};}
/** Ideal equal-diameter, no-slip differential drive, 5 ms bounded substeps.
 * Pulse waits keep previous motor outputs active; the next loop waits for the echo/timeout.
 * Speed is an illustrative calibration, not a measured RPM or stopping-distance guarantee. */
export function parkingWorldAdvance(previous:ParkingWorld,dtMs:number,input:{pressed:boolean;motorPower:boolean;logicPower:boolean;course:ParkingCourse;missing?:readonly number[];paused?:boolean;speedScale?:number}):ParkingWorld{
 if(!Number.isFinite(dtMs)||dtMs<0||dtMs>100||!Number.isFinite(input.speedScale??1)||(input.speedScale??1)<=0||(input.speedScale??1)>2)throw new RangeError('Use a bounded parking frame and calibration');
 if(input.paused)return previous;
 let s={...previous,pose:{...previous.pose},samples:[...previous.samples] as[number,number,number],accumulator:previous.accumulator+dtMs};
 if(input.logicPower&&!previous.powered){s.controller=parkingControllerSetup(input.pressed);s.now=0;s.lastEcho=null;s.pending=null;s.samples=[0,0,0];}s.powered=input.logicPower;
 while(s.accumulator>=5){s.accumulator-=5;s.now=(s.now+5)>>>0;
  if(!input.logicPower)s.pending=null;
  else if(s.pending){if(((s.now-s.pending.until)>>>0)<0x80000000){s.controller=s.pending.controller;s.lastEcho=s.pending.echo;s.samples[s.pending.echo.sensor]++;s.pending=null;}}
  else{const echoes=parkingKit.sensors.map((_,i)=>input.missing?.includes(i)?0:parkingSonar(s.pose,i,input.course).echoUs) as[number,number,number],duration=echoes[s.controller.nextSensor],latency=Math.ceil(((duration||13000)+10)/1000),next=parkingControllerLoop(s.controller,{now:s.now,pressed:input.pressed,echoUs:echoes,pingElapsedMs:latency});
   if(next.sampled===null)s.controller=next;
   else{const ray=parkingSonar(s.pose,next.sampled,input.course),echo={sensor:next.sampled,at:next.clock,distanceMm:input.missing?.includes(next.sampled)?null:ray.distanceMm,hit:input.missing?.includes(next.sampled)?null:ray.hit};s.pending={until:next.clock,controller:next,echo};}
  }
  if(input.logicPower&&input.motorPower&&s.controller.standby&&!s.collision){const factor=parkingKit.maxWheelMmPerSecond/255*(input.speedScale??1),left=s.controller.left*factor,right=s.controller.right*factor,next=parkingDriveStep(s.pose,left,right,.005);const hit=parkingCollision(next,input.course);if(hit)s.collision=hit;else s.pose=next;}
 }
 return s;
}
