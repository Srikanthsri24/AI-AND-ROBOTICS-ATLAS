import {greenhouseRoofAssemblyInitial,type GreenhouseRoofAssembly} from './greenhouse-roof-assembly';
import {greenhouseWorkingInitial,greenhouseWorkingAdvance,type GreenhouseWorkingTrial,type GreenhouseWorkingInput} from './greenhouse-working-trial';
import {greenhouseOperationInitial} from './greenhouse-operation';
import {greenhouseCalibrationInitial,greenhouseCalibrationReason,greenhouseCalibrationSample,greenhouseCalibrationCapture,greenhouseCapturedReferences,type GreenhouseCalibration,type GreenhouseSoilReference} from './greenhouse-calibration';
import {greenhousePumpCalibrationInitial,greenhousePumpCalibrationStart,greenhousePumpCalibrationStop,greenhousePumpCalibrationAdvance,greenhousePumpInputFromPose,type GreenhousePumpCalibration,type GreenhousePumpTrial} from './greenhouse-pump-calibration';
import {greenhouseReceiverPose} from './greenhouse-receiver-fitting';
import {greenhouseReceiverAnimate,greenhouseReceiverTransitionStatus,type GreenhouseReceiverTransition} from './greenhouse-receiver-transition';
import {greenhouseModelProgramInitial,greenhouseLoadModelProgram,type GreenhouseModelProgram,type GreenhouseProgramKind} from './greenhouse-programming';
import {greenhousePhysicalCircuitInput} from './greenhouse-fitted-circuit';
import {greenhouseCircuit} from './greenhouse-circuit';
import {greenhouseTelemetryAdvance} from './greenhouse-network';
export type GreenhouseLessonInput=Omit<GreenhouseWorkingInput,'program'>&{serviceOpening:number};
export type GreenhouseLesson={roof:GreenhouseRoofAssembly;working:GreenhouseWorkingTrial;program:GreenhouseModelProgram;soil:GreenhouseCalibration;sample:GreenhouseSoilReference;pump:Omit<GreenhousePumpCalibration,'fluid'>;receiver:Omit<GreenhouseReceiverTransition,'fluid'>;reason:string|null};
const pumpState=(s:GreenhouseLesson):GreenhousePumpCalibration=>({...s.pump,fluid:s.working.operation.fluid});
const receiverState=(s:GreenhouseLesson):GreenhouseReceiverTransition=>({...s.receiver,fluid:s.working.operation.fluid});
export function greenhouseLessonSoilReady(s:GreenhouseLesson,i:GreenhouseLessonInput){return greenhouseReceiverTransitionStatus(receiverState(s)).plantReady&&i.fittings.soil.plug===1;}
function pumpRecord({fluid:_,...record}:GreenhousePumpCalibration){return record;}
const physical=(i:GreenhouseLessonInput)=>greenhousePhysicalCircuitInput(i.fittings,i);
const isolation=(i:GreenhouseLessonInput)=>({usbOn:i.usbOn,loadOn:i.loadOn,soilPlug:i.fittings.soil.plug,serviceOpening:i.serviceOpening});
const pumpInput=(s:GreenhouseLesson,i:GreenhouseLessonInput)=>greenhousePumpInputFromPose({...physical(i),program:s.program.kind,flowMlPerSecond:i.physicalFlowMlPerSecond},greenhouseReceiverPose(s.receiver.receiverCursor));
/** The only retained fluid lives in working.operation. Calibration and carrying
 * records contain no copied world that could later restore stale water. This
 * starts after the physical kit is built, not a claim that assembly is earned. */
