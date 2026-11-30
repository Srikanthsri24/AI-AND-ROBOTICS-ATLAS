import{tiltSerialBegin,tiltSerialFrame,type TiltSerialTransfer}from'./tilt-serial-transfer';
import{tiltRigInitial,tiltRigGravity}from'./tilt-snapshot-rig';
import{tiltSnapshotInitial,tiltSnapshotInputs,tiltSnapshotPower,tiltSnapshotReset}from'./tilt-snapshot-runtime';
import{tiltRigWorldAdvance,type TiltRigWorld}from'./tilt-rig-world';
/** Physical connection ledger for the learner-facing rig. Each fitted lead is a
 * specified endpoint pair, rather than a free-form claim that wiring is ready.
 * The upload action represents the IDE completing its transfer, not a UART
 * bootloader timing emulator. Serial JPEG backpressure remains a separate gate. */
export const tiltWorkshopLeads=[
 {id:'supply-5v',from:'supply:+5V',to:'camera:L0',label:'External 5 V → camera 5V'},
 {id:'supply-ground',from:'supply:GND',to:'ground:1',label:'Supply return → ground tie'},
 {id:'camera-ground',from:'camera:L1',to:'ground:2',label:'Camera GND → ground tie'},
 {id:'imu-ground',from:'imu:GND',to:'ground:3',label:'IMU GND → ground tie'},
 {id:'adapter-ground',from:'adapter:GND',to:'ground:4',label:'Programmer GND → ground tie'},
 {id:'imu-power',from:'camera:R0',to:'imu:VIN',label:'Camera 3V3 → IMU VIN'},
 {id:'imu-sda',from:'camera:L3',to:'imu:SDA',label:'Camera IO13 → IMU SDA'},
 {id:'imu-scl',from:'camera:L5',to:'imu:SCL',label:'Camera IO14 → IMU SCL'},
 {id:'uart-tx',from:'adapter:TX',to:'camera:R5',label:'Programmer TX → camera U0R'},
 {id:'uart-rx',from:'adapter:RX',to:'camera:R6',label:'Camera U0T → programmer RX'},
 {id:'upload-boot',from:'camera:R2',to:'ground:5',label:'GPIO0 → ground · upload only'},
] as const;
export type TiltLeadId=typeof tiltWorkshopLeads[number]['id'];
export type TiltWorkshopSetup={leads:TiltLeadId[];supplyOn:boolean;usb:boolean;cameraSeated:boolean;firmware:boolean;boot:'off'|'loader'|'empty'|'application';transfer:TiltSerialTransfer|null;deliveries:{id:number;atUs:number;bytes:number}[];world:TiltRigWorld;notice:string};
export function tiltWorkshopInitial():TiltWorkshopSetup{return{leads:[],supplyOn:false,usb:false,cameraSeated:false,firmware:false,boot:'off',transfer:null,deliveries:[],world:{rig:tiltRigInitial(),program:tiltSnapshotInitial()},notice:'Fit the camera and project leads with the external supply switched off.'}}
export function tiltWorkshopConnections(s:TiltWorkshopSetup){const has=(id:TiltLeadId)=>s.leads.includes(id),ground=has('supply-ground')&&has('camera-ground'),powered=s.supplyOn&&has('supply-5v')&&ground,imu=powered&&has('imu-power')&&has('imu-ground')&&has('imu-sda')&&has('imu-scl'),serial=s.usb&&has('adapter-ground')&&has('camera-ground')&&has('uart-tx')&&has('uart-rx');return{powered,imu,serial,bootGrounded:has('upload-boot')&&has('camera-ground'),camera:s.cameraSeated}}
function sync(s:TiltWorkshopSetup):TiltWorkshopSetup{const c=tiltWorkshopConnections(s),previous=s.world.program.powered;let program=tiltSnapshotInputs(s.world.program,{imuConnected:c.imu,cameraReady:c.camera,frameOutcome:c.camera?'ok':'missing',angleDeg:tiltRigGravity(s.world.rig.angle).angleDeg});program=tiltSnapshotPower(program,c.powered);let next={...s,world:{...s.world,program}};if(!c.powered)return{...next,boot:'off',transfer:null};if(next.transfer&&!c.serial)next={...next,transfer:{...next.transfer,hostContinuous:false}};if(!previous)return tiltWorkshopReset(next);return next}
export function tiltWorkshopLead(s:TiltWorkshopSetup,id:TiltLeadId,fitted:boolean){if(!tiltWorkshopLeads.some(l=>l.id===id))throw new RangeError('Unknown tilt-workshop lead');return sync({...s,leads:fitted?[...new Set([...s.leads,id])]:s.leads.filter(l=>l!==id)})}
export const tiltWorkshopSupply=(s:TiltWorkshopSetup,on:boolean)=>sync({...s,supplyOn:on});
export const tiltWorkshopUsb=(s:TiltWorkshopSetup,on:boolean)=>sync({...s,usb:on});
export const tiltWorkshopCamera=(s:TiltWorkshopSetup,seated:boolean)=>sync({...s,cameraSeated:seated});
export function tiltWorkshopReset(s:TiltWorkshopSetup):TiltWorkshopSetup{const c=tiltWorkshopConnections(s);if(!c.powered)return{...s,notice:'Connect the regulated external supply and camera return before reset.'};const boot=c.bootGrounded?'loader':s.firmware?'application':'empty';let program=tiltSnapshotInputs(s.world.program,{imuConnected:c.imu,cameraReady:c.camera,frameOutcome:c.camera?'ok':'missing',angleDeg:tiltRigGravity(s.world.rig.angle).angleDeg});if(boot==='application')program=tiltSnapshotReset(program);else program={...program,ready:false,phase:'idle',nextSampleUs:Infinity};return{...s,boot,transfer:null,world:{...s.world,program},notice:boot==='loader'?'ROM upload mode. Complete the reference sketch upload, then remove GPIO0 ground and reset.':boot==='empty'?'No reference sketch uploaded. Enter upload mode before programming.':program.message}}
export function tiltWorkshopUpload(s:TiltWorkshopSetup):TiltWorkshopSetup{const c=tiltWorkshopConnections(s);if(!c.powered||s.boot!=='loader'||!c.serial)return{...s,notice:'Upload needs camera power, ROM upload mode, host USB, crossed TX/RX and shared ground.'};return{...s,firmware:true,notice:'Reference upload complete. Remove the GPIO0 ground lead and reset to run the camera clock.'}}
/** A render acknowledgement supplies the real JPEG size; no invented image
 * enters the receiver gallery. Stale acknowledgements after reset are ignored. */
