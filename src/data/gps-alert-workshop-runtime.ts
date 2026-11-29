import {gpsRuntimeInitial,gpsRuntimeAdvance,gpsRuntimeInput,gpsRuntimeAcknowledge,gpsRuntimeResume,type GpsRuntimeInput,type GpsRuntime} from './gps-alert-runtime';
import {gpsAssemblyInitial,gpsAssemblyAdvance,gpsAssemblyCommand,gpsAssemblyPowerAllowed,gpsAssemblySeated,type GpsAssembly} from './gps-alert-assembly';
export type GpsWorkshopRuntime={runtime:GpsRuntime;assembly:GpsAssembly};
function circuit(a:GpsAssembly){const seat=(id:string)=>gpsAssemblySeated(a,id);return {
 buttonCircuit:seat('gps-button')&&seat('gps-wire-button')&&seat('gps-wire-button-ground'),
 ledCircuit:seat('gps-resistor')&&seat('gps-led')&&seat('gps-wire-led')&&seat('gps-wire-led-ground'),
 gpsPower:seat('gps-wire-vin')&&seat('gps-wire-ground'),gpsTx:seat('gps-wire-tx')&&seat('gps-wire-ground'),
};}
export const gpsWorkshopInitial=(now:number,assembled=false):GpsWorkshopRuntime=>{const assembly=gpsAssemblyInitial(assembled);return {assembly,runtime:gpsRuntimeInput(gpsRuntimeInitial(now),circuit(assembly),now)};};
export function gpsWorkshopAdvance(previous:GpsWorkshopRuntime,now:number):GpsWorkshopRuntime{
 const runtime=gpsRuntimeAdvance(previous.runtime,now),assembly=gpsAssemblyAdvance(previous.assembly,Math.max(0,now-previous.runtime.lastMs));
 return {assembly,runtime:gpsRuntimeInput(runtime,circuit(assembly),runtime.lastMs)};
}
export function gpsWorkshopInput(previous:GpsWorkshopRuntime,patch:Partial<Pick<GpsRuntimeInput,'usbOn'|'programLoaded'|'pressed'|'reception'>>,now:number){
 const r=gpsWorkshopAdvance(previous,now);
 if(patch.usbOn&&!gpsAssemblyPowerAllowed(r.assembly))return {...r,assembly:{...r.assembly,message:'Finish seating the breadboard components and wait for all motion to stop before connecting USB.'}};
 return {...r,runtime:gpsRuntimeInput(r.runtime,patch,r.runtime.lastMs)};
}
export function gpsWorkshopFit(previous:GpsWorkshopRuntime,id:string,seated:boolean,now:number){const r=gpsWorkshopAdvance(previous,now);return {...r,assembly:gpsAssemblyCommand(r.assembly,id,seated,r.runtime.input.usbOn)};}
export function gpsWorkshopAcknowledge(previous:GpsWorkshopRuntime,now:number){const r=gpsWorkshopAdvance(previous,now);return {...r,runtime:gpsRuntimeAcknowledge(r.runtime,r.runtime.lastMs)};}
export function gpsWorkshopResume(previous:GpsWorkshopRuntime,now:number){return {...previous,runtime:gpsRuntimeResume(previous.runtime,now)};}
