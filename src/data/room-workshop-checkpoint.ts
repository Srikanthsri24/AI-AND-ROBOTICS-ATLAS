import{roomBuildDone,roomBuildInitial,roomBuildRestore,roomBuildSerialize,type RoomBuildState}from'./room-build';
import{roomSessionInitial,type RoomSession}from'./room-thermostat-session';
import{roomThermostatTarget}from'./room-thermostat-controller';
import{roomUsbAdvance,roomUsbPowered}from'./room-usb';
import{roomStorySteps,type RoomStory}from'./room-thermostat-story';
export type RoomWorkshopView='assembly'|'working';
export type RoomWorkshopCheckpoint={build:RoomBuildState;session:RoomSession;story:RoomStory|null;view:RoomWorkshopView;notice:string|null};
const finite=(n:unknown,min=0,max=Number.MAX_SAFE_INTEGER):n is number=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max;
const integer=(n:unknown,min=0,max=Number.MAX_SAFE_INTEGER):n is number=>finite(n,min,max)&&Number.isSafeInteger(n);
const bool=(v:unknown):v is boolean=>typeof v==='boolean';
const object=(v:unknown):v is Record<string,any>=>!!v&&typeof v==='object'&&!Array.isArray(v);
function restoredSession(value:unknown):RoomSession|null{
 if(!object(value))return null;const s=value;
 if(s.assembled!==true||!bool(s.paused)||!finite(s.elapsedMs,0,Number.MAX_SAFE_INTEGER-10000)||!object(s.usb)||!finite(s.usb.unoWithdrawal,0,16)||!finite(s.usb.hostWithdrawal,0,16)||s.usb.hostWithdrawal>0&&s.usb.unoWithdrawal!==16||!bool(s.usbRequested)||!finite(s.barrelWithdrawal,0,16)||!bool(s.barrelRequested)||!bool(s.firmware)||!integer(s.boots)||!object(s.input)||!integer(s.input.adc,0,1023)||s.input.temperature!==null&&!finite(s.input.temperature,-Number.MAX_VALUE,Number.MAX_VALUE)||!bool(s.input.ack)||!integer(s.inputRevision,0,Number.MAX_SAFE_INTEGER-10000)||!integer(s.sampledRevision,-1,s.inputRevision)||s.sampledAdc!==null&&!integer(s.sampledAdc,0,1023)||!finite(s.mcuTime,0,s.elapsedMs)||!finite(s.rotorAngle,0,2*Math.PI)||!finite(s.rotorSpeed,0,1)||!object(s.calibration)||!Array.isArray(s.log)||s.log.length>60)return null;
 const calibration:RoomSession['calibration']={};
 for(const [key,point]of Object.entries(s.calibration)){
  if(!['0','512','1023'].includes(key)||!object(point)||point.target!==roomThermostatTarget(Number(key))||!integer(point.sample,1))return null;
  calibration[Number(key)as 0|512|1023]={target:point.target,sample:point.sample};
 }
 if(!s.firmware&&(s.boots!==0||Object.keys(calibration).length))return null;
 if(s.firmware&&s.boots<1)return null;
 if((s.barrelRequested||s.barrelWithdrawal<16)&&(!s.firmware||Object.keys(calibration).length!==3))return null;
 let controller:RoomSession['controller']=null;
 if(s.controller!==null){
  const c=s.controller;if(!s.firmware||!roomUsbPowered({unoWithdrawal:s.usb.unoWithdrawal,hostWithdrawal:s.usb.hostWithdrawal})||!object(c)||!integer(c.clockMs)||c.clockMs!==Math.floor(s.mcuTime+1e-8)||!integer(c.samples)||c.samples!==Math.floor(c.clockMs/750)||!integer(c.sampledAt,0,0xffffffff)||c.sampledAt!==((c.samples*750)>>>0)||!bool(c.sensorReady)||!bool(c.fan)||typeof c.serial!=='string')return null;
  if(c.reading!==null){
   if(!object(c.reading)||!finite(c.reading.temperature,-Number.MAX_VALUE,Number.MAX_VALUE)||!Number.isFinite(Math.fround(c.reading.temperature))||c.reading.temperature!==Math.fround(c.reading.temperature)||s.sampledAdc===null||c.reading.target!==roomThermostatTarget(s.sampledAdc)||!c.sensorReady||c.samples<1)return null;
   const lower=Math.fround(c.reading.target-.5),upper=Math.fround(c.reading.target+.5);
   if(c.reading.temperature<=lower&&c.fan||c.reading.temperature>=upper&&!c.fan)return null;
  }else if(c.fan||s.sampledAdc!==null||c.samples>0&&c.sensorReady)return null;
  const serial=c.samples===0?'temperature_C,target_C,fan':c.reading?`${c.reading.temperature.toFixed(2)},${c.reading.target.toFixed(2)},${c.fan?'ON':'OFF'}`:'Sensor unavailable. Fan off.';
  if(c.serial!==''&&c.serial!==serial)return null;
  controller={clockMs:c.clockMs,sampledAt:c.sampledAt,sensorReady:c.sensorReady,fan:c.fan,samples:c.samples,reading:c.reading?{temperature:c.reading.temperature,target:c.reading.target}:null,serial:c.serial};
 }else if(s.mcuTime!==0||s.sampledAdc!==null||s.sampledRevision!==-1||s.firmware&&roomUsbPowered({unoWithdrawal:s.usb.unoWithdrawal,hostWithdrawal:s.usb.hostWithdrawal}))return null;
 let last=-1;const log:RoomSession['log']=[];
 for(const entry of s.log){if(!object(entry)||!finite(entry.atMs,0,s.elapsedMs)||entry.atMs<last||typeof entry.message!=='string'||entry.message.length>256)return null;last=entry.atMs;log.push({atMs:entry.atMs,message:entry.message});}
 return{assembled:true,paused:true,elapsedMs:s.elapsedMs,usb:{unoWithdrawal:s.usb.unoWithdrawal,hostWithdrawal:s.usb.hostWithdrawal},usbRequested:s.usbRequested,barrelWithdrawal:s.barrelWithdrawal,barrelRequested:s.barrelRequested,firmware:s.firmware,boots:s.boots,input:{adc:s.input.adc,temperature:s.input.temperature,ack:s.input.ack},inputRevision:s.inputRevision,sampledRevision:s.sampledRevision,sampledAdc:s.sampledAdc,controller,mcuTime:s.mcuTime,calibration,rotorAngle:s.rotorAngle,rotorSpeed:s.rotorSpeed,log};
}
function restoredStory(value:unknown,session:RoomSession):RoomStory|null|false{
 if(value===null)return null;
 if(!object(value)||!integer(value.step,0,roomStorySteps.length-1)||!finite(value.time)||!bool(value.running))return false;
 const last=roomStorySteps.length-1,duration=roomStorySteps[value.step].duration;
 if(value.running!==(value.step<last)||value.step===last&&value.time!==0||value.step<last&&value.time>=duration)return false;
 if(value.running){
  const elapsed=roomStorySteps.slice(0,value.step).reduce((n,p)=>n+p.duration,0)+value.time;
  if(Math.abs(session.elapsedMs-elapsed)>1e-5||session.firmware!==(value.step>0))return false;
  if(!session.usbRequested)return false;
  if(value.step===0){const expected=roomUsbAdvance({unoWithdrawal:16,hostWithdrawal:16},value.time,true);if(Math.abs(expected.unoWithdrawal-session.usb.unoWithdrawal)>1e-5||Math.abs(expected.hostWithdrawal-session.usb.hostWithdrawal)>1e-5)return false;}
  else if(!roomUsbPowered(session.usb)||!session.controller||session.boots!==1||Math.abs(session.mcuTime-(elapsed-1600))>1e-5)return false;
  const expectedBarrel=value.step<6?16:value.step===6?Math.max(0,16-value.time*.016):0;
  if(session.barrelRequested!==(value.step>=6)||Math.abs(session.barrelWithdrawal-expectedBarrel)>1e-5)return false;
  const adc=value.step===2?0:value.step===4?1023:512;
  if(session.input.adc!==adc||!session.input.ack||session.input.temperature===null)return false;
  for(const[step,key]of[[3,0],[4,512],[5,1023]]as const)if(value.step>=step&&!session.calibration[key])return false;
 }
 return{step:value.step,time:value.time,running:value.running,session};
}
export function roomWorkshopInitial(build=roomBuildInitial()):RoomWorkshopCheckpoint{return{build,session:roomSessionInitial(roomBuildDone(build)),story:null,view:'assembly',notice:null};}
export function roomWorkshopSerialize(checkpoint:Omit<RoomWorkshopCheckpoint,'notice'>){
 const complete=roomBuildDone(checkpoint.build);
 return JSON.stringify({version:2,build:JSON.parse(roomBuildSerialize(checkpoint.build)),view:complete?checkpoint.view:'assembly',session:complete?checkpoint.session:null,story:complete&&checkpoint.story?{step:checkpoint.story.step,time:checkpoint.story.time,running:checkpoint.story.running}:null});
}
export function roomWorkshopRestore(raw:string|null,legacyBuild:string|null=null):RoomWorkshopCheckpoint{
 const fallback=roomWorkshopInitial(roomBuildRestore(legacyBuild));if(raw===null)return fallback;
 try{
  const value=JSON.parse(raw);if(!object(value)||value.version!==2||!object(value.build))return{...fallback,notice:'The saved workshop could not be read. Your last valid assembly save is available.'};
  const build=roomBuildRestore(JSON.stringify(value.build));
  if(value.build.version!==1||build.current!==value.build.current||build.completed!==value.build.completed||build.progress!==value.build.progress)return{...fallback,notice:'The saved assembly could not be read. Start from the last valid assembly save.'};
  const initial=roomWorkshopInitial(build);if(!roomBuildDone(build))return initial;
  const session=restoredSession(value.session),story=session?restoredStory(value.story,session):false;
  if(!session||story===false||!['assembly','working'].includes(value.view))return{...initial,session:{...initial.session,paused:true},notice:'Your completed assembly is saved. The saved program state could not be restored; reconnect, upload and calibrate again.'};
  return{build,session,story,view:value.view,notice:'Workshop restored paused. Resume when you are ready.'};
 }catch{return{...fallback,notice:'The saved workshop could not be read. Your last valid assembly save is available.'};}
}
