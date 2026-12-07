import {Box3,Matrix3,Matrix4,Quaternion,Ray,Vector3} from 'three';
import {OBB} from 'three/addons/math/OBB.js';
import {MotionPickRuntime} from './motion-pick-runtime';
import {MotionPickStartup} from './motion-pick-startup';
import {motionPadSample,motionRawForAngles,type MotionPickController} from './motion-pick-controller';
import {motionLiftPose,motionJawPose,motionMechanism} from './motion-pick-mechanism';
import {motionSonar} from './motion-pick-sonar';
import {motionLogicConnected} from './motion-pick-sources';

export type MotionVehiclePose={x:number;z:number;yaw:number};
export type MotionOperationInput={pitch:number;roll:number;enable:boolean;gripper:boolean;wheelOn:boolean;servoOn:boolean;usbOn:boolean;unoUsbWithdrawal:number;bankUsbWithdrawal:number;badRead:boolean};
export const motionOperationInput=():MotionOperationInput=>({pitch:0,roll:0,enable:false,gripper:false,wheelOn:false,servoOn:false,usbOn:false,unoUsbWithdrawal:12,bankUsbWithdrawal:12,badRead:false});
export const motionOperationScene={wall:new Box3(new Vector3(-220,0,-350),new Vector3(220,240,-320)),foamSize:new Vector3(32,42,22),foamStart:new Vector3(0,21,-194),wheelRadius:32.5,track:200,maxWheelRadiansPerSecond:5,servoDegreesPerSecond:180};
const Y=new Vector3(0,1,0),identity=new Quaternion();
export function motionVehicleMatrix(p:MotionVehiclePose){return new Matrix4().compose(new Vector3(p.x,0,p.z),new Quaternion().setFromAxisAngle(Y,p.yaw),new Vector3(1,1,1));}
export function motionCarrierMatrix(p:MotionVehiclePose,lift:number){const a=motionLiftPose(lift);return motionVehicleMatrix(p).multiply(new Matrix4().compose(new Vector3(...a.tip),new Quaternion().setFromAxisAngle(new Vector3(1,0,0),a.angle),new Vector3(1,1,1)));}
export function motionGripperPadMatrix(side:-1|1,p:MotionVehiclePose,lift:number,jaw:number){const j=motionJawPose(jaw);return motionCarrierMatrix(p,lift).multiply(new Matrix4().makeTranslation(side*36,5,-20)).multiply(new Matrix4().makeRotationY(side*j.theta)).multiply(new Matrix4().makeTranslation(-side*5,-9,-45));}
export type MotionSonarReading={distanceMm:number|null;kind:'wall'|'payload'|null;origin:Vector3;point:Vector3|null;blockedFaceRays:number};
export type MotionFoamState={position:Vector3;rotation:Quaternion;velocity:Vector3;held:boolean;compression:number;grabs:number;placements:number;relative:Matrix4|null;settled:boolean};
/** Authored scene dynamics, in mm and microseconds. The controller adapter is
 * unchanged: source outputs arrive through its timed write callback. Nominal
 * motion rates, soft-foam compression and settling are teaching approximations. */
