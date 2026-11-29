import{greenhouseCircuit,type GreenhouseCircuitInput}from'./greenhouse-circuit';
import{greenhouseControllerInitial,greenhouseControllerAdvance,type GreenhouseController,type GreenhouseReferences}from'./greenhouse-workshop-controller';
import{greenhouseFluidInitial,greenhouseFluidAdvance,type GreenhouseFluid}from'./greenhouse-fluid';
export type GreenhouseOperation={controller:GreenhouseController;fluid:GreenhouseFluid;remainderMs:number;pumpPoweredMs:number;fanPoweredMs:number;fanPhase:number;pumpPowered:boolean;fanPowered:boolean};
export type GreenhouseOperationInput=GreenhouseCircuitInput&{program:'none'|'greenhouse';soilAdc:number;temperatureAdc:number;references:GreenhouseReferences;flowMlPerSecond?:number};
export const greenhouseOperationInitial=(reservoirMl=0):GreenhouseOperation=>({controller:greenhouseControllerInitial(),fluid:greenhouseFluidInitial(reservoirMl),remainderMs:0,pumpPoweredMs:0,fanPoweredMs:0,fanPhase:0,pumpPowered:false,fanPowered:false});
/** The fixed 1 ms controller and fluid steps share actual powered time. A command
 * cannot drive a disconnected load. Fluid remains when the Uno loses power. */
export function greenhouseOperationAdvance(previous:GreenhouseOperation,input:GreenhouseOperationInput,ms:number):GreenhouseOperation{
 if(!Number.isFinite(ms)||ms<0||!Number.isSafeInteger(Math.floor(ms)))throw new RangeError('Invalid greenhouse operating interval');
 const circuit=greenhouseCircuit(input),total=previous.remainderMs+ms,steps=Math.floor(total+1e-9),remainderMs=Math.max(0,Math.round((total-steps)*1e9)/1e9);
 let{controller,fluid,pumpPoweredMs,fanPoweredMs,fanPhase}=previous,pumpPowered=false,fanPowered=false;
 const enabled=(channel:typeof circuit.pump,command:boolean)=>command&&channel.supply&&channel.reference&&channel.signal&&channel.output;
 // Zero time can still disconnect power. Controller reset on USB removal is
 // independent of the physical water already in the apparatus.
 if(!circuit.logic||input.program==='none')controller=greenhouseControllerInitial();
 for(let i=0;i<steps;i++){
  controller=greenhouseControllerAdvance(controller,{usb:circuit.logic&&input.program==='greenhouse',soilAdc:circuit.soil?input.soilAdc:0,temperatureAdc:circuit.temperature?input.temperatureAdc:0},1,input.references);
  pumpPowered=enabled(circuit.pump,controller.pump);fanPowered=enabled(circuit.fan,controller.fan);
  fluid=greenhouseFluidAdvance(fluid,{powered:pumpPowered,flowMlPerSecond:input.flowMlPerSecond},1);
  if(pumpPowered)pumpPoweredMs++;if(fanPowered){fanPoweredMs++;fanPhase+=.004;}
 }
 if(!steps){pumpPowered=enabled(circuit.pump,controller.pump);fanPowered=enabled(circuit.fan,controller.fan);}
 return{controller,fluid,remainderMs,pumpPoweredMs,fanPoweredMs,fanPhase,pumpPowered,fanPowered};
}
