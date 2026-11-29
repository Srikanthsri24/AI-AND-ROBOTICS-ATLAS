import {greenhouseCircuit,type GreenhouseCircuitInput} from './greenhouse-circuit';
import {greenhouseFluidAdvance,type GreenhouseFluid} from './greenhouse-fluid';
import {greenhouseLinePrimed,greenhousePrimeLimitMs} from './greenhouse-pump-calibration';
import {greenhouseIntakeMinimumMl} from './greenhouse-plumbing';
export type GreenhouseSoilConditioning={mode:'idle'|'watering'|'settling';poweredMs:number;powered:boolean;reason:string|null;remainderMs:number};
export type GreenhouseSoilConditioningInput=GreenhouseCircuitInput&{program:'none'|'calibration'|'pump-calibration'|'greenhouse';plantSeated:boolean;flowMlPerSecond?:number};
export const greenhouseSoilConditioningInitial=():GreenhouseSoilConditioning=>({mode:'idle',poweredMs:0,powered:false,reason:null,remainderMs:0});
export function greenhouseSoilConditioningReason(fluid:GreenhouseFluid,input:GreenhouseSoilConditioningInput){
 const c=greenhouseCircuit(input);
 if(fluid.receiver!=='pot'||!input.plantSeated)return 'Seat the plant and probe before conditioning its soil.';
 if(!greenhouseLinePrimed(fluid))return 'Prime and measure into the cup before watering the reference soil.';
 if(!c.logic||input.program!=='pump-calibration')return 'Enable USB logic and load Pump flow for its supervised p / x commands.';
 if(!c.pump.supply||!c.pump.reference||!c.pump.signal||!c.pump.output)return 'Complete the retained pump circuit and enable its independent load supply.';
 if(fluid.reservoirMl<=greenhouseIntakeMinimumMl)return 'The reservoir must cover the intake before watering.';
 return null;
}
/** Uses the existing Pump flow sketch's p command (15 s maximum) on the
 * seated plant. It is a separate classroom operation, never a cup measurement. */
export function greenhouseSoilConditioningStart(s:GreenhouseSoilConditioning,fluid:GreenhouseFluid,input:GreenhouseSoilConditioningInput){
 if(s.mode!=='idle'||fluid.drops.length)return{...s,reason:'Wait for the current pulse and its falling drops before starting another.'};
 const reason=greenhouseSoilConditioningReason(fluid,input);return reason?{...s,reason}:{...s,mode:'watering' as const,poweredMs:0,powered:true,reason:null};
}
export function greenhouseSoilConditioningStop(s:GreenhouseSoilConditioning){return{...s,mode:s.mode==='idle'?'idle' as const:'settling' as const,powered:false,reason:'Watering stopped. Water in the tube, soil and falling drops is retained.'};}
export function greenhouseSoilConditioningAdvance(previous:GreenhouseSoilConditioning,previousFluid:GreenhouseFluid,input:GreenhouseSoilConditioningInput,ms:number){
 if(!Number.isFinite(ms)||ms<0||!Number.isSafeInteger(Math.floor(ms)))throw new RangeError('Invalid soil-conditioning interval');
 const rate=input.flowMlPerSecond??1;if(!Number.isFinite(rate)||rate<=0||rate>100/60)throw new RangeError('Invalid example physical flow');
 const total=previous.remainderMs+ms,steps=Math.floor(total+1e-9);let state={...previous,remainderMs:Math.max(0,Math.round((total-steps)*1e9)/1e9)},fluid=previousFluid;
 const interlock=()=>{if(state.mode==='watering'){const reason=greenhouseSoilConditioningReason(fluid,input);if(reason)state={...state,mode:'settling',powered:false,reason};}};interlock();
 for(let n=0;n<steps;n++){
  interlock();const powered=state.mode==='watering';fluid=greenhouseFluidAdvance(fluid,{powered,flowMlPerSecond:rate},1);state={...state,powered,poweredMs:state.poweredMs+(powered?1:0)};
  if(state.poweredMs>=greenhousePrimeLimitMs&&state.mode==='watering')state={...state,mode:'settling',powered:false};
  if(state.mode==='settling'&&!fluid.drops.length)state={...state,mode:'idle',powered:false,reason:state.reason??'The supervised pulse has ended. Let the soil signal settle before recording it.'};
 }
 interlock();return{state:{...state,powered:state.mode==='watering'},fluid};
}
