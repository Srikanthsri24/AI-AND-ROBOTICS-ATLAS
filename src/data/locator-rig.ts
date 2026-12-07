import{locatorAssemblyInitial,locatorAssemblyPrepared,locatorContinuity,locatorTick,type LocatorAssembly}from'./locator-workshop';import{locatorUsbInitial,locatorUsbTick,locatorUsbConnected}from'./locator-usb';import{locatorBatteryAdvance}from'./locator-battery';import{locationControllerInitial,locationControllerLoop,type LocationController,locationFixFresh}from'./gps-gsm-controller';import{locationRadioInitial,locationRadioAdvance,type LocationRadio}from'./gps-gsm-radio';import type{TapUsbMotion}from'./tap-usb';
export type LocatorLiveStatus={logic:boolean;gps:boolean;radio:boolean;fix:boolean;registered:boolean;clock:number;pressed:boolean};
export type LocatorRig={assembly:LocatorAssembly;usb:TapUsbMotion;battery:number;clock:number;sourceClock:number;session:number;controller:LocationController|null;radio:LocationRadio;gpsWarm:number;sentenceAt:number;pressUntil:number;loaded:string|null};
export type LocatorRigInput={usb:boolean;battery:boolean;paused:boolean;program:string|null;flash?:number;pressed?:boolean;sky:boolean;stream:'live'|'silent'|'invalid'|'malformed';latitude:number;longitude:number;registered:boolean;handset:boolean};
export const locatorRigInitial=(prepared=false):LocatorRig=>({assembly:prepared?locatorAssemblyPrepared():locatorAssemblyInitial(),usb:locatorUsbInitial(),battery:0,clock:0,sourceClock:0,session:0,controller:null,radio:locationRadioInitial(),gpsWarm:0,sentenceAt:0,pressUntil:0,loaded:null});
export const locatorRigPress=(s:LocatorRig)=>({...s,pressUntil:s.clock+250});
export function locatorRigTick(previous:LocatorRig,ms:number,input:LocatorRigInput):LocatorRig{
 if(!Number.isFinite(ms)||ms<0||ms>100)throw new RangeError('Bound rig frames0…100ms');if(input.paused)return previous;
 const assembly=locatorTick(previous.assembly,ms),complete=assembly.done===42&&!assembly.active,usb=locatorUsbTick(previous.usb,ms,input.usb&&complete),battery=locatorBatteryAdvance(previous.battery,ms,input.battery&&complete),clock=previous.clock+ms,p=locatorContinuity(assembly,locatorUsbConnected(usb),battery===1),physicalPress=input.pressed===true||clock<previous.pressUntil;
 let controller=previous.controller,session=previous.session,sourceClock=previous.sourceClock,loaded=previous.loaded;
 if(!p.logic||input.program===null){controller=null;sourceClock=0;loaded=null;}
 else if(!controller||loaded!==input.program+'#'+(input.flash??0)){controller=locationControllerInitial(input.program,physicalPress&&p.button);sourceClock=0;session++;loaded=input.program+'#'+(input.flash??0);}
 sourceClock=controller?sourceClock+ms:0;
 const gpsWarm=p.gpsPower?previous.gpsWarm+ms:0,receiverFix=gpsWarm>=3000&&input.sky&&input.stream!=='invalid';let sentenceAt=previous.sentenceAt;const sentences=[];
 if(!p.gpsPower)sentenceAt=clock;
 else if(clock-sentenceAt>=1000){sentenceAt=clock;if(p.gpsSerial&&input.stream!=='silent')sentences.push({rmc:true,parsed:input.stream!=='malformed',fix:receiverFix,latitude:input.latitude,longitude:input.longitude});}
 const link={battery:p.radioPower,key:p.radioPower,uart:p.uart&&controller!==null,sim:p.sim,antenna:p.antenna,registered:input.registered,handset:input.handset,session};
 const r=locationRadioAdvance(controller??locationControllerInitial(),previous.radio,ms,link);
 if(controller)controller=locationControllerLoop(controller,{pressed:physicalPress&&p.button,modemBytes:r.modemBytes,sentences},Math.floor(sourceClock)>>>0);
 return{assembly,usb,battery,clock,sourceClock,session,controller,radio:r.radio,gpsWarm,sentenceAt,pressUntil:clock<previous.pressUntil?previous.pressUntil:0,loaded};
}
export function locatorRigStatus(s:LocatorRig,input:LocatorRigInput):LocatorLiveStatus{const p=locatorContinuity(s.assembly,locatorUsbConnected(s.usb),s.battery===1);return{logic:p.logic,gps:p.gpsPower,radio:p.radioPower,fix:s.gpsWarm>=3000&&input.sky&&input.stream!=='invalid',registered:p.radioPower&&input.registered,clock:s.clock,pressed:input.pressed===true||s.clock<s.pressUntil};}
export const locatorRigFresh=(s:LocatorRig)=>!!s.controller&&locationFixFresh(s.controller);