export function greenhouseLessonInitial(reservoirMl=0):GreenhouseLesson{
 const working=greenhouseWorkingInitial(greenhouseOperationInitial(reservoirMl));
 return{roof:greenhouseRoofAssemblyInitial(),working,program:greenhouseModelProgramInitial(),soil:greenhouseCalibrationInitial(),sample:'dry',pump:pumpRecord(greenhousePumpCalibrationInitial(working.operation.fluid)),receiver:{receiverCursor:0,probeCursor:0},reason:null};
}
export function greenhouseLessonLoad(s:GreenhouseLesson,i:GreenhouseLessonInput,kind:GreenhouseProgramKind):GreenhouseLesson{
 if(s.pump.mode!=='idle')return{...s,reason:'Stop the calibration trial and let its last drops settle before loading another program.'};
 const result=greenhouseLoadModelProgram(s.program,s.working.operation,{...physical(i),atMs:s.working.operation.fluid.clockMs},kind,greenhouseCapturedReferences(s.soil));
 return{...s,program:result.program,working:{...s.working,operation:result.operation},reason:result.reason};
}
export function greenhouseLessonAdvance(s:GreenhouseLesson,i:GreenhouseLessonInput,ms:number):GreenhouseLesson{
 const sourceReason=greenhouseLessonSourceReason(s,i.usbOn,i.loadOn);if(sourceReason)throw new Error(sourceReason);
 let working:GreenhouseWorkingTrial,pump=s.pump;
 if(s.program.kind==='pump-calibration'){
  const before=pumpState(s),after=greenhousePumpCalibrationAdvance({...before,remainderMs:s.working.remainderMs},pumpInput(s,i),ms),circuit=greenhouseCircuit(physical(i));
  const reset=greenhouseWorkingAdvance(s.working,{...i,program:s.program},0).operation;
  const operation={...reset,fluid:after.fluid,pumpPowered:after.powered,fanPowered:false,pumpPoweredMs:reset.pumpPoweredMs+after.poweredMs-before.poweredMs};
  const telemetry=greenhouseTelemetryAdvance(s.working.telemetry,{fitting:i.network,host:i.host,logicPowered:circuit.logic,programLoaded:false,pageOpen:i.pageOpen,controller:operation.controller},ms);
  working={operation,telemetry,remainderMs:after.remainderMs};pump=pumpRecord(after);
 }else working=greenhouseWorkingAdvance(s.working,{...i,program:s.program},ms);
 const sampleInput={...physical(i),program:s.program.kind==='calibration'?'calibration' as const:'none' as const,kind:s.sample,soilAdc:i.soilAdc,atMs:working.operation.fluid.clockMs};
 let soil=s.soil;
 if(!greenhouseLessonSoilReady(s,i))soil={...soil,clockMs:working.operation.fluid.clockMs,readings:[]};
 else if(greenhouseCalibrationReason(sampleInput))soil=greenhouseCalibrationSample(soil,sampleInput);
 else for(let atMs=(Math.floor(s.working.operation.fluid.clockMs/250)+1)*250;atMs<=working.operation.fluid.clockMs;atMs+=250)soil=greenhouseCalibrationSample(soil,{...sampleInput,atMs});
 return{...s,working,pump,soil};
}
export function greenhouseLessonSample(s:GreenhouseLesson,kind:GreenhouseSoilReference):GreenhouseLesson{
 if(!['dry','wet'].includes(kind))throw new RangeError('Unknown soil sample');
 return{...s,sample:kind,soil:{...s.soil,kind,readings:[]},reason:null};
}
export function greenhouseLessonCapture(s:GreenhouseLesson,i:GreenhouseLessonInput):GreenhouseLesson{
 if(!greenhouseLessonSoilReady(s,i))return{...s,soil:{...s.soil,readings:[]},reason:'Seat the plant and probe, then connect the keyed soil cable before recording a reference.'};
 const result=greenhouseCalibrationCapture(s.soil,{...physical(i),program:s.program.kind==='calibration'?'calibration':'none',kind:s.sample,soilAdc:i.soilAdc,atMs:s.working.operation.fluid.clockMs});
 return{...s,soil:result.state,reason:result.reason};
}
export function greenhouseLessonPumpStart(s:GreenhouseLesson,i:GreenhouseLessonInput,kind:GreenhousePumpTrial):GreenhouseLesson{
 const after=greenhousePumpCalibrationStart(pumpState(s),kind,pumpInput(s,i));return{...s,pump:pumpRecord(after),working:{...s.working,operation:{...s.working.operation,pumpPowered:after.powered}},reason:after.reason};
}
export function greenhouseLessonPumpStop(s:GreenhouseLesson):GreenhouseLesson{
 const after=greenhousePumpCalibrationStop(pumpState(s));return{...s,pump:pumpRecord(after),working:{...s.working,operation:{...s.working.operation,pumpPowered:false}},reason:after.reason};
}
export function greenhouseLessonCarry(s:GreenhouseLesson,i:GreenhouseLessonInput,kind:'receiver'|'probe',target:number,ms:number):GreenhouseLesson{
 if(s.pump.mode!=='idle')return{...s,reason:'Finish or stop the pump trial and let the drops settle before carrying parts.'};
 const after=greenhouseReceiverAnimate(receiverState(s),isolation(i),kind,target,ms);
 return{...s,receiver:{receiverCursor:after.receiverCursor,probeCursor:after.probeCursor},working:{...s.working,operation:{...s.working.operation,fluid:after.fluid}}};
}
export function greenhouseLessonSourceReason(s:GreenhouseLesson,usbOn:boolean,loadOn:boolean){
 if((usbOn||loadOn)&&s.roof.fit.some(v=>v!==1))return 'Seat both roof retaining clips before enabling a source.';
 const status=greenhouseReceiverTransitionStatus(receiverState(s));
 return (usbOn||loadOn)&&!status.receiverSeated?'Finish seating the cup or plant and probe before enabling a source.':null;
}