export class MotionPickOperation {
 nowUs=0;
 vehicle:MotionVehiclePose={x:0,z:0,yaw:0};
 leftAngle=0;rightAngle=0;casterAngle=0;
 lift=90;jaw=70;
 input=motionOperationInput();
 startup:MotionPickStartup|null=null;
 runtime:MotionPickRuntime|null=null;
 controller:MotionPickController|null=null;
 accepted=0;
 boundary=false;
 movementAllowed:((pose:MotionVehiclePose)=>boolean)|null=null;
 lastSonar:MotionSonarReading={distanceMm:null,kind:null,origin:new Vector3(13,motionSonar.centre[1],motionSonar.frontZ),point:null,blockedFaceRays:0};
 foam:MotionFoamState={position:motionOperationScene.foamStart.clone(),rotation:new Quaternion(),velocity:new Vector3(),held:false,compression:1,grabs:0,placements:0,relative:null,settled:true};
 private physicalUs=0;
 private logicWasOn=false;
 private applied:MotionPickController|null=null;
 private pendingSonar=this.lastSonar;
 get logicOn(){return motionLogicConnected(this.input.usbOn,this.input.unoUsbWithdrawal,this.input.bankUsbWithdrawal);}
 resetController(){this.startup=this.logicOn?new MotionPickStartup({startUs:this.nowUs,wakeAck:!this.input.badRead}):null;this.runtime=null;this.controller=null;this.applied=null;this.accepted=0;}
 private foamMatrix(){return new Matrix4().compose(this.foam.position,this.foam.rotation,new Vector3(this.foam.compression,1,1));}
 private foamBox(){return new OBB(new Vector3(),motionOperationScene.foamSize.clone().multiplyScalar(.5),new Matrix3()).applyMatrix4(this.foamMatrix());}
 readSonar():MotionSonarReading {
  const car=motionVehicleMatrix(this.vehicle),direction=new Vector3(0,0,-1).transformDirection(car),centre=new Vector3(13,motionSonar.centre[1],motionSonar.frontZ).applyMatrix4(car),foamInverse=this.foamMatrix().invert(),foamLocal=new Box3(motionOperationScene.foamSize.clone().multiplyScalar(-.5),motionOperationScene.foamSize.clone().multiplyScalar(.5));
  let best=Infinity,kind:MotionSonarReading['kind']=null,point:Vector3|null=null,origin=centre.clone(),blockedFaceRays=0;
  for(let i=0;i<9;i++){const r=i===0?0:7,a=(i-1)*Math.PI/4,o=new Vector3(13+r*Math.cos(a),motionSonar.centre[1]+r*Math.sin(a),motionSonar.frontZ).applyMatrix4(car),ray=new Ray(o,direction),wall=ray.intersectBox(motionOperationScene.wall,new Vector3()),payload=this.foam.held?ray.clone().applyMatrix4(foamInverse).intersectBox(foamLocal,new Vector3()):null;
   if(payload){payload.applyMatrix4(this.foamMatrix());blockedFaceRays++;const d=o.distanceTo(payload);if(d<best){best=d;point=payload;kind='payload';origin=o;}}
   if(wall){const d=o.distanceTo(wall);if(d<best){best=d;point=wall;kind='wall';origin=o;}}
  }
  return{distanceMm:best<=12000/58*10?best:null,kind:best<=12000/58*10?kind:null,point:best<=12000/58*10?point:null,origin,blockedFaceRays};
 }
 private physical(toUs:number){
  while(this.physicalUs<toUs){const next=Math.min(toUs,this.physicalUs+5000),dt=(next-this.physicalUs)/1e6,s=this.applied,drive=this.logicOn&&this.input.wheelOn&&!!s?.standby,left=drive?s!.left*s!.leftPwm/255*motionOperationScene.maxWheelRadiansPerSecond:0,right=drive?s!.right*s!.rightPwm/255*motionOperationScene.maxWheelRadiansPerSecond:0,vl=left*32.5,vr=right*32.5,v=(vl+vr)/2,turn=(vr-vl)/200*dt,mid=this.vehicle.yaw+turn/2;
   const candidate={x:this.vehicle.x-Math.sin(mid)*v*dt,z:this.vehicle.z-Math.cos(mid)*v*dt,yaw:this.vehicle.yaw+turn};this.boundary=Math.abs(candidate.x)>180||candidate.z< -165||candidate.z>145||!!((v||turn)&&this.movementAllowed&&!this.movementAllowed(candidate));if(!this.boundary)this.vehicle=candidate;
   this.leftAngle-=left*dt;this.rightAngle-=right*dt;this.casterAngle-=v/10*dt;
   const oldJaw=this.jaw;if(this.logicOn&&this.input.servoOn){const step=motionOperationScene.servoDegreesPerSecond*dt,targetLift=s?.liftAngle??90,targetJaw=s?.jawAngle??70;this.lift+=Math.sign(targetLift-this.lift)*Math.min(step,Math.abs(targetLift-this.lift));this.jaw+=Math.sign(targetJaw-this.jaw)*Math.min(step,Math.abs(targetJaw-this.jaw));}
   if(this.foam.held){const before=this.foam.position.clone(),matrix=motionCarrierMatrix(this.vehicle,this.lift).multiply(this.foam.relative!),scale=new Vector3();matrix.decompose(this.foam.position,this.foam.rotation,scale);this.foam.velocity.copy(this.foam.position).sub(before).divideScalar(dt);this.foam.compression=Math.max(.8,Math.min(1,motionJawPose(this.jaw).contactGap/motionOperationScene.foamSize.x));
    if(motionJawPose(this.jaw).contactGap>motionOperationScene.foamSize.x+5){this.foam.held=false;this.foam.relative=null;this.foam.settled=false;}
   }else{
    if(!this.foam.settled){this.foam.velocity.y-=9810*dt;this.foam.position.addScaledVector(this.foam.velocity,dt);const corners=[];for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1])corners.push(new Vector3(x*16,y*21,z*11).applyQuaternion(this.foam.rotation));const low=Math.min(...corners.map(v=>v.y));if(this.foam.position.y+low<=0){this.foam.position.y=-low;this.foam.velocity.set(0,0,0);this.foam.rotation.slerp(identity,Math.min(1,dt*12));const half=motionOperationScene.foamSize.clone().multiplyScalar(.5),m=new Matrix4().makeRotationFromQuaternion(this.foam.rotation),a=new Matrix3().setFromMatrix4(m).elements;this.foam.position.y=Math.abs(a[1])*half.x+Math.abs(a[4])*half.y+Math.abs(a[7])*half.z;if(this.foam.rotation.angleTo(identity)<.002){this.foam.rotation.identity();this.foam.position.y=21;this.foam.settled=true;this.foam.placements++;}}}
    this.foam.compression+=(1-this.foam.compression)*Math.min(1,dt*12);
    if(this.jaw>oldJaw&&this.logicOn&&this.input.servoOn&&motionJawPose(this.jaw).contactGap<=motionOperationScene.foamSize.x+2){const box=this.foamBox(),pads=([-1,1] as const).map(side=>new OBB(new Vector3(),new Vector3(1,10,10),new Matrix3()).applyMatrix4(motionGripperPadMatrix(side,this.vehicle,this.lift,this.jaw)));if(pads.every(p=>p.intersectsOBB(box))){this.foam.held=true;this.foam.relative=motionCarrierMatrix(this.vehicle,this.lift).invert().multiply(this.foamMatrix());this.foam.grabs++;this.foam.settled=false;}}
   }
   this.physicalUs=next;
  }
 }
 advance(ms:number,input:MotionOperationInput){if(!Number.isFinite(ms)||ms<0||ms>100)throw RangeError('Advance operation by 0–100 ms');motionRawForAngles(input.pitch,input.roll);this.input={...input};const toUs=this.nowUs+Math.round(ms*1000),logic=this.logicOn;
  if(logic&&!this.logicWasOn)this.resetController();if(!logic){this.startup=null;this.runtime=null;this.controller=null;this.applied=null;this.accepted=0;}
  this.logicWasOn=logic;
  if(this.startup&&!this.startup.result){this.startup.advance(toUs,at=>{this.physical(at);return motionPadSample(motionRawForAngles(this.input.pitch,this.input.roll),{enable:this.input.enable,ack:!this.input.badRead,bytes:this.input.badRead?0:6});});this.accepted=this.startup.accepted;}
  if(this.startup?.result&&!this.runtime){this.controller=this.startup.result;this.applied=this.controller;this.runtime=new MotionPickRuntime(this.controller);}
  if(this.runtime){this.runtime.advance(toUs,(at)=>{this.physical(at);this.pendingSonar=this.readSonar();const pulse=this.pendingSonar.distanceMm===null?0:Math.round(this.pendingSonar.distanceMm/10*58);return{pad:motionPadSample(motionRawForAngles(this.input.pitch,this.input.roll),{enable:this.input.enable,ack:!this.input.badRead,bytes:this.input.badRead?0:6}),gripper:this.input.gripper,echoUs:pulse,echoCostUs:pulse||12000};},event=>{this.physical(event.atUs);this.applied=event.state;this.controller=event.state;if(event.state.pinged)this.lastSonar=this.pendingSonar;});}
  this.physical(toUs);this.nowUs=toUs;return this;
 }
}

