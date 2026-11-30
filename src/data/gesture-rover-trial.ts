import {gestureFrameFromAngles,type GestureFrame} from './gesture-rover-firmware';
import {gesturePlaybackInitial,gesturePlaybackPower,gesturePlaybackInputs,gesturePlaybackAdvance,type GesturePlayback} from './gesture-rover-playback';
import {gestureDriveInitial,gestureDriveFromPhases,type GestureDrivePose} from './gesture-rover-drive';
export type GestureTrialMode='Forward'|'Reverse'|'Left'|'Right';
export type GestureTrialPhase='calibrating'|'tilting'|'holding'|'releasing'|'coasting'|'done';
export interface GestureTrial {
 mode:GestureTrialMode;phase:GestureTrialPhase;phaseMs:number;elapsedMs:number;paused:boolean;cancelled:boolean;fault:string|null;sensorFault:GestureFrame['fault'];
 playback:GesturePlayback;aa:boolean;pitch:number;roll:number;releasePitch:number;releaseRoll:number;
 pose:GestureDrivePose;leftRate:number;rightRate:number;baseLeft:number;baseRight:number;
}
export const gestureTrialDirections:Record<GestureTrialMode,[number,number]>={Forward:[25,0],Reverse:[-25,0],Left:[0,-25],Right:[0,25]};
export function gestureTrialInitial(mode:GestureTrialMode,leftPhase=0,rightPhase=0):GestureTrial{return{mode,phase:'calibrating',phaseMs:0,elapsedMs:0,paused:false,cancelled:false,fault:null,sensorFault:'none',playback:gesturePlaybackPower(gesturePlaybackInitial(),true),aa:false,pitch:0,roll:0,releasePitch:0,releaseRoll:0,pose:gestureDriveInitial(leftPhase,rightPhase),leftRate:0,rightRate:0,baseLeft:leftPhase,baseRight:rightPhase};}
const ease=(t:number)=>{const p=Math.min(1,Math.max(0,t));return p*p*(3-2*p);};
const motor=(rate:number,target:number,seconds:number)=>{const tau=target===0?.18:.12,e=Math.exp(-seconds/tau),next=target+(rate-target)*e;return{rate:target===0&&Math.abs(next)<.005?0:next,angle:target*seconds+(rate-target)*tau*(1-e)};};
export function gestureTrialPause(s:GestureTrial):GestureTrial {if(s.phase==='done')return s;const paused=!s.paused;return{...s,paused,playback:{...s.playback,paused}};}
export function gestureTrialStop(s:GestureTrial):GestureTrial {if(s.phase==='done')return s;return{...s,phase:'releasing',phaseMs:0,paused:false,cancelled:true,aa:false,releasePitch:s.pitch,releaseRoll:s.roll,playback:gesturePlaybackInputs({...s.playback,paused:false},{enable:false})};}
function step(s:GestureTrial,ms:number):GestureTrial {
 let phase=s.phase,phaseMs=s.phaseMs+ms,pitch=s.pitch,roll=s.roll,aa=s.aa,fault=s.fault,releasePitch=s.releasePitch,releaseRoll=s.releaseRoll;
 if(phase==='tilting'){const target=gestureTrialDirections[s.mode],p=ease(phaseMs/400);pitch=target[0]*p;roll=target[1]*p;}
 if(phase==='releasing'){const p=1-ease(phaseMs/400);pitch=releasePitch*p;roll=releaseRoll*p;}
 const frame={...gestureFrameFromAngles(pitch,roll),fault:s.sensorFault};
 let playback=gesturePlaybackAdvance(gesturePlaybackInputs(s.playback,{frame,enable:phase==='holding'}),ms*.25);
 const fw=playback.firmware,left=motor(s.leftRate,aa&&playback.powered?(fw?.left??0)*5:0,ms/1000),right=motor(s.rightRate,aa&&playback.powered?(fw?.right??0)*5:0,ms/1000);
 const pose=gestureDriveFromPhases(s.pose,s.pose.leftPhase+left.angle,s.pose.rightPhase+right.angle,true);
 if(playback.phase==='latched'&&!fault){fault='Sensor calibration/read failed. The operator switches motor power off.';aa=false;releasePitch=pitch;releaseRoll=roll;phase='releasing';phaseMs=0;playback=gesturePlaybackInputs(playback,{enable:false});}
 if(phase==='calibrating'&&playback.phase==='running'){phase='tilting';phaseMs=0;}
 else if(phase==='tilting'&&phaseMs>=400){phase='holding';phaseMs=0;aa=true;}
 else if(phase==='holding'){
  // Separate virtual operator: release Enable BEFORE the nominal 1 rad fit
  // limit, allowing for the firmware's loop latency and illustrative coast.
  // The Arduino sketch itself has no distance/table/tether sensing.
  const prediction=Math.max(Math.abs(pose.leftPhase-s.baseLeft)+Math.abs(left.rate)*.18,Math.abs(pose.rightPhase-s.baseRight)+Math.abs(right.rate)*.18);
  if(prediction>=.6){releasePitch=pitch;releaseRoll=roll;phase='releasing';phaseMs=0;playback=gesturePlaybackInputs(playback,{enable:false});}
 }else if(phase==='releasing'&&phaseMs>=400){pitch=0;roll=0;phase='coasting';phaseMs=0;}
 else if(phase==='coasting'&&left.rate===0&&right.rate===0){aa=false;phase='done';phaseMs=0;playback=gesturePlaybackPower(gesturePlaybackInputs(playback,{enable:false,frame:gestureFrameFromAngles(0,0)}),false);}
 return{...s,phase,phaseMs,elapsedMs:s.elapsedMs+ms,pitch,roll,aa,fault,releasePitch,releaseRoll,playback,pose,leftRate:left.rate,rightRate:right.rate};
}
export function gestureTrialAdvance(s:GestureTrial,ms:number):GestureTrial {
 if(!Number.isFinite(ms)||ms<0||ms>60000)throw new RangeError('Expected 0–60000 ms of trial time');
 if(s.paused||s.phase==='done')return s;let next=s,remaining=ms;
 while(remaining>1e-8&&next.phase!=='done'){const dt=Math.min(2,remaining);next=step(next,dt);remaining-=dt;}return next;
}
