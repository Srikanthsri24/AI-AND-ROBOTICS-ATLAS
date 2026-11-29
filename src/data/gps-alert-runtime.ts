import {gpsAlertInitial,gpsAlertLoop,gpsElapsed,type GpsAlertState} from './gps-alert-controller';
import {gpsHoldMs} from './gps-alert';

export type GpsReception='fresh'|'silent'|'invalid';
export type GpsRuntimeInput={usbOn:boolean;programLoaded:boolean;pressed:boolean;buttonCircuit:boolean;ledCircuit:boolean;gpsPower:boolean;gpsTx:boolean;reception:GpsReception};
export type GpsRuntime={lastMs:number;clockMs:number;nextSentence:number;logic:GpsAlertState;input:GpsRuntimeInput;rows:{at:number;text:string}[];live:boolean;lamp:boolean;fixCount:number};
const startup='Classroom test receiver. Hold button; send a to acknowledge.';
export const gpsRuntimeInitial=(now:number):GpsRuntime=>{
 check(now);return {lastMs:now,clockMs:0,nextSentence:1000,logic:gpsAlertInitial(),input:{usbOn:false,programLoaded:true,pressed:false,buttonCircuit:true,ledCircuit:true,gpsPower:true,gpsTx:true,reception:'fresh'},rows:[],live:false,lamp:false,fixCount:0};
};
function check(now:number){if(!Number.isFinite(now)||now<0)throw new RangeError('Invalid GPS workshop clock');}
function tick(r:GpsRuntime,serialByte?:string):GpsRuntime{
 const live=r.input.usbOn&&r.input.programLoaded;
 if(!live)return {...r,live:false,lamp:false,logic:gpsAlertInitial(),clockMs:0,nextSentence:1000,fixCount:0};
 if(!r.live)r={...r,live:true,rows:[...r.rows,{at:0,text:startup}].slice(-80)};
 let sentence:Parameters<typeof gpsAlertLoop>[1]['sentence'];
 if(r.clockMs>=r.nextSentence){
  const available=r.input.gpsPower&&r.input.gpsTx&&r.input.reception!=='silent';
  if(available)sentence={parsed:true,fix:r.input.reception==='fresh',latitude:12.25+r.fixCount*.00001,longitude:77.5+r.fixCount*.00002};
  r={...r,nextSentence:r.nextSentence+1000,fixCount:r.fixCount+(available&&r.input.reception==='fresh'?1:0)};
 }
 const result=gpsAlertLoop(r.logic,{pressed:r.input.pressed&&r.input.buttonCircuit,serialByte,sentence},r.clockMs);
 return {...r,logic:result.state,lamp:result.lamp&&r.input.ledCircuit,rows:[...r.rows,...result.messages.map(text=>({at:r.clockMs,text}))].slice(-80)};
}
/** Advance only to controller deadlines. Results do not depend on rendering rate. */
export function gpsRuntimeAdvance(previous:GpsRuntime,now:number):GpsRuntime{
 check(now);const end=Math.max(previous.lastMs,now);let remaining=end-previous.lastMs,r=tick(previous);
 if(!r.live)return {...r,lastMs:end};
 while(remaining>0){
  let wait=r.nextSentence-r.clockMs;
  if(r.logic.down&&!r.logic.consumed)wait=Math.min(wait,Math.max(1,gpsHoldMs-gpsElapsed(r.clockMs,r.logic.began)));
  if(r.logic.active)wait=Math.min(wait,Math.max(1,1000-gpsElapsed(r.clockMs,r.logic.reported)));
  const dt=Math.min(remaining,Math.max(1,wait));r=tick({...r,clockMs:r.clockMs+dt});remaining-=dt;
 }
 return {...r,lastMs:end};
}
export function gpsRuntimeInput(previous:GpsRuntime,patch:Partial<GpsRuntimeInput>,now:number){
 const r=gpsRuntimeAdvance(previous,now);return tick({...r,input:{...r.input,...patch}});
}
export function gpsRuntimeAcknowledge(previous:GpsRuntime,now:number){return tick(gpsRuntimeAdvance(previous,now),'a');}
/** Teaching time pauses while hidden; a held button is always released on return. */
export function gpsRuntimeResume(previous:GpsRuntime,now:number){check(now);if(now<previous.lastMs)throw new RangeError('Resume clock moved backwards');return tick({...previous,lastMs:now,input:{...previous.input,pressed:false}});}
