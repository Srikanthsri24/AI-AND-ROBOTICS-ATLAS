import {Matrix4,Quaternion,Vector3} from 'three';
import {bleArmOperationReady,type BleArmOperation} from './ble-arm-operation';
import {bleArmBenchAdvance,bleArmBenchSend,bleArmBenchOutputs,bleArmCalibration,bleArmDeliveredPulse,type BleArmBench} from './ble-arm-bench';
import {bleArmServoFrames} from './ble-arm-harness';
import {raGrip,raGripFinger} from './rover-arm-gripper';
import {armKeys} from './ble-arm';
export const bleArmFoamSize=[33,12,18] as const;
export const bleArmPickupUnits=[-24,-24,-24,-24,0,0] as const;
export const bleArmDropUnits=[24,-24,-24,-24,0,0] as const;
export function bleArmAnglesAtUnits(units:readonly number[]){return bleArmCalibration.map((c,i)=>{const p=bleArmDeliveredPulse(1500+8*units[i]);return c.angleA+(p-c.pulseA)/(c.pulseB-c.pulseA)*(c.angleB-c.angleA);});}
/** The same case hierarchy, rack lift, pad centre and pitch radius as the mesh. */
export function bleArmGripFrame(angles:readonly number[]){return bleArmServoFrames(angles)[5].multiply(new Matrix4().makeTranslation(0,raGripFinger.rackLift+raGripFinger.padLocalY,0));}
export const bleArmPadGap=(angles:readonly number[])=>2*(raGripFinger.openGap-raGrip.radius*angles[5]-raGripFinger.padInset-raGripFinger.padThickness/2);
export const bleArmCradleForks=[...[-7,7].flatMap(z=>[{at:[17.5,0,z],size:[2,12,2]},{at:[0,7,z],size:[35,2,2]},{at:[17.5,9,z],size:[2,6,2]}]),{at:[17.5,11,0],size:[2,2,18]}] as const;
export const bleArmTransferStations=[{id:'pickup',label:'Pickup cradle',matrix:bleArmGripFrame(bleArmAnglesAtUnits(bleArmPickupUnits)),colour:'#70b5c6'},{id:'drop',label:'Drop cradle',matrix:bleArmGripFrame(bleArmAnglesAtUnits(bleArmDropUnits)),colour:'#9371bd'}] as const;
type V3=[number,number,number];type Q4=[number,number,number,number];
export type BleArmFoam={place:'pickup'|'held'|'drop'|'fallen';position:V3;rotation:Q4;compression:number;velocity:number};
function atMatrix(matrix:Matrix4,place:BleArmFoam['place'],compression=1):BleArmFoam{const p=new Vector3(),q=new Quaternion();matrix.decompose(p,q,new Vector3());return{place,position:p.toArray() as V3,rotation:q.toArray() as Q4,compression,velocity:0};}
export const bleArmTransferSteps=[
 {id:'approach',title:'1 · Reach the pickup block',instruction:'The arm bends toward the cyan pickup cradle with its fingers open. The cradle leaves the centre of the block clear for the pads.',why:'The target is positioned inside this sketch’s actual joint limits. The prepared fork supports sit outside the fingers’ contact depth.',units:[-24,-24,-24,-24,0,0],part:'ble-arm-transfer-pickup-forks'},
 {id:'grip',title:'2 · Close onto the foam',instruction:'Watch both pads approach the block. The block is gripped only when the opposed pads actually reach its two faces.',why:'The two racks close symmetrically. A small authored foam compression follows the real gap; reaching a scripted time alone cannot attach the block.',units:[-24,-24,-24,-24,0,14],part:'ble-arm-transfer-foam'},
 {id:'lift',title:'3 · Lift clear of the cradle',instruction:'The shoulder raises the gripped block above the fork supports. The block follows the moving gripper frame.',why:'Lifting before turning keeps the held block clear of the pickup supports.',units:[-24,-16,-24,-24,0,14],part:'ble-arm-transfer-foam'},
 {id:'carry',title:'4 · Carry to the purple cradle',instruction:'The base turns while the fingers remain closed. Follow the block across the work area.',why:'Only actual delivered pulses move the joints. The held block keeps its contact position relative to the two pads.',units:[24,-16,-24,-24,0,14],part:'ble-arm-transfer-foam'},
 {id:'lower',title:'5 · Lower onto the drop supports',instruction:'The shoulder lowers the block into the purple cradle while the pads still hold it.',why:'The receiving forks match the reachable placement pose and support the block outside the pads’ central contact area.',units:[24,-24,-24,-24,0,14],part:'ble-arm-transfer-drop-forks'},
 {id:'release',title:'6 · Open and leave the block',instruction:'The pads open. The block stays on the purple supports once the actual gap becomes wider than the foam.',why:'Release is accepted at the receiving cradle only when the block is aligned there. Opening elsewhere does not teleport it to the target.',units:[24,-24,-24,-24,0,0],part:'ble-arm-transfer-foam'},
 {id:'home',title:'7 · Return the empty arm',instruction:'H returns the empty arm to its starting commands. The transferred block remains on the purple cradle.',why:'The completed result requires an actual pickup, held carry and supported release, followed by settled home outputs.',units:[0,0,0,0,0,0],part:'ble-arm-transfer-drop-forks'},
] as const;
export type BleArmTransfer={bench:BleArmBench;block:BleArmFoam;mode:'ready'|'playing'|'paused'|'complete'|'error';step:number;dwell:number;message:string};
export function bleArmTransferInitial(operation:BleArmOperation):BleArmTransfer{if(!bleArmOperationReady(operation))throw new Error('Complete all assembled-arm operating checks before the transfer trial');return{bench:operation.bench,block:atMatrix(bleArmTransferStations[0].matrix,'pickup'),mode:'ready',step:0,dwell:0,message:''};}
function batch(bench:BleArmBench,step:number){if(step===6)return'H';const target=bleArmTransferSteps[step].units;let text='';for(let i=0;i<6;i++){const delta=target[i]-bench.controller.target[i];if(delta%2)throw new Error('Transfer targets must use actual two-unit UART jogs');text+=(delta>0?armKeys[i]:armKeys[i].toUpperCase()).repeat(Math.abs(delta)/2);}return text;}
export function bleArmTransferPlay(s:BleArmTransfer):BleArmTransfer{
 if(s.mode==='paused')return{...s,mode:'playing'};if(s.mode!=='ready')return s;
 if(!s.bench.logic||!s.bench.servo||!s.bench.connected||!s.bench.uart||!s.bench.controller.armed)throw new Error('Keep the checked controller, source and UART connection enabled');
 return{...s,mode:'playing',bench:bleArmBenchSend(s.bench,batch(s.bench,0))};
}
export const bleArmTransferPause=(s:BleArmTransfer):BleArmTransfer=>s.mode==='playing'?{...s,mode:'paused'}:s;
const near=(position:Vector3,rotation:Quaternion,matrix:Matrix4)=>{const p=new Vector3(),q=new Quaternion();matrix.decompose(p,q,new Vector3());return position.distanceTo(p)<.8&&rotation.angleTo(q)<.02;};
/** Contact update is independent of storyboard progress. Both opposed pad faces
 * must reach the aligned block; opening away from a cradle releases to gravity. */
