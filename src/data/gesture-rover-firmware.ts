/** Control-flow reference for gesture_rover.ino. AVR-style float32 arithmetic,
 * quantized acceleration frames and nominal delay time; not an AVR/libm,
 * Wire bus, accelerometer-noise or motor-physics emulator. */
import type {Gesture} from './gesture-rover';
export interface GestureFrame {x:number;y:number;z:number;fault:'none'|'nack'|'short'}
export interface GestureBootFrame {frame:GestureFrame;enable:boolean}
export type GestureBootReason='wake-failed'|'range-failed'|'enable-held'|'invalid-reading'|'not-level'|'unstable'|null;
export interface GesturePins {d4:boolean;d7:boolean;d8:boolean;d11:boolean;d12:boolean;pwm5:number;pwm6:number}
export interface GestureFirmware {
 calibrated:boolean;pitchZero:number;rollZero:number;clockMs:number;lastPrintMs:number;
 reads:number;driveChanges:number;left:-1|0|1;right:-1|0|1;pins:GesturePins;
 pitch:number|null;roll:number|null;gesture:Gesture;serial:string|null;
}
export interface GestureBoot {state:GestureFirmware;reason:GestureBootReason;accepted:number;enableChecks:number}
const f=Math.fround,pi=f(Math.PI);
export const gestureLevelFrame=():GestureFrame=>({x:0,y:0,z:16384,fault:'none'});
/** Independent pitch/roll gravity ratios. No gyroscope data is consumed by
 * this sketch. Normalized before conversion to the assumed +/-2 g raw scale. */
export function gestureFrameFromAngles(pitch:number,roll:number,g=1):GestureFrame {
 if(!Number.isFinite(pitch)||!Number.isFinite(roll)||Math.abs(pitch)>=89||Math.abs(roll)>=89||!Number.isFinite(g)||g<0||g>1.9)throw new RangeError('Invalid authored pad pose');
 const x=Math.tan(pitch*Math.PI/180),y=Math.tan(roll*Math.PI/180),z=16384*g/Math.sqrt(1+x*x+y*y);
 return{x:Math.round(x*z),y:Math.round(y*z),z:Math.round(z),fault:'none'};
}
export function gestureReadFrame(frame:GestureFrame):{pitch:number;roll:number;g:number}|null {
 if(!['none','nack','short'].includes(frame.fault))throw new RangeError('Unknown I2C fault');if(frame.fault!=='none')return null;
 if([frame.x,frame.y,frame.z].some(v=>!Number.isInteger(v)||v< -32768||v>32767))throw new RangeError('Expected signed 16-bit accelerometer words');
 const{x,y,z}=frame,g=f(f(Math.sqrt(f(f(f(x*x)+f(y*y))+f(z*z))))/16384);
 if(g<.75||g>1.25||z<=0)return null;
 return{pitch:f(f(f(Math.atan2(x,z))*180)/pi),roll:f(f(f(Math.atan2(y,z))*180)/pi),g};
}
/** One-decimal Arduino Print-style rounding under the stated float32 model;
 * unlike the ESP32 printf helper, negative zero has no minus sign. */
export function gesturePrintAngle(value:number):string {
 if(!Number.isFinite(value)||Math.abs(value)>180)throw new RangeError('Invalid reported pad angle');
 const sign=value<0?'-':'',rounded=f(Math.abs(value)+f(.05)),whole=Math.trunc(rounded),digit=Math.trunc(f(f(rounded-whole)*10));return sign+whole+'.'+digit;
}
function pins(left:number,right:number):GesturePins{return{d4:left>0,d7:left<0,d8:right>0,d11:right<0,d12:!!(left||right),pwm5:left?105:0,pwm6:right?105:0};}
export function gestureFirmwareBoot(samples:readonly GestureBootFrame[],wake=true,range=true):GestureBoot {
 let reason:GestureBootReason=wake?(range?null:'range-failed'):'wake-failed',accepted=0,enableChecks=0,reads=0,clockMs=wake&&range?150:0,pitchZero=0,rollZero=0,loP=90,hiP=-90,loR=90,hiR=-90;
 if(wake&&range)for(let i=0;i<24;i++){
  const sample=samples[i];if(!sample)throw new RangeError('Provide all 24 startup samples unless calibration fails earlier');enableChecks++;
  if(sample.enable){reason='enable-held';break;}
  reads++;const reading=gestureReadFrame(sample.frame);if(!reading){reason='invalid-reading';break;}
  const{pitch,roll}=reading;if(Math.abs(pitch)>10||Math.abs(roll)>10){reason='not-level';break;}
  loP=Math.min(loP,pitch);hiP=Math.max(hiP,pitch);loR=Math.min(loR,roll);hiR=Math.max(hiR,roll);
  pitchZero=f(pitchZero+f(pitch/24));rollZero=f(rollZero+f(roll/24));accepted++;clockMs+=20;
 }
 if(!reason&&(f(hiP-loP)>4||f(hiR-loR)>4))reason='unstable';
 const calibrated=reason===null;
 return{reason,accepted,enableChecks,state:{calibrated,pitchZero,rollZero,clockMs,lastPrintMs:0,reads,driveChanges:1,left:0,right:0,pins:pins(0,0),pitch:null,roll:null,gesture:'Stop',serial:(calibrated?'READY':'LEVEL PAD, RELEASE ENABLE, RESET')+'\r\n'}};
}
export function gestureFirmwareStep(s:GestureFirmware,frame:GestureFrame,enable:boolean):GestureFirmware {
 const reading=s.calibrated?gestureReadFrame(frame):null,valid=!!reading,pitch=valid?f(reading.pitch-s.pitchZero):null,roll=valid?f(reading.roll-s.rollZero):null;
 let left:-1|0|1=0,right:-1|0|1=0,gesture:Gesture='Stop';
 if(valid&&enable&&pitch!==null&&roll!==null){const p=Math.abs(pitch),r=Math.abs(roll),dominant=Math.max(p,r);
  if(dominant>=15&&dominant<=55&&Math.abs(f(p-r))>=4){if(p>r){left=right=pitch>0?1:-1;gesture=left>0?'Forward':'Reverse';}else{left=roll>0?1:-1;right=left>0?-1:1;gesture=left>0?'Turn right':'Turn left';}}
 }
 const print=((s.clockMs-s.lastPrintMs)>>>0)>=180,label=({Stop:'STOP',Forward:'FORWARD',Reverse:'REVERSE','Turn left':'LEFT','Turn right':'RIGHT'} as const)[gesture];
 return{...s,calibrated:valid,reads:s.reads+(s.calibrated?1:0),left,right,pins:pins(left,right),driveChanges:s.driveChanges+Number(left!==s.left||right!==s.right),pitch,roll,gesture,serial:print?(valid?gesturePrintAngle(pitch!)+','+gesturePrintAngle(roll!)+' | ':'NO VALID PAD READING | ')+label+'\r\n':null,lastPrintMs:print?s.clockMs:s.lastPrintMs,clockMs:(s.clockMs+18)>>>0};
}
