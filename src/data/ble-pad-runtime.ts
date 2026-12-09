import{blePadInitial,blePadLoop,type BlePadController,type BlePadReport}from'./ble-pad-controller';
import{blePadResolvedInputs,type BlePadLead,type BlePadSwitchPath}from'./ble-pad-circuit';
export type BlePadRuntime={controller:BlePadController;powered:boolean;programLoaded:boolean;hostConnected:boolean;hat:number;buttons:number;reports:BlePadReport[]};
export type BlePadRuntimeObservation={leads:readonly BlePadLead[];switches:readonly BlePadSwitchPath[];powered:boolean;programLoaded:boolean;hostConnected:boolean};
export function blePadRuntimeInitial():BlePadRuntime{return{controller:blePadInitial(),powered:false,programLoaded:false,hostConnected:false,hat:8,buttons:0,reports:[]};}
/** One sketch loop from observed circuit edges. Source/program loss resets the
 * MCU and releases the simulated host immediately; it cannot retain a command.
 * Host connection is a local simulated link, never physical Bluetooth pairing. */
export function blePadRuntimeLoop(previous:BlePadRuntime,observation:BlePadRuntimeObservation,now:number):BlePadRuntime{
 if(!Number.isInteger(now)||now<0||now>0xffffffff)throw new RangeError('Expected uint32 millis.');
 const{powered,programLoaded}=observation,inputs=blePadResolvedInputs(observation.leads,observation.switches,powered,programLoaded),hostConnected=!!inputs&&observation.hostConnected;
 if(!inputs)return{controller:blePadInitial(),powered,programLoaded,hostConnected:false,hat:8,buttons:0,reports:[]};
 const controller=blePadLoop(previous.controller,inputs,hostConnected,now);
 return{controller,powered,programLoaded,hostConnected,hat:hostConnected?controller.lastHat:8,buttons:hostConnected?controller.lastButtons:0,reports:controller.reports};
}