export function bleArmTransferContact(s:BleArmTransfer,ms:number):BleArmTransfer{
 const frame=bleArmGripFrame(s.bench.pose.angles),gap=bleArmPadGap(s.bench.pose.angles),position=new Vector3(...s.block.position),rotation=new Quaternion(...s.block.rotation);let block=s.block;
 if(block.place==='held'){
  block=atMatrix(frame,'held',Math.min(1,gap/bleArmFoamSize[0]));
  if(gap>bleArmFoamSize[0]+.05){const p=new Vector3(...block.position),q=new Quaternion(...block.rotation),station=bleArmTransferStations.find(st=>near(p,q,st.matrix));block=station?atMatrix(station.matrix,station.id):{...block,place:'fallen',compression:1};}
 }else if(block.place==='pickup'||block.place==='drop'){
  const local=position.clone().applyMatrix4(frame.clone().invert()),q=new Quaternion();frame.decompose(new Vector3(),q,new Vector3());
  if(Math.abs(local.x)<.4&&Math.abs(local.y)<.4&&Math.abs(local.z)<.4&&rotation.angleTo(q)<.015&&gap<=bleArmFoamSize[0]&&gap>=bleArmFoamSize[0]*.85&&s.bench.logic&&s.bench.servo&&bleArmBenchOutputs(s.bench)[5].status==='tracking')block=atMatrix(frame,'held',Math.min(1,gap/bleArmFoamSize[0]));
 }else{
  const dt=ms/1000,velocity=block.velocity+9800*dt,p=new Vector3(...block.position);p.y-=block.velocity*dt+4900*dt*dt;
  const m=new Matrix4().makeRotationFromQuaternion(rotation),e=m.elements,half=bleArmFoamSize.map(v=>v/2),extent=Math.abs(e[1])*half[0]+Math.abs(e[5])*half[1]+Math.abs(e[9])*half[2];const onBench=p.x>=-465&&p.x<=335&&p.z>=-250&&p.z<=410,floor=(onBench?-12:-220)+extent;
  block={...block,position:[p.x,Math.max(floor,p.y),p.z],velocity:p.y<=floor?0:velocity};
 }
 return{...s,block};
}
function settled(s:BleArmTransfer){const target=bleArmTransferSteps[s.step].units,outputs=bleArmBenchOutputs(s.bench);return!s.bench.queue.length&&!s.bench.radioQueue.length&&s.bench.pose.status.every(v=>v==='settled')&&target.every((v,i)=>s.bench.controller.current[i]===v&&s.bench.controller.target[i]===v&&outputs[i].pulseUs!==null);}
export function bleArmTransferAdvance(previous:BleArmTransfer,ms:number):BleArmTransfer{
 if(!Number.isFinite(ms)||ms<0||ms>60000)throw new RangeError('Use a finite transfer interval up to one minute');if(previous.mode!=='playing')return previous;let s=previous,remaining=ms;
 while(remaining>0&&s.mode==='playing'){
  const dt=Math.min(5,remaining);remaining-=dt;s=bleArmTransferContact({...s,bench:bleArmBenchAdvance(s.bench,dt)},dt);
  if(!settled(s)){s={...s,dwell:0};continue;}
  if(s.step>=1&&s.step<=4&&s.block.place!=='held')return{...s,mode:'error',message:'The pads did not retain the block. Reset the trial and inspect the actual pickup alignment.'};
  if(s.step>=5&&s.block.place!=='drop')return{...s,mode:'error',message:'The block was not released onto the receiving supports. The demo cannot mark this transfer complete.'};
  s={...s,dwell:s.dwell+dt};if(s.dwell<1200)continue;
  if(s.step===6)return{...s,mode:'complete',message:'Block transferred: picked up, carried, released on the purple cradle and the empty arm returned home.'};
  const step=s.step+1,text=batch(s.bench,step);s={...s,step,dwell:0,bench:text?bleArmBenchSend(s.bench,text):s.bench};
 }
 return s;
}
