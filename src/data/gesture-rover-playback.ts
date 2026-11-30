import {gestureFirmwareBoot,gestureFirmwareStep,gestureReadFrame,gestureLevelFrame,type GestureFrame,type GestureFirmware,type GestureBootFrame,type GestureBootReason,type GestureBoot} from './gesture-rover-firmware';
export interface GestureInputs {frame:GestureFrame;enable:boolean;wakeOk:boolean;rangeOk:boolean}
export interface GestureRow {boot:number;atUs:number;text:string}
export interface GesturePlayback {
 clockUs:number;bootAtUs:number;boot:number;powered:boolean;paused:boolean;
 phase:'off'|'settling'|'sampling'|'finishing'|'running'|'latched';
 nextEventUs:number;inputs:GestureInputs;samples:GestureBootFrame[];
 firmware:GestureFirmware|null;bootReason:GestureBootReason;rows:GestureRow[];rowCount:number;loops:number;
}
export const gesturePlaybackInitial=():GesturePlayback=>({clockUs:0,bootAtUs:0,boot:0,powered:false,paused:false,phase:'off',nextEventUs:Infinity,inputs:{frame:gestureLevelFrame(),enable:false,wakeOk:true,rangeOk:true},samples:[],firmware:null,bootReason:null,rows:[],rowCount:0,loops:0});
function row(s:GesturePlayback,text:string|null):GesturePlayback {return text?{...s,rows:[...s.rows,{boot:s.boot,atUs:s.clockUs,text}].slice(-80),rowCount:s.rowCount+1}:s;}
function loop(s:GesturePlayback):GesturePlayback {
 const firmware=gestureFirmwareStep(s.firmware!,s.inputs.frame,s.inputs.enable);
 return row({...s,firmware,phase:firmware.calibrated?'running':'latched',loops:s.loops+1,nextEventUs:s.clockUs+18000},firmware.serial);
}
function finish(s:GesturePlayback,result:GestureBoot):GesturePlayback {
 // Setup's Serial message precedes the immediate first loop at the same
 // nominal timestamp. I2C and serial transmission duration are not emulated.
 return loop(row({...s,firmware:result.state,bootReason:result.reason},result.state.serial));
}
export function gesturePlaybackReset(s:GesturePlayback):GesturePlayback {
 if(!s.powered)return s;
 const next:GesturePlayback={...s,boot:s.boot+1,bootAtUs:s.clockUs,paused:false,phase:'settling',samples:[],firmware:null,bootReason:null,loops:0,nextEventUs:s.clockUs+150000};
 return s.inputs.wakeOk&&s.inputs.rangeOk?next:finish(next,gestureFirmwareBoot([],s.inputs.wakeOk,s.inputs.rangeOk));
}
export function gesturePlaybackPower(s:GesturePlayback,on:boolean):GesturePlayback {
 if(s.powered===on)return s;
 return on?gesturePlaybackReset({...s,powered:true}):{...s,powered:false,paused:false,phase:'off',firmware:null,nextEventUs:Infinity};
}
export function gesturePlaybackInputs(s:GesturePlayback,patch:Partial<GestureInputs>):GesturePlayback {
 const inputs={...s.inputs,...patch,frame:{...(patch.frame??s.inputs.frame)}};gestureReadFrame(inputs.frame);return{...s,inputs};
}
export const gesturePlaybackPause=(s:GesturePlayback):GesturePlayback=>s.powered?{...s,paused:!s.paused}:s;
export function gesturePlaybackAdvance(s:GesturePlayback,ms:number):GesturePlayback {
 if(!Number.isFinite(ms)||ms<0||ms>60000)throw new RangeError('Expected an animation interval of 0 to 60000 ms');
 if(!s.powered||s.paused)return s;
 const target=s.clockUs+ms*1000;let next=s;
 while(next.nextEventUs<=target+1e-6){
  next={...next,clockUs:next.nextEventUs};
  if(next.phase==='running'||next.phase==='latched'){next=loop(next);continue;}
  if(next.phase==='finishing'){next=finish(next,gestureFirmwareBoot(next.samples));continue;}
  const sample:GestureBootFrame={enable:next.inputs.enable,frame:{...next.inputs.frame}},samples=[...next.samples,sample],reading=sample.enable?null:gestureReadFrame(sample.frame);
  if(sample.enable||!reading||Math.abs(reading.pitch)>10||Math.abs(reading.roll)>10){next=finish({...next,samples},gestureFirmwareBoot(samples));continue;}
  next={...next,samples,phase:samples.length===24?'finishing':'sampling',nextEventUs:next.clockUs+20000};
 }
 return{...next,clockUs:target};
}
export const gesturePlaybackReport=(s:GesturePlayback)=>JSON.parse(JSON.stringify({format:'atlas-gesture-controller-reference-v1',scope:'Nominal gesture_rover.ino control flow and quantized acceleration, not hardware or motor physics.',clockUs:s.clockUs,boot:s.boot,powered:s.powered,phase:s.phase,bootReason:s.bootReason,samples:s.samples,firmware:s.firmware,loops:s.loops,rowCount:s.rowCount,rows:s.rows}));
