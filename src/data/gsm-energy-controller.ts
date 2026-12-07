/** Deterministic browser counterpart of public/project-files/gsm_energy_meter.ino.
 * The virtual modem is separate: only received replies move the AT state machine. */
import {energyReading} from './gsm-energy';
export type GsmSmsPhase='IDLE'|'SYNC'|'TEXT_MODE'|'PROMPT'|'RESULT';
export type GsmSnapshot={watts:number;wh:number;at:number};
export type GsmMeter={now:number;sampledAt:number;reportedAt:number;valid:boolean;halted:boolean;volts:number;amps:number;watts:number;wh:number;previousWatts:number;sms:GsmSmsPhase;deadline:number;accepted:boolean;syncRetried:boolean;recipient:string;snapshot:GsmSnapshot|null;tx:string[];lines:string[];submitted:number;lastSms:{status:'accepted'|'declined'|'timeout';at:number;requestedAt:number}|null;notice:string};
export type GsmEnvironment={sensor:boolean;bench:boolean;load:0|220|440};
export const gsmMeterInitial=(sensor=true):GsmMeter=>({now:0,sampledAt:0,reportedAt:0,valid:false,halted:!sensor,volts:0,amps:0,watts:0,wh:0,previousWatts:0,sms:'IDLE',deadline:0,accepted:false,syncRetried:false,recipient:'',snapshot:null,tx:[],lines:[],submitted:0,lastSms:null,notice:sensor?'Load meter ready. M submits a snapshot.':'INA219 not found at0x40. Restart after checking the sensor.'});
const line=(s:GsmMeter,text:string):GsmMeter=>({...s,notice:text,lines:[...s.lines.slice(-19),text]});
const send=(s:GsmMeter,text:string):GsmMeter=>({...s,tx:[...s.tx,text]});
const end=(s:GsmMeter,text:string)=>line({...s,sms:'IDLE',accepted:false,lastSms:{status:text.startsWith('Modem accepted')?'accepted':text.includes('timed out')?'timeout':'declined',at:s.now,requestedAt:s.snapshot?.at??-1}},text);
export function gsmMeterRecipient(s:GsmMeter,recipient:string):GsmMeter{return s.sms==='IDLE'?{...s,recipient}:s;}
export function gsmMeterRequest(s:GsmMeter):GsmMeter{
 if(s.halted)return s;if(s.sms!=='IDLE')return line(s,'SMS pending.');
 if(!s.recipient||!s.valid)return line(s,'Set recipient and verify meter readings first.');
 if(!/^\+?[0-9]*$/.test(s.recipient))return line(s,'Invalid recipient.');
 return line(send({...s,sms:'SYNC',syncRetried:false,accepted:false,snapshot:{watts:s.watts,wh:s.wh,at:s.now},deadline:s.now+1300},'AT'),'Submitting snapshot to modem.');
}
export function gsmMeterReceive(s:GsmMeter,reply:string):GsmMeter{
 if(s.halted||s.sms==='IDLE')return s;
 if(reply.includes('ERROR')||reply==='NO CARRIER')return end(s,'Modem declined SMS. Check SIM, antenna and registration.');
 if(s.sms==='PROMPT'&&reply==='>'){
  const p=s.snapshot!;return send({...s,sms:'RESULT',accepted:false,deadline:s.now+45000},`Atlas bench: ${p.watts.toFixed(3)} W, ${p.wh.toFixed(5)} Wh since boot.\x1a`);
 }
 if(s.sms==='RESULT'&&reply.startsWith('+CMGS:'))s={...s,accepted:true};
 if(reply!=='OK')return s;
 if(s.sms==='SYNC')return send({...s,sms:'TEXT_MODE',deadline:s.now+2000},'AT+CMGF=1');
 if(s.sms==='TEXT_MODE')return send({...s,sms:'PROMPT',deadline:s.now+5000},`AT+CMGS="${s.recipient}"`);
 if(s.sms==='RESULT'&&s.accepted)return end({...s,submitted:s.submitted+1},'Modem accepted SMS. Check the destination phone.');
 return s;
}
export function gsmMeterAdvance(s:GsmMeter,ms:number,e:GsmEnvironment):GsmMeter{
 if(!Number.isFinite(ms)||ms<0)throw new RangeError('Use non-negative finite elapsed milliseconds');
 s={...s,now:s.now+ms};if(s.halted)return s;
 if(s.sms!=='IDLE'&&s.now>=s.deadline){
  if(s.sms==='SYNC'&&!s.syncRetried)s=send({...s,syncRetried:true,deadline:s.now+1500},'AT');
  else {if(s.sms==='PROMPT')s=send(s,'\x1b');s=end(s,'SMS timed out. Verify network and delivery before retrying.');}
 }
 const dt=s.now-s.sampledAt;
 if(dt>=250){const r=e.bench?energyReading(e.load):{volts:0,milliamps:0,watts:0},good=e.sensor;
  s={...s,sampledAt:s.now,volts:r.volts,amps:r.milliamps/1000,watts:Math.max(0,r.watts),wh:s.wh+(good&&s.valid&&dt<=1000?(r.watts+s.previousWatts)*.5*dt/3600000:0),previousWatts:r.watts,valid:good};
 }
 if(s.now-s.reportedAt>=1000){s={...s,reportedAt:s.now};s=line(s,s.valid?`${s.volts.toFixed(3)} V  ${(s.amps*1000).toFixed(2)} mA  ${s.watts.toFixed(3)} W  ${s.wh.toFixed(5)} Wh`:'Invalid INA219 sample');}
 return s;
}
export type GsmRadio={processed:number;due:{at:number;reply:string}[];inbox:GsmSnapshot|null;noticed:number;trace:string[]};
export const gsmRadioInitial=():GsmRadio=>({processed:0,due:[],inbox:null,noticed:0,trace:[]});
export type GsmLink={powered:boolean;antenna:boolean;sim:boolean;online:boolean;uart:boolean};
/** Authored classroom radio with delayed AT replies. No real SMS is sent. */
export function gsmRadioAdvance(meter:GsmMeter,radio:GsmRadio,link:GsmLink):{meter:GsmMeter;radio:GsmRadio}{
 let r={...radio,due:[...radio.due],trace:[...radio.trace]},s=meter;
 const ready=link.powered&&link.uart;
 for(const tx of s.tx.slice(r.processed)){
  r.processed++;r.trace=[...r.trace.slice(-19),'Uno → '+tx.replace('\x1a','[Ctrl-Z]').replace('\x1b','[Esc]')];
  if(!ready)continue;
  const registered=link.antenna&&link.sim&&link.online;
  if(tx==='AT'||tx==='AT+CMGF=1')r.due.push({at:s.now+300,reply:'OK'});
  else if(tx.startsWith('AT+CMGS='))r.due.push({at:s.now+400,reply:registered?'>':'ERROR'});
  else if(tx.endsWith('\x1a'))r.due.push(...(registered?[{at:s.now+1100,reply:'+CMGS: 1'},{at:s.now+1200,reply:'OK'}]:[{at:s.now+1100,reply:'ERROR'}]));
 }
 const due=r.due.filter(v=>v.at<=s.now);r.due=r.due.filter(v=>v.at>s.now);
 for(const v of due){if(!ready)continue;const reply=v.reply==='+CMGS: 1'&&!(link.antenna&&link.sim&&link.online)?'ERROR':v.reply;r.trace=[...r.trace.slice(-19),'Modem → '+reply];s=gsmMeterReceive(s,reply);}
 if(s.submitted>r.noticed){r.noticed=s.submitted;r.inbox=s.snapshot?{...s.snapshot}:null;}
 return{meter:s,radio:r};
}
