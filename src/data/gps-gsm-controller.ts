/** Loop-order counterpart of the retained gps_gsm_location.ino.
 * Parsed RMC input and modem bytes are supplied by separate receiver/radio models.
 * No button press or pending AT request is treated as network acceptance. */
export type LocationSmsPhase='IDLE'|'SYNC'|'TEXT_MODE'|'PROMPT'|'RESULT';
export type LocationFix={parsed:boolean;rmc:boolean;fix:boolean;latitude:number;longitude:number};
export type LocationController={now:number;rawPressed:boolean;stablePressed:boolean;changedAt:number;fixAt:number;latitude:number;longitude:number;valid:boolean;sms:LocationSmsPhase;accepted:boolean;syncRetried:boolean;reportedAt:number;deadline:number;sentLat:number;sentLon:number;buffer:string;recipient:string;tx:string[];lines:string[];requests:number;acceptedCount:number;notice:string};
export type LocationLoopInput={pressed:boolean;sentences?:LocationFix[];modemBytes?:string};
const elapsed=(now:number,then:number)=>(now-then)>>>0;
const report=(s:LocationController,text:string):LocationController=>({...s,notice:text,lines:[...s.lines,text]});
const transmit=(s:LocationController,text:string):LocationController=>({...s,tx:[...s.tx,text]});
const end=(s:LocationController,text:string)=>report({...s,sms:'IDLE',accepted:false},text);
export const locationControllerInitial=(recipient='',pressedAtBoot=false):LocationController=>({now:0,rawPressed:pressedAtBoot,stablePressed:pressedAtBoot,changedAt:0,fixAt:0,latitude:0,longitude:0,valid:false,sms:'IDLE',accepted:false,syncRetried:false,reportedAt:0,deadline:0,sentLat:0,sentLon:0,buffer:'',recipient,tx:[],lines:['Waiting for GPS. Press Send for one report.'],requests:0,acceptedCount:0,notice:'Waiting for GPS. Press Send for one report.'});
export const locationFixFresh=(s:LocationController)=>s.valid&&elapsed(s.now,s.fixAt)<10000;
export function locationRequest(s:LocationController):LocationController{
 if(s.sms!=='IDLE')return report(s,'SMS pending.');
 if(!locationFixFresh(s))return report(s,'Send blocked: no fresh GPS fix.');
 if(!s.recipient)return report(s,'Set a destination number first.');
 // The source accepts a lone plus, but never letters or a plus after the first byte.
 // Keep source behaviour visible rather than silently changing the retained sketch.
 if(!/^\+?[0-9]*$/.test(s.recipient))return report(s,'Invalid recipient.');
 return report(transmit({...s,sentLat:s.latitude,sentLon:s.longitude,sms:'SYNC',syncRetried:false,buffer:'',deadline:(s.now+1300)>>>0,requests:s.requests+1},'AT\r\n'),'Submitting snapshot to modem.');
}
function acceptLine(s:LocationController,text:string):LocationController{
 if(s.sms==='IDLE')return s;
 if(text.includes('ERROR')||text==='NO CARRIER')return end(s,'Modem declined SMS. Check SIM, antenna and registration.');
 if(s.sms==='RESULT'&&text.startsWith('+CMGS:'))s={...s,accepted:true};
 if(text!=='OK')return s;
 if(s.sms==='SYNC')return transmit({...s,sms:'TEXT_MODE',deadline:(s.now+2000)>>>0},'AT+CMGF=1\r\n');
 if(s.sms==='TEXT_MODE')return transmit({...s,sms:'PROMPT',deadline:(s.now+5000)>>>0},`AT+CMGS="${s.recipient}"\r\n`);
 if(s.sms==='RESULT'&&s.accepted)return end({...s,acceptedCount:s.acceptedCount+1},'Modem accepted SMS. Check the destination phone.');
 return s;
}
export function locationModemBytes(s:LocationController,bytes:string):LocationController{
 for(const c of bytes){
  if(s.sms==='PROMPT'&&c==='>')s=transmit({...s,buffer:'',accepted:false,sms:'RESULT',deadline:(s.now+45000)>>>0},`Atlas test location: ${s.sentLat.toFixed(5)}, ${s.sentLon.toFixed(5)}\x1a`);
  else if(c==='\r'||c==='\n'){if(s.buffer)s=acceptLine(s,s.buffer);s={...s,buffer:''};}
  else if(s.buffer.length<79&&(s.buffer.length||c!==' '))s={...s,buffer:s.buffer+c};
 }
 return s;
}
export function locationControllerLoop(previous:LocationController,input:LocationLoopInput,time:number):LocationController{
 if(!Number.isFinite(time)||time<0)throw new RangeError('Use a nonnegative finite millis clock');
 const now=time>>>0;let s={...previous,now};
 for(const sentence of input.sentences??[])if(sentence.rmc&&sentence.parsed){s={...s,valid:sentence.fix};if(sentence.fix)s={...s,latitude:Math.fround(sentence.latitude),longitude:Math.fround(sentence.longitude),fixAt:now};}
 s=locationModemBytes(s,input.modemBytes??'');
 if(s.sms!=='IDLE'&&((now-s.deadline)|0)>=0){
  if(s.sms==='SYNC'&&!s.syncRetried)s=transmit({...s,syncRetried:true,deadline:(now+1500)>>>0},'AT\r\n');
  else{if(s.sms==='PROMPT')s=transmit(s,'\x1b');s=end(s,'SMS timed out. Verify network and delivery before retrying.');}
 }
 if(input.pressed!==s.rawPressed)s={...s,rawPressed:input.pressed,changedAt:now};
 if(s.rawPressed!==s.stablePressed&&elapsed(now,s.changedAt)>=35){s={...s,stablePressed:s.rawPressed};if(s.stablePressed)s=locationRequest(s);}
 if(elapsed(now,s.reportedAt)>=2000){s={...s,reportedAt:now};s=report(s,locationFixFresh(s)?`Fix: ${s.latitude.toFixed(5)}, ${s.longitude.toFixed(5)}`:'No fresh GPS fix.');}
 return s;
}
