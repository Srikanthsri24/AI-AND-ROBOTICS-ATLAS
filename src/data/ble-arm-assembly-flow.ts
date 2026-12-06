import {bleArmWiringInitial,bleArmWiringStart,bleArmWiringAdvance,type BleArmWiring} from './ble-arm-wiring';
import {bleArmBoardAssemblyInitial,bleArmBoardFitStart,bleArmBoardFitAdvance,bleArmSecuredBoards,type BleArmBoardAssembly} from './ble-arm-board-assembly';
import {bleArmServiceInitial,bleArmServiceSelect,bleArmServicePower,bleArmServiceConnect,bleArmServiceCommand,bleArmServiceAdvance,bleArmServiceObserve,bleArmServiceRecord,type BleArmServiceBench,type BleArmCalibrationCheck} from './ble-arm-calibration';
import {raArmAssemblyInitial,raArmAssemblyStart,raArmAssemblyAdvance,raArmMechanicalFits,type RaArmAssembly} from './rover-arm-assembly';
/** Source-driven unloaded checks, mechanism and controller mounting. Final
 * connections and the operating/contact trial are separate workshop stages. */
export type BleArmAssemblyFlow={phase:'unloaded-checks'|'mechanics'|'boards'|'wiring';service:BleArmServiceBench;assembly:RaArmAssembly;boards:BleArmBoardAssembly;wiring:BleArmWiring};
export type BleArmAssemblyAction=
 |{type:'select';channel:number}|{type:'power';source:'logic'|'servo';on:boolean}|{type:'connect';connected:boolean}
 |{type:'request'|'observe';check:BleArmCalibrationCheck}|{type:'record'}|{type:'begin-mechanics'}|{type:'begin-boards'}|{type:'begin-wiring'}
 |{type:'fit';id:string}|{type:'advance';ms:number};
export const bleArmAssemblyInitial=():BleArmAssemblyFlow=>({phase:'unloaded-checks',service:bleArmServiceInitial(),assembly:raArmAssemblyInitial(),boards:bleArmBoardAssemblyInitial(),wiring:bleArmWiringInitial()});
export const bleArmMechanicsReady=(s:BleArmAssemblyFlow)=>s.phase==='mechanics'&&!s.assembly.active&&raArmMechanicalFits.every(f=>s.assembly.completed.includes(f.id));
export const bleArmControllersReady=(s:BleArmAssemblyFlow)=>s.phase==='boards'&&!s.boards.active&&bleArmSecuredBoards(s.boards).length===3;
export function bleArmAssemblyAct(s:BleArmAssemblyFlow,action:BleArmAssemblyAction):BleArmAssemblyFlow{
 if(action.type==='advance'){
  if(!Number.isFinite(action.ms)||action.ms<0||action.ms>60000)throw new RangeError('Use a finite workshop interval up to one minute');
  if(s.phase==='wiring')return{...s,wiring:bleArmWiringAdvance(s.wiring,action.ms)};
  return s.phase==='unloaded-checks'?{...s,service:bleArmServiceAdvance(s.service,action.ms)}:s.phase==='mechanics'?{...s,assembly:raArmAssemblyAdvance(s.assembly,action.ms)}:{...s,boards:bleArmBoardFitAdvance(s.boards,action.ms)};
 }
 if(action.type==='begin-mechanics'){
  if(s.phase!=='unloaded-checks')throw new Error('Mechanical fitting has already started');
  const channels=new Set(s.assembly.calibrated.map(c=>c.channel));
  if(channels.size!==6||Array.from({length:6},(_,i)=>i).some(i=>!channels.has(i))||s.service.bench.host||s.service.bench.servo)throw new Error('Record all six unloaded checks and switch both sources off first');
  return{...s,phase:'mechanics'};
 }
 if(action.type==='begin-boards'){
  if(!bleArmMechanicsReady(s)||s.service.bench.host||s.service.bench.servo)throw new Error('Finish the mechanical assembly with both sources off first');
  return{...s,phase:'boards'};
 }
 if(action.type==='begin-wiring'){
  if(!bleArmControllersReady(s)||s.service.bench.host||s.service.bench.servo)throw new Error('Finish all controller mounting before final wiring');
  return{...s,phase:'wiring'};
 }
 if(action.type==='fit'){
  if(s.phase==='wiring')return{...s,wiring:bleArmWiringStart(s.wiring,action.id)};
  if(s.phase==='boards')return{...s,boards:bleArmBoardFitStart(s.boards,action.id,s.assembly,{usb:s.service.bench.host,servoSupply:s.service.bench.servo})};
  if(s.phase!=='mechanics')throw new Error('Finish all unloaded checks before fitting the mechanism');
  return{...s,assembly:raArmAssemblyStart(s.assembly,action.id,{usb:s.service.bench.host,servoSupply:s.service.bench.servo})};
 }
 if(s.phase!=='unloaded-checks')throw new Error('Keep power disconnected while fitting hardware');
 switch(action.type){
  case'select':if(s.assembly.calibrated.some(c=>c.channel===action.channel))throw new Error('This servo check is already recorded');return{...s,service:bleArmServiceSelect(s.service,action.channel)};
  case'power':return{...s,service:bleArmServicePower(s.service,action.source,action.on)};
  case'connect':return{...s,service:bleArmServiceConnect(s.service,action.connected)};
  case'request':return{...s,service:bleArmServiceCommand(s.service,action.check)};
  case'observe':return{...s,service:bleArmServiceObserve(s.service,action.check)};
  case'record':{const next=bleArmServiceRecord(s.service,s.assembly);return{...s,...next};}
 }
}
