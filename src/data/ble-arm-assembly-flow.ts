import {bleArmServiceInitial,bleArmServiceSelect,bleArmServicePower,bleArmServiceConnect,bleArmServiceCommand,bleArmServiceAdvance,bleArmServiceObserve,bleArmServiceRecord,type BleArmServiceBench,type BleArmCalibrationCheck} from './ble-arm-calibration';
import {raArmAssemblyInitial,raArmAssemblyStart,raArmAssemblyAdvance,raArmMechanicalFits,type RaArmAssembly} from './rover-arm-assembly';
/** Unloaded checks and mechanical fitting only. Electronics, final wiring and
 * the operating/contact trial remain separate stages of the full workshop. */
export type BleArmAssemblyFlow={phase:'unloaded-checks'|'mechanics';service:BleArmServiceBench;assembly:RaArmAssembly};
export type BleArmAssemblyAction=
 |{type:'select';channel:number}|{type:'power';source:'logic'|'servo';on:boolean}|{type:'connect';connected:boolean}
 |{type:'request'|'observe';check:BleArmCalibrationCheck}|{type:'record'}|{type:'begin-mechanics'}
 |{type:'fit';id:string}|{type:'advance';ms:number};
export const bleArmAssemblyInitial=():BleArmAssemblyFlow=>({phase:'unloaded-checks',service:bleArmServiceInitial(),assembly:raArmAssemblyInitial()});
export const bleArmMechanicsReady=(s:BleArmAssemblyFlow)=>s.phase==='mechanics'&&!s.assembly.active&&raArmMechanicalFits.every(f=>s.assembly.completed.includes(f.id));
export function bleArmAssemblyAct(s:BleArmAssemblyFlow,action:BleArmAssemblyAction):BleArmAssemblyFlow{
 if(action.type==='advance'){
  if(!Number.isFinite(action.ms)||action.ms<0||action.ms>60000)throw new RangeError('Use a finite workshop interval up to one minute');
  return s.phase==='unloaded-checks'?{...s,service:bleArmServiceAdvance(s.service,action.ms)}:{...s,assembly:raArmAssemblyAdvance(s.assembly,action.ms)};
 }
 if(action.type==='begin-mechanics'){
  if(s.phase!=='unloaded-checks')throw new Error('Mechanical fitting has already started');
  const channels=new Set(s.assembly.calibrated.map(c=>c.channel));
  if(channels.size!==6||Array.from({length:6},(_,i)=>i).some(i=>!channels.has(i))||s.service.bench.host||s.service.bench.servo)throw new Error('Record all six unloaded checks and switch both sources off first');
  return{...s,phase:'mechanics'};
 }
 if(action.type==='fit'){
  if(s.phase!=='mechanics')throw new Error('Finish all unloaded checks before fitting the mechanism');
  return{...s,assembly:raArmAssemblyStart(s.assembly,action.id,{usb:s.service.bench.host,servoSupply:s.service.bench.servo})};
 }
 if(s.phase!=='unloaded-checks')throw new Error('Keep power disconnected while fitting the mechanism');
 switch(action.type){
  case'select':if(s.assembly.calibrated.some(c=>c.channel===action.channel))throw new Error('This servo check is already recorded');return{...s,service:bleArmServiceSelect(s.service,action.channel)};
  case'power':return{...s,service:bleArmServicePower(s.service,action.source,action.on)};
  case'connect':return{...s,service:bleArmServiceConnect(s.service,action.connected)};
  case'request':return{...s,service:bleArmServiceCommand(s.service,action.check)};
  case'observe':return{...s,service:bleArmServiceObserve(s.service,action.check)};
  case'record':{const next=bleArmServiceRecord(s.service,s.assembly);return{...s,...next};}
 }
}
