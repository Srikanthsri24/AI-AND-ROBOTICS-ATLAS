import {roomThermostatBoot,roomThermostatLoop,type RoomThermostatInput,type RoomThermostatState} from './room-thermostat-controller';
import {roomUsbAdvance,roomUsbPowered,type RoomUsbMotion} from './room-usb';
import {roomPowerPresent} from './room-power';

export type RoomCalibrationPoint=0|512|1023;
export type RoomSession={
 assembled:boolean;paused:boolean;elapsedMs:number;usb:RoomUsbMotion;usbRequested:boolean;
 barrelWithdrawal:number;barrelRequested:boolean;firmware:boolean;boots:number;
 input:RoomThermostatInput;inputRevision:number;sampledRevision:number;sampledAdc:number|null;
 controller:RoomThermostatState|null;mcuTime:number;
 calibration:Partial<Record<RoomCalibrationPoint,{target:number;sample:number}>>;
 rotorAngle:number;rotorSpeed:number;log:{atMs:number;message:string}[];
};
export function roomSessionInitial(assembled=false):RoomSession{
 return {assembled,paused:false,elapsedMs:0,usb:{unoWithdrawal:16,hostWithdrawal:16},usbRequested:false,barrelWithdrawal:16,barrelRequested:false,firmware:false,boots:0,input:{adc:512,temperature:22,ack:true},inputRevision:0,sampledRevision:-1,sampledAdc:null,controller:null,mcuTime:0,calibration:{},rotorAngle:0,rotorSpeed:0,log:[]};
}
function append(s:RoomSession,message:string):RoomSession{return {...s,log:[...s.log,{atMs:s.elapsedMs,message}].slice(-60)};}
function editable(s:RoomSession){if(s.paused)throw new Error('Resume the workbench before changing the circuit.');}
export function roomSessionCalibrated(s:RoomSession){return ([0,512,1023] as const).every(adc=>s.calibration[adc]!==undefined);}
export function roomSessionStatus(s:RoomSession){const logic=roomUsbPowered(s.usb),supply=roomPowerPresent(true,s.barrelWithdrawal),command=logic&&s.assembled&&s.firmware&&!!s.controller?.fan;return {logic,supply,command,motor:command&&supply};}
export function roomSessionInput(s:RoomSession,input:RoomThermostatInput):RoomSession{
 editable(s);roomThermostatBoot(input);return {...s,input:{...input},inputRevision:s.inputRevision+1};
}
export function roomSessionUsb(s:RoomSession,connected:boolean):RoomSession{
 editable(s);if(connected&&!s.assembled)throw new Error('Complete and check the assembly before connecting USB.');return {...s,usbRequested:connected};
}
export function roomSessionBarrel(s:RoomSession,connected:boolean):RoomSession{
 editable(s);if(connected&&(!s.assembled||!s.firmware||!roomUsbPowered(s.usb)||!roomSessionCalibrated(s)))throw new Error('Connect USB, upload the sketch and check all three dial points before fitting the fan supply.');return {...s,barrelRequested:connected};
}
export function roomSessionUpload(s:RoomSession):RoomSession{
 editable(s);if(!s.assembled||!roomUsbPowered(s.usb))throw new Error('A checked assembly and fully seated USB plugs are required for upload.');
 if(s.barrelRequested||s.barrelWithdrawal!==16)throw new Error('Fully withdraw the independent fan barrel before upload.');
 const controller=roomThermostatBoot(s.input);
 return append({...s,firmware:true,controller,mcuTime:0,boots:s.boots+1,sampledAdc:null,sampledRevision:-1,calibration:{}},controller.serial);
}
export function roomSessionCapture(s:RoomSession):RoomSession{
 editable(s);const adc=s.input.adc;
 if(s.barrelRequested||s.barrelWithdrawal!==16)throw new Error('Keep the independent fan supply disconnected during calibration.');
 if(!s.controller?.reading||s.sampledAdc!==adc||s.sampledRevision!==s.inputRevision)throw new Error('Wait for a fresh successful sensor and dial sample before recording this point.');
 if(adc!==0&&adc!==512&&adc!==1023)throw new Error('Record the 18 °C end, centre and 32 °C end at ADC 0, 512 and 1023.');
 return append({...s,calibration:{...s.calibration,[adc]:{target:s.controller.reading.target,sample:s.controller.samples}}},`Dial check: ADC ${adc} → ${s.controller.reading.target.toFixed(2)} °C`);
}
export function roomSessionPause(s:RoomSession,paused:boolean):RoomSession{return {...s,paused};}
function bootIfPowered(s:RoomSession):RoomSession{
 const powered=roomUsbPowered(s.usb)&&s.assembled&&s.firmware;
 if(!powered)return s.controller?{...s,controller:null,mcuTime:0,sampledAdc:null,sampledRevision:-1}:s;
 if(s.controller)return s;
 const controller=roomThermostatBoot(s.input);return append({...s,controller,mcuTime:0,boots:s.boots+1,sampledAdc:null,sampledRevision:-1},controller.serial);
}
/** One virtual MCU loop runs on each 750 ms sampling boundary independently of
 * render rate. No sample is invented while USB is moving or power is absent.
 * Rotor speed is an illustrative normalized speed, not a measured RPM model.
 */
