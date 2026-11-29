import {exhibitWiredInput} from './exhibition-lock-electronics';
import {exhibitWorkshopInitial,exhibitWorkshopAdvance,type ExhibitWorkshop,type ExhibitWorkshopInput} from './exhibition-lock-workshop';
import {exhibitFittingInitial,exhibitFittingAdvance,exhibitFittingCommand,exhibitFittingSettled,exhibitFittingPowerAllowed,exhibitLinkFitted,type ExhibitFitting,type ExhibitFittingAction} from './exhibition-lock-fitting';
import {exhibitConnectorsInitial,exhibitConnectorsAdvance,exhibitConnectorCommand,exhibitConnected,type ExhibitConnectors} from './exhibition-lock-connectors';
export type ExhibitRuntime={lastMs:number;state:ExhibitWorkshop;fitting:ExhibitFitting;connectors:ExhibitConnectors;input:ExhibitWorkshopInput};
export const exhibitRuntimeInitial=(nowMs:number):ExhibitRuntime=>{if(!Number.isFinite(nowMs)||nowMs<0)throw new RangeError('Invalid runtime clock');return {lastMs:nowMs,state:exhibitWorkshopInitial(),fitting:exhibitFittingInitial(),connectors:exhibitConnectorsInitial(),input:{usbOn:false,programLoaded:true,keyCircuit:true,reedCircuit:true,servoPower:false,servoSignal:true,commonGround:true,redCircuit:true,greenCircuit:true,keys:[],requestedDoorAngle:0}};};
export const exhibitRuntimePowerAllowed=(r:ExhibitRuntime)=>exhibitFittingPowerAllowed(r.fitting)&&r.connectors.moving===null;
export const exhibitRuntimeWired=(r:ExhibitRuntime)=>({...exhibitWiredInput(exhibitConnected(r.connectors),r.input.usbOn&&exhibitRuntimePowerAllowed(r),r.input.programLoaded,r.input.servoPower&&exhibitRuntimePowerAllowed(r),r.input.keys,r.input.requestedDoorAngle),linkageConnected:exhibitLinkFitted(r.fitting),calibrationAngle:r.input.calibrationAngle,controlMode:r.input.controlMode});
/** Monotonic event clock, independent of 3D rendering. Long active intervals are
 * chunked only to respect each controller's checked interval, never discarded. */
export function exhibitRuntimeAdvance(previous:ExhibitRuntime,nowMs:number):ExhibitRuntime{
 if(!Number.isFinite(nowMs)||nowMs<0)throw new RangeError('Invalid runtime clock');
 const end=Math.max(previous.lastMs,nowMs);let remaining=end-previous.lastMs,r=previous;
 do{const ms=Math.min(remaining,60000);r={...r,fitting:exhibitFittingAdvance(r.fitting,ms),connectors:exhibitConnectorsAdvance(r.connectors,ms)};r={...r,state:exhibitWorkshopAdvance(r.state,exhibitRuntimeWired(r),ms)};remaining-=ms;}while(remaining>1e-9);
 return {...r,lastMs:end};
}
export function exhibitRuntimeInput(previous:ExhibitRuntime,patch:Partial<ExhibitWorkshopInput>,nowMs:number){const r=exhibitRuntimeAdvance(previous,nowMs);if((patch.usbOn||patch.servoPower)&&!exhibitRuntimePowerAllowed(r))return r;return exhibitRuntimeAdvance({...r,input:{...r.input,...patch}},r.lastMs);}
export function exhibitRuntimeFit(previous:ExhibitRuntime,action:ExhibitFittingAction,nowMs:number){const r=exhibitRuntimeAdvance(previous,nowMs);if(r.connectors.moving)return {...r,fitting:{...r.fitting,message:'Wait for the connector to finish moving before handling mechanical parts.'}};return exhibitRuntimeAdvance({...r,fitting:exhibitFittingCommand(r.fitting,action,{usbOn:r.input.usbOn,servoPower:r.input.servoPower,servoAngle:r.state.servoAngle,boltAngle:r.state.boltAngle}),input:{...r.input,calibrationAngle:undefined}},r.lastMs);}
export function exhibitRuntimeConnector(previous:ExhibitRuntime,id:string,seated:boolean,nowMs:number){const r=exhibitRuntimeAdvance(previous,nowMs);return exhibitRuntimeAdvance({...r,connectors:exhibitConnectorCommand(r.connectors,id,seated,{usbOn:r.input.usbOn,servoPower:r.input.servoPower,fittingSettled:exhibitFittingSettled(r.fitting)})},r.lastMs);}
/** Hidden tabs pause this teaching model and release held keys. Resuming starts
 * a fresh wall-clock origin without teleporting any physical part. */
export function exhibitRuntimeResume(r:ExhibitRuntime,nowMs:number){if(!Number.isFinite(nowMs)||nowMs<r.lastMs)throw new RangeError('Invalid resume clock');return exhibitRuntimeAdvance({...r,lastMs:nowMs,input:{...r.input,keys:[]}},nowMs);}
