import {gpsFreshMs,gpsHoldMs} from './gps-alert';

/** One Arduino loop, with uint32 millis subtraction and the sketch's input order. */
export interface GpsAlertState {
 down:boolean; consumed:boolean; active:boolean; valid:boolean;
 began:number; fixAt:number; reported:number; latitude:number; longitude:number;
}
export interface GpsAlertInput {
 pressed:boolean; serialByte?:string;
 sentence?:{parsed:boolean;fix:boolean;latitude:number;longitude:number};
}
export const gpsAlertInitial=():GpsAlertState=>({down:false,consumed:false,active:false,valid:false,began:0,fixAt:0,reported:0,latitude:0,longitude:0});
export const gpsElapsed=(now:number,then:number)=>(now-then)>>>0;
export function gpsAlertLoop(previous:GpsAlertState,input:GpsAlertInput,time:number){
 if(!Number.isFinite(time)||time<0)throw new RangeError('GPS clock must be a nonnegative finite millisecond value');
 const now=time>>>0,state={...previous},messages:string[]=[];
 const sentence=input.sentence;
 if(sentence?.parsed){
  state.valid=sentence.fix;
  if(sentence.fix){state.fixAt=now;state.latitude=Math.fround(sentence.latitude);state.longitude=Math.fround(sentence.longitude);}
 }
 if(input.serialByte==='a'&&state.active){state.active=false;messages.push('Test alert acknowledged. Location stream stopped.');}
 if(input.pressed!==state.down){state.down=input.pressed;state.began=now;if(!state.down)state.consumed=false;}
 if(state.down&&!state.consumed&&gpsElapsed(now,state.began)>=gpsHoldMs){
  state.consumed=true;
  if(!state.active){state.active=true;state.reported=(now-1000)>>>0;messages.push('TEST ALERT');}
 }
 if(state.active&&gpsElapsed(now,state.reported)>=1000){
  state.reported=now;
  messages.push(state.valid&&gpsElapsed(now,state.fixAt)<=gpsFreshMs
   ?`Fresh fix: ${state.latitude.toFixed(5)},${state.longitude.toFixed(5)}`:'No fresh GPS fix');
 }
 return {state,messages,lamp:state.active};
}