export const motionDemoCaptions={
 connect:['Connect logic power','Watch the USB-A and USB-B ends seat before turning on the logic bank. The two actuator sources stay off.'],
 calibrate:['Keep the pad level','Enable is released while the retained program checks 24 stable accelerometer samples.'],
 power:['Ready for motion','The separate wheel and 5V servo sources are on. D9/D10 are command wires; the servo motors use the separate supply.'],
 approach:['Tilt forward and hold Enable','The wheels follow the retained 90/255 request. The sonar reads the broad target behind the foam block.'],
 releaseDrive:['Obstacle stop','The program has blocked forward travel below 18 cm. Release Enable before changing to gripper mode.'],
 lower:['Lower the gripper','In gripper mode, a backward pad tilt lowers D9. The wheels stay stopped.'],
 releaseLower:['Line up the jaws','The foam must lie between the actual pad surfaces. It will not jump into the gripper.'],
 close:['Close around the foam','A sideways tilt changes D10. Both pads must touch before the soft block can be carried.'],
 holdGrip:['A real contact check','The block is held by the modeled jaws. Its width compresses slightly as they close.'],
 lift:['Lift the block','A forward tilt changes D9 while the gripper stays closed. Watch the moving carrier and its lead.'],
 releaseLift:['Return to driving mode','Release Enable before releasing Gripper mode. The program enforces this order.'],
 reverse:['Carry it back','Reverse remains available even near an obstacle. The payload follows the carrier instead of teleporting.'],
 releaseReverse:['Stop before placing','Release Enable and select gripper mode again.'],
 lowerPlace:['Lower onto the bench','The carrier returns to the checked low position before opening the jaws.'],
 releasePlace:['Ready to release','The block is near the work surface; the wheel outputs remain stopped.'],
 open:['Open the jaws','The block is released when the actual gap is wide enough, then settles onto the surface.'],
 releaseFinal:['Release Enable','Return the pad to level and wait for the program to stop every wheel output.'],
 done:['Pick, carry and place complete','The foam is back on the bench. The pad is level and Enable is released.'],
 failed:['Pause and check the setup','The source program or physical contact check could not complete this action. Reset the demonstration before trying again.']
} as const;
export type MotionDemoPhase=keyof typeof motionDemoCaptions;
/** Adaptive input choreography. It operates the same pad/power inputs as the
 * manual controls and never writes motor states or attaches the payload. */