export function roomSessionTick(state:RoomSession,dt:number):RoomSession{
 if(!Number.isFinite(dt)||dt<0)throw new RangeError('Workbench elapsed time must be finite and non-negative.');
 if(state.paused||dt===0)return state;
 let s=bootIfPowered(state),remaining=dt;
 while(remaining>1e-8){
  const usbTarget=s.usbRequested?0:16,usbFirst=s.usbRequested?'hostWithdrawal':'unoWithdrawal',usbSecond=s.usbRequested?'unoWithdrawal':'hostWithdrawal';
  const movingUsb=[usbFirst,usbSecond].find(k=>s.usb[k as keyof RoomUsbMotion]!==usbTarget) as keyof RoomUsbMotion|undefined;
  const usbBoundary=movingUsb?Math.abs(s.usb[movingUsb]-usbTarget)/.024:Infinity;
  const barrelTarget=s.barrelRequested?0:16,barrelBoundary=s.barrelWithdrawal!==barrelTarget?Math.abs(s.barrelWithdrawal-barrelTarget)/.016:Infinity;
  const before=roomSessionStatus(s),losesUsb=before.logic&&!s.usbRequested;
  if(losesUsb)s={...s,controller:null,mcuTime:0,sampledAdc:null,sampledRevision:-1};
  const sampleBoundary=s.controller?750-(((Math.floor(s.mcuTime)-s.controller.sampledAt)>>>0)+(s.mcuTime-Math.floor(s.mcuTime))):Infinity;
  const step=Math.min(remaining,usbBoundary,barrelBoundary,Math.max(1e-8,sampleBoundary));
  // A separating connector no longer supplies power during this interval.
  const motor=before.motor&&!losesUsb&&s.barrelRequested;
  const targetSpeed=motor?1:0,tau=motor?320:520,decay=Math.exp(-step/tau),speed=targetSpeed+(s.rotorSpeed-targetSpeed)*decay;
  const angle=(s.rotorAngle+(.018*(targetSpeed*step+(s.rotorSpeed-targetSpeed)*tau*(1-decay))))%(2*Math.PI);
  let withdrawal=s.barrelWithdrawal+Math.sign(barrelTarget-s.barrelWithdrawal)*Math.min(Math.abs(barrelTarget-s.barrelWithdrawal),step*.016);
  if(Math.abs(withdrawal-barrelTarget)<1e-8)withdrawal=barrelTarget;
  const wasPowered=roomUsbPowered(s.usb),clock=s.mcuTime+step;
  s={...s,elapsedMs:s.elapsedMs+step,usb:roomUsbAdvance(s.usb,step,s.usbRequested),barrelWithdrawal:withdrawal,rotorAngle:angle,rotorSpeed:speed};
  if(s.controller&&wasPowered&&!losesUsb){
   const previous=s.controller,controller=roomThermostatLoop(previous,s.input,Math.floor(clock+1e-8));s={...s,mcuTime:clock,controller};
   if(controller.samples>previous.samples){s={...s,sampledAdc:controller.reading?s.input.adc:null,sampledRevision:s.inputRevision};if(controller.serial)s=append(s,controller.serial);}
  }
  s=bootIfPowered(s);remaining-=step;
 }
 return s;
}