export function tiltWorkshopFrame(s:TiltWorkshopSetup,id:number,bytes:number):TiltWorkshopSetup{if(!s.transfer)return s;return{...s,transfer:tiltSerialFrame(s.transfer,id,bytes)}}
export function tiltWorkshopAdvance(s:TiltWorkshopSetup,ms:number):TiltWorkshopSetup{
 if(!Number.isFinite(ms)||ms<0)throw new RangeError('Invalid station interval');const end=s.world.program.clockUs+Math.round(ms*1000);let next=s;
 while(next.world.program.clockUs<end){const clock=next.world.program.clockUs,t=next.transfer;
  if(t){if(t.endUs!==null&&t.endUs<=clock){const delivered=t.hostContinuous&&tiltWorkshopConnections(next).serial&&t.jpegBytes!==null;next={...next,transfer:null,deliveries:delivered?[...next.deliveries,{id:t.id,atUs:t.endUs,bytes:t.jpegBytes!}].slice(-20):next.deliveries,world:{...next.world,program:{...next.world.program,nextSampleUs:Math.max(clock,t.startUs+100000)}}};continue;}
   const at=Math.min(end,t.endUs??Infinity);next={...next,world:tiltRigWorldAdvance(next.world,(at-clock)/1000)};continue;}
  const at=Math.min(end,next.world.program.nextSampleUs),before=next.world.program.nextRequestId;
  next={...next,world:tiltRigWorldAdvance(next.world,(at-clock)/1000)};
  const request=next.world.program.requests.find(r=>r.id>=before);if(request){next={...next,transfer:tiltSerialBegin(request.id,request.atUs,tiltWorkshopConnections(next).serial),world:{...next.world,program:{...next.world.program,nextSampleUs:Infinity}}};}
 }
 // Complete exactly-at-end deliveries without waiting for a later UI tick.
 const t=next.transfer;if(t?.endUs!==null&&t?.endUs!==undefined&&t.endUs<=end){const delivered=t.hostContinuous&&tiltWorkshopConnections(next).serial&&t.jpegBytes!==null;next={...next,transfer:null,deliveries:delivered?[...next.deliveries,{id:t.id,atUs:t.endUs,bytes:t.jpegBytes!}].slice(-20):next.deliveries,world:{...next.world,program:{...next.world.program,nextSampleUs:Math.max(end,t.startUs+100000)}}};}return next;
}
