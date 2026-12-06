import {armLimits} from './ble-arm';

export type BleArmSix=[number,number,number,number,number,number];
export type BleArmWrite={channel:number;pulseUs:number};
export type BleArmController={halted:boolean;armed:boolean;movedAt:number;target:BleArmSix;current:BleArmSix;received:number|null;writes:BleArmWrite[];messages:string[];messageCount:number;serialHash:number};
export const bleArmSource={address:0x40,serialBaud:115200,radioBaud:9600,pwmHz:50,neutralUs:1500,pulseUsPerUnit:8,jogUnits:2,stepMs:25} as const;
const zero=():BleArmSix=>[0,0,0,0,0,0];
function print(s:BleArmController,text:string){s.messages=[...s.messages,text].slice(-40);s.messageCount++;for(const ch of text+'\r\n')s.serialHash=Math.imul(s.serialHash^ch.charCodeAt(0),16777619)>>>0;}
export function bleArmControllerSetup(driverFound=true):BleArmController{
 const s:BleArmController={halted:!driverFound,armed:false,movedAt:0,target:zero(),current:zero(),received:null,writes:driverFound?zero().map((_,channel)=>({channel,pulseUs:0})):[],messages:[],messageCount:0,serialHash:2166136261};
 print(s,driverFound?'Clear the bench. Send H to enable unloaded neutral checks.':'Servo driver unavailable at 0x40.');return s;
}
/** One actual sketch loop: consume at most one UART byte, then at most one
 * 25 ms movement update. Offsets are source units, not measured servo degrees. */
export function bleArmControllerLoop(previous:BleArmController,now:number,received:number|string|null=null):BleArmController{
 if(!Number.isInteger(now)||now<0||now>0xffffffff)throw new RangeError('Use an unsigned 32-bit millis clock');
 const byte=typeof received==='string'?(received.length===1?received.charCodeAt(0):NaN):received;
 if(byte!==null&&(!Number.isInteger(byte)||byte<0||byte>255))throw new RangeError('One UART byte per sketch loop');
 const s:BleArmController={...previous,target:[...previous.target],current:[...previous.current],received:null,writes:[]};
 if(s.halted)return s;
 if(byte!==null){
  s.received=byte;const key=String.fromCharCode(byte);let accepted=true;
  if(key==='H'){
   for(let channel=0;channel<6;channel++){s.target[channel]=0;if(!s.armed)s.writes.push({channel,pulseUs:1500+8*s.current[channel]});}s.armed=true;
  }else if(key==='S')s.target=[...s.current];
  else if(s.armed&&(byte>=97&&byte<=102||byte>=65&&byte<=70)){
   const positive=byte>=97,channel=byte-(positive?97:65),[low,high]=armLimits[channel];s.target[channel]=Math.max(low,Math.min(high,s.target[channel]+(positive?2:-2)));
  }else accepted=false;
  if(accepted)print(s,'Command '+key);
 }
 if(!s.armed||((now-s.movedAt)>>>0)<25)return s;
 s.movedAt=now;
 for(let channel=0;channel<6;channel++)if(s.current[channel]!==s.target[channel]){
  s.current[channel]+=Math.max(-1,Math.min(1,s.target[channel]-s.current[channel]));
  s.writes.push({channel,pulseUs:1500+8*s.current[channel]});
 }
 return s;
}
