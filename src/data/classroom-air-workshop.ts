import {airExerciseThreshold,airWindow} from './classroom-air';
export type AirPracticeMode='r'|'l'|'h'|'f';
export type AirWorkshopInput={usbOn:boolean;programLoaded:boolean;sensorConnected:boolean;roomFrame:number|null;redCircuit:boolean;greenCircuit:boolean};
export type AirWorkshopController={powered:boolean;clockMs:number;remainderMs:number;sampledAt:number;available:boolean;mode:AirPracticeMode;readings:readonly number[];indexAt:number;count:number;sum:number;raw:number|null;mean:number|null;redCommand:boolean;greenCommand:boolean;frames:number};
export const airWorkshopInitial=():AirWorkshopController=>({powered:false,clockMs:0,remainderMs:0,sampledAt:0,available:false,mode:'r',readings:Array(airWindow).fill(0),indexAt:0,count:0,sum:0,raw:null,mean:null,redCommand:false,greenCommand:false,frames:0});
const clear=(s:AirWorkshopController):AirWorkshopController=>({...s,readings:Array(airWindow).fill(0),indexAt:0,count:0,sum:0,raw:null,mean:null,redCommand:false,greenCommand:false});
/** Same serial command semantics as classroom_pm_monitor.ino. Practice-to-practice
 * changes preserve the window; switching between live and practice clears it. */
export function airWorkshopCommand(s:AirWorkshopController,key:string,input:AirWorkshopInput):AirWorkshopController{
 if(!s.powered||!input.usbOn||!input.programLoaded||!['r','l','h','f'].includes(key))return s;
 const mode=key as AirPracticeMode,next=(mode==='r')!==(s.mode==='r')?clear(s):s;
 return{...next,mode,available:mode==='r'&&!s.available?input.sensorConnected:s.available};
}
function sample(s:AirWorkshopController,input:AirWorkshopInput):AirWorkshopController{
 const raw=s.mode==='l'?8:s.mode==='h'?54:s.mode==='f'||!s.available||!input.sensorConnected?null:input.roomFrame;
 if(raw===null)return{...clear(s),frames:s.frames+1};
 const readings=[...s.readings],sum=s.sum-readings[s.indexAt]+raw;readings[s.indexAt]=raw;
 const count=Math.min(airWindow,s.count+1),mean=Math.floor(sum/count);
 return{...s,readings,sum,count,indexAt:(s.indexAt+1)%airWindow,raw,mean,redCommand:mean>=airExerciseThreshold,greenCommand:mean<airExerciseThreshold,frames:s.frames+1};
}
/** Browser time partitions cannot change a one-second sample boundary. Sensor
 * discovery happens at boot, or on an explicit r retry after failed discovery. */
export function airWorkshopAdvance(previous:AirWorkshopController,input:AirWorkshopInput,ms:number):AirWorkshopController{
 if(!Number.isFinite(ms)||ms<0||!Number.isSafeInteger(Math.floor(ms)))throw new RangeError('Invalid air-monitor interval');
 if(input.roomFrame!==null&&(!Number.isInteger(input.roomFrame)||input.roomFrame<0||input.roomFrame>65535))throw new RangeError('Invalid uint16 particle frame');
 if(!input.usbOn||!input.programLoaded)return airWorkshopInitial();
 let s=previous.powered?previous:{...airWorkshopInitial(),powered:true,available:input.sensorConnected};
 const total=s.remainderMs+ms,elapsed=Math.floor(total+1e-9),clockMs=s.clockMs+elapsed,remainderMs=Math.max(0,Math.round((total-elapsed)*1e9)/1e9);
 while(s.sampledAt+1000<=clockMs)s=sample({...s,sampledAt:s.sampledAt+1000},input);
 return{...s,clockMs,remainderMs};
}
export function airWorkshopIndicators(s:AirWorkshopController,input:AirWorkshopInput){return{red:s.powered&&input.usbOn&&input.programLoaded&&input.redCircuit&&s.redCommand,green:s.powered&&input.usbOn&&input.programLoaded&&input.greenCircuit&&s.greenCommand};}