export class MotionPickDemonstration {
 readonly operation=new MotionPickOperation();
 phase:MotionDemoPhase='connect';
 phaseAtUs=0;
 maxBlockedFaceRays=0;
 private change(phase:MotionDemoPhase){this.phase=phase;this.phaseAtUs=this.operation.nowUs;}
 private controls(){const o=this.operation,t=(o.nowUs-this.phaseAtUs)/1e6,c={...motionOperationInput(),unoUsbWithdrawal:0,bankUsbWithdrawal:0,usbOn:true,wheelOn:true,servoOn:true};
  if(this.phase==='connect'){const ease=(n:number)=>{const x=Math.max(0,Math.min(1,n));return x*x*(3-2*x);};return{...c,usbOn:false,wheelOn:false,servoOn:false,bankUsbWithdrawal:12*(1-ease(t/.8)),unoUsbWithdrawal:12*(1-ease((t-.8)/.8))};}
  if(this.phase==='calibrate')return{...c,wheelOn:false,servoOn:false};
  if(this.phase==='approach')return{...c,pitch:25,enable:true};
  if(this.phase==='reverse')return{...c,pitch:-25,enable:true};
  if(['lower','lowerPlace'].includes(this.phase))return{...c,pitch:-25,enable:true,gripper:true};
  if(this.phase==='close')return{...c,roll:25,enable:true,gripper:true};
  if(this.phase==='open')return{...c,roll:-25,enable:true,gripper:true};
  if(this.phase==='lift')return{...c,pitch:25,enable:true,gripper:true};
  return{...c,gripper:!['power','releaseLift','failed'].includes(this.phase)};
 }
 advance(ms:number){const o=this.operation;o.advance(ms,this.controls());this.maxBlockedFaceRays=Math.max(this.maxBlockedFaceRays,o.lastSonar.blockedFaceRays);const t=(o.nowUs-this.phaseAtUs)/1e6,s=o.controller;
  switch(this.phase){
   case'connect':if(t>=1.65)this.change('calibrate');break;
   case'calibrate':if(s?.calibrated)this.change('power');else if(s&&!s.calibrated)this.change('failed');break;
   case'power':if(t>=.5)this.change('approach');break;
   case'approach':if(s&&s.clearance>=0&&s.clearance<18&&!s.left)this.change('releaseDrive');else if(t>8)this.change('failed');break;
   case'releaseDrive':if(t>=.25)this.change('lower');break;
   case'lower':if(o.lift<=70.01)this.change('releaseLower');break;
   case'releaseLower':if(t>=.25)this.change('close');break;
   case'close':if(o.jaw>=109.99){if(o.foam.held)this.change('holdGrip');else this.change('failed');}break;
   case'holdGrip':if(t>=.5)this.change('lift');break;
   case'lift':if(o.lift>=111.99)this.change('releaseLift');break;
   case'releaseLift':if(t>=.25)this.change('reverse');break;
   case'reverse':if(o.vehicle.z>=-1)this.change('releaseReverse');else if(t>8)this.change('failed');break;
   case'releaseReverse':if(t>=.25)this.change('lowerPlace');break;
   case'lowerPlace':if(o.lift<=70.01)this.change('releasePlace');break;
   case'releasePlace':if(t>=.25)this.change('open');break;
   case'open':if(o.jaw<=70.01&&o.foam.settled&&!o.foam.held)this.change('releaseFinal');break;
   case'releaseFinal':if(t>=.25&&s&&!s.enabled&&!s.leftPwm&&!s.rightPwm)this.change('done');break;
  }
  return this;
 }
}
