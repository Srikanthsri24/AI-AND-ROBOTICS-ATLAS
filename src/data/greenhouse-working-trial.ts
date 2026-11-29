import {greenhouseOperationAdvance,type GreenhouseOperation} from './greenhouse-operation';
import {greenhousePhysicalCircuitInput,type GreenhouseFittings,type GreenhousePhysicalSources} from './greenhouse-fitted-circuit';
import {greenhouseCircuit} from './greenhouse-circuit';
import {greenhouseLoadedProgramSettings,type GreenhouseModelProgram} from './greenhouse-programming';
import {greenhouseTelemetryInitial,greenhouseTelemetryAdvance,type GreenhouseTelemetry,type GreenhouseNetworkFitting,type GreenhouseHostNetwork} from './greenhouse-network';
export type GreenhouseWorkingTrial={operation:GreenhouseOperation;telemetry:GreenhouseTelemetry;remainderMs:number};
export type GreenhouseWorkingInput=GreenhousePhysicalSources&{fittings:GreenhouseFittings;program:GreenhouseModelProgram;network:GreenhouseNetworkFitting;host:GreenhouseHostNetwork;pageOpen:boolean;soilAdc:number;temperatureAdc:number;physicalFlowMlPerSecond?:number};
/** Start from the existing physical world, never a new reservoir/cup. The
 * shared millisecond loop keeps control, water transport and remote sampling
 * causal even if a browser frame spans a dashboard refresh boundary. */
export function greenhouseWorkingInitial(operation:GreenhouseOperation):GreenhouseWorkingTrial{
 return {operation:{...operation,remainderMs:0},telemetry:{...greenhouseTelemetryInitial(),clockMs:operation.fluid.clockMs},remainderMs:operation.remainderMs};
}
/** A synchronous frame snapshot, rebuilt from actual retained fits on every
 * public advance. It is never a long-lived cache of mutable fitting objects. */
export function greenhouseWorkingFrame(input:GreenhouseWorkingInput){
 const circuitInput=greenhousePhysicalCircuitInput(input.fittings,input),circuit=greenhouseCircuit(circuitInput),settings=greenhouseLoadedProgramSettings(input.program);
 const advance=(previous:GreenhouseWorkingTrial,elapsedMs:number,soilAdc=input.soilAdc):GreenhouseWorkingTrial=>{
  if(!Number.isFinite(elapsedMs)||elapsedMs<0||!Number.isSafeInteger(Math.floor(elapsedMs)))throw new RangeError('Invalid working-trial interval');
  const operating={...circuitInput,...settings,soilAdc,temperatureAdc:input.temperatureAdc,flowMlPerSecond:input.physicalFlowMlPerSecond},total=previous.remainderMs+elapsedMs,steps=Math.floor(total+1e-9),remainderMs=Math.max(0,Math.round((total-steps)*1e9)/1e9);
  let operation=greenhouseOperationAdvance(previous.operation,operating,0),telemetry=previous.telemetry;
  const remote=()=>({fitting:input.network,host:input.host,logicPowered:circuit.logic,programLoaded:input.program.kind==='greenhouse',pageOpen:input.pageOpen,controller:operation.controller});
  telemetry=greenhouseTelemetryAdvance(telemetry,remote(),0);
  for(let n=0;n<steps;n++){operation=greenhouseOperationAdvance(operation,operating,1);telemetry=greenhouseTelemetryAdvance(telemetry,remote(),1);}
  return{operation,telemetry,remainderMs};
 };
 return{circuitInput,circuit,advance};
}
export function greenhouseWorkingAdvance(previous:GreenhouseWorkingTrial,input:GreenhouseWorkingInput,elapsedMs:number):GreenhouseWorkingTrial{return greenhouseWorkingFrame(input).advance(previous,elapsedMs);}
export function greenhouseWorkingStatus(s:GreenhouseWorkingTrial,input:GreenhouseWorkingInput){
 const circuit=greenhouseCircuit(greenhousePhysicalCircuitInput(input.fittings,input)),channel=(name:'pump'|'fan')=>{
  const c=circuit[name],command=s.operation.controller[name],powered=name==='pump'?s.operation.pumpPowered:s.operation.fanPowered;
  if(powered)return name==='pump'?(s.operation.fluid.slugs.some(p=>!p.water)?'Pump turning · filling the tube':'Pump turning · water in the delivery path'):'Fan turning · exhaust command active';
  if(!command)return name==='pump'?(s.operation.controller.soak?'Pump OFF · soak pause':'Pump OFF · no watering command'):'Fan OFF · no ventilation command';
  if(!c.supply)return name==='pump'?'D5 requests watering · pump load supply unavailable':'D6 requests ventilation · fan load supply unavailable';
  if(!c.reference)return 'Command requested · common ground reference incomplete';
  if(!c.signal)return 'Command requested · driver signal path incomplete';
  if(!c.output)return 'Command requested · motor output path incomplete';
  return 'Motor OFF';
 };
 return{circuit,pump:channel('pump'),fan:channel('fan'),dashboardAgeMs:s.telemetry.receivedAtMs===null?null:s.telemetry.clockMs-s.telemetry.receivedAtMs,programLoaded:input.program.kind==='greenhouse'};
}
