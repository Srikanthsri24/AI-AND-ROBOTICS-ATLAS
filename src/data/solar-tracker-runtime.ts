import {trackerControllerSetup,trackerControllerLoop,type TrackerController} from './solar-tracker-controller';
import {trackerHeadReadings} from './solar-tracker-head';
import type {trackerLogicCircuit} from './solar-tracker-logic-wiring';
import type {trackerWeatherCircuit} from './solar-tracker-weather-wiring';
import type {trackerHubCircuit} from './solar-tracker-servo-hub';
import type {TrackerPoint} from './solar-tracker-mechanics';

export type TrackerRuntimeCircuit={
 usb:boolean; programmed:boolean;
 logic:ReturnType<typeof trackerLogicCircuit>;
 weather:ReturnType<typeof trackerWeatherCircuit>;
 hub:ReturnType<typeof trackerHubCircuit>;
};
export type TrackerRuntime={
 clock:number; controller:TrackerController|null; pan:number;tilt:number;
 bootCount:number; status:'unpowered'|'upload-required'|'repair-light-inputs'|'running';
};
/** Physical pose survives USB loss; sketch SRAM and its boot-latched weather probe do not. */
export function trackerRuntimeInitial():TrackerRuntime{
 return {clock:0,controller:null,pan:90,tilt:90,bootCount:0,status:'unpowered'};
}
export function trackerRuntimeReset(state:TrackerRuntime):TrackerRuntime{
 return {...state,clock:0,controller:null};
}
/** One bounded visible frame. The retained .ino controller consumes geometrically
 * shaded CdS dividers at the actual physical pose, not the requested angles.
 * Motor slew is an illustrative no-load 180 deg/s limit, not a torque model.
 * Broken light paths halt this teaching trial: floating ADC values cannot be
 * predicted honestly by assigning a made-up zero or a normal connected value. */
export function trackerRuntimeFrame(state:TrackerRuntime,dt:number,circuit:TrackerRuntimeCircuit,
 lamp:TrackerPoint,brightness:number,temperature:number,humidity:number):TrackerRuntime{
 if(!Number.isFinite(dt)||dt<0||dt>100)throw new RangeError('Use a visible frame from 0 to 100 ms');
 // Validate lamp inputs even when unpowered, before they can enter a restored trial.
 trackerHeadReadings(lamp,state.pan,state.tilt,brightness);
 if(!circuit.usb||!circuit.programmed)return {...state,clock:0,controller:null,status:circuit.usb?'upload-required':'unpowered'};
 let controller=state.controller,clock=state.clock,bootCount=state.bootCount;
 if(!controller){controller=trackerControllerSetup(circuit.weather.readyForProbe);clock=0;bootCount++;}
 const ready=circuit.logic.channels.every(c=>c.readyForSample);
 // Freeze the exercise clock while repairing an open light path. A subsequent
 // reset is available to reproduce boot behaviour after a wiring change.
 if(!ready)return {...state,controller,clock,bootCount,status:'repair-light-inputs'};
 clock=(clock+dt)%0x100000000;
 const optical=trackerHeadReadings(lamp,state.pan,state.tilt,brightness);
 controller=trackerControllerLoop(controller,Math.floor(clock),{light:optical.values,
  temperature:circuit.weather.readyForProbe?temperature:NaN,
  humidity:circuit.weather.readyForProbe?humidity:NaN});
 const approach=(actual:number,target:number,axis:'pan'|'tilt')=>{
  if(!circuit.hub.axes.find(a=>a.axis===axis)?.canAcceptCommand)return actual;
  return actual+Math.sign(target-actual)*Math.min(Math.abs(target-actual),dt*.18);
 };
 return {clock,controller,bootCount,status:'running',pan:approach(state.pan,controller.pan,'pan'),tilt:approach(state.tilt,controller.tilt,'tilt')};
}
