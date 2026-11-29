import {greenhouseHandlingReason} from './greenhouse-handling';
import {greenhouseRoofPanelInitial,greenhouseRoofPanelAdvance,greenhouseRoofPanelReason,type GreenhouseRoofPanel} from './greenhouse-roof-panel';
import {greenhouseProbeWorkshopProgress,greenhouseProbeWorkshopPose} from './greenhouse-probe-workshop';
import {greenhouseReferenceConditionReason} from './greenhouse-reference-condition';
import {greenhouseSoilObservationInitial,greenhouseSoilObservationTick,greenhouseSoilObservedAdc,type GreenhouseSoilObservation} from './greenhouse-soil-observation';
import {greenhouseSoilConditioningInitial,greenhouseSoilConditioningStart,greenhouseSoilConditioningStop,greenhouseSoilConditioningAdvance,type GreenhouseSoilConditioning} from './greenhouse-soil-conditioning';
import {greenhouseRoofAssemblyInitial,type GreenhouseRoofAssembly} from './greenhouse-roof-assembly';
import {greenhouseWorkingInitial,greenhouseWorkingFrame,type GreenhouseWorkingTrial,type GreenhouseWorkingInput} from './greenhouse-working-trial';
import {greenhouseOperationInitial} from './greenhouse-operation';
import {greenhouseCalibrationInitial,greenhouseCalibrationReason,greenhouseCalibrationSample,greenhouseCalibrationCapture,greenhouseCapturedReferences,type GreenhouseCalibration,type GreenhouseSoilReference} from './greenhouse-calibration';
import {greenhousePumpCalibrationInitial,greenhousePumpCalibrationStart,greenhousePumpCalibrationStop,greenhousePumpCalibrationAdvance,greenhousePumpInputFromPose,type GreenhousePumpCalibration,type GreenhousePumpTrial} from './greenhouse-pump-calibration';
import {greenhouseReceiverPose} from './greenhouse-receiver-fitting';
import {greenhouseReceiverAnimate,greenhouseReceiverTransitionStatus,type GreenhouseReceiverTransition} from './greenhouse-receiver-transition';
import {greenhouseModelProgramInitial,greenhouseLoadModelProgram,type GreenhouseModelProgram,type GreenhouseProgramKind} from './greenhouse-programming';
import {greenhousePhysicalCircuitInput} from './greenhouse-fitted-circuit';
import {greenhouseTelemetryAdvance} from './greenhouse-network';
export type GreenhouseLessonInput=Omit<GreenhouseWorkingInput,'program'>&{serviceOpening:number;soilSignal?:'external'|'model'};
export type GreenhouseLesson={roofPanel:GreenhouseRoofPanel;probeTransit:number;dryPotMl:number|null;observation:GreenhouseSoilObservation;conditioning:GreenhouseSoilConditioning;roof:GreenhouseRoofAssembly;working:GreenhouseWorkingTrial;program:GreenhouseModelProgram;soil:GreenhouseCalibration;sample:GreenhouseSoilReference;pump:Omit<GreenhousePumpCalibration,'fluid'>;receiver:Omit<GreenhouseReceiverTransition,'fluid'>;reason:string|null};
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
 return{roofPanel:greenhouseRoofPanelInitial(),probeTransit:0,dryPotMl:null,observation:greenhouseSoilObservationInitial(),conditioning:greenhouseSoilConditioningInitial(),roof:greenhouseRoofAssemblyInitial(),working,program:greenhouseModelProgramInitial(),soil:greenhouseCalibrationInitial(),sample:'dry',pump:pumpRecord(greenhousePumpCalibrationInitial(working.operation.fluid)),receiver:{receiverCursor:0,probeCursor:0},reason:null};
}
export function greenhouseLessonLoad(s:GreenhouseLesson,i:GreenhouseLessonInput,kind:GreenhouseProgramKind):GreenhouseLesson{
 if(s.conditioning.mode!=='idle')return{...s,reason:'Stop soil watering and let its drops settle before loading another program.'};
 if(s.pump.mode!=='idle')return{...s,reason:'Stop the calibration trial and let its last drops settle before loading another program.'};
 const result=greenhouseLoadModelProgram(s.program,s.working.operation,{...physical(i),atMs:s.working.operation.fluid.clockMs},kind,greenhouseCapturedReferences(s.soil));
 return{...s,program:result.program,working:{...s.working,operation:result.operation},reason:result.reason};
}
/** Physical fits, poses, program and source switches cannot change inside
 * this synchronous frame. Rebuild all of them before the next public call. */
function lessonFrame(s:GreenhouseLesson,i:GreenhouseLessonInput){
 const reason=greenhouseLessonSourceReason(s,i.usbOn,i.loadOn);if(reason)throw new Error(reason);
 const working=greenhouseWorkingFrame({...i,program:s.program}),soilReady=greenhouseLessonSoilReady(s,i);
 return{working,soilReady,pump:greenhousePumpInputFromPose({...working.circuitInput,program:s.program.kind,flowMlPerSecond:i.physicalFlowMlPerSecond},greenhouseReceiverPose(s.receiver.receiverCursor)),conditioning:{...working.circuitInput,program:s.program.kind,plantSeated:soilReady,flowMlPerSecond:i.physicalFlowMlPerSecond}};
}
function advanceInput(s:GreenhouseLesson,i:GreenhouseLessonInput,ms:number,frame=lessonFrame(s,i)):GreenhouseLesson{
 let working:GreenhouseWorkingTrial,pump=s.pump,conditioning=s.conditioning;
 if(s.conditioning.mode!=='idle'){
  const after=greenhouseSoilConditioningAdvance({...s.conditioning,remainderMs:s.working.remainderMs},s.working.operation.fluid,frame.conditioning,ms),circuit=frame.working.circuit,reset=frame.working.advance(s.working,0,i.soilAdc).operation;
  const operation={...reset,fluid:after.fluid,pumpPowered:after.state.powered,fanPowered:false,pumpPoweredMs:reset.pumpPoweredMs+after.state.poweredMs-s.conditioning.poweredMs};
  working={operation,remainderMs:after.state.remainderMs,telemetry:greenhouseTelemetryAdvance(s.working.telemetry,{fitting:i.network,host:i.host,logicPowered:circuit.logic,programLoaded:false,pageOpen:i.pageOpen,controller:operation.controller},ms)};conditioning=after.state;
 }else if(s.program.kind==='pump-calibration'){
  const before=pumpState(s),after=greenhousePumpCalibrationAdvance({...before,remainderMs:s.working.remainderMs},frame.pump,ms),circuit=frame.working.circuit;
  const reset=frame.working.advance(s.working,0,i.soilAdc).operation;
  const operation={...reset,fluid:after.fluid,pumpPowered:after.powered,fanPowered:false,pumpPoweredMs:reset.pumpPoweredMs+after.poweredMs-before.poweredMs};
  const telemetry=greenhouseTelemetryAdvance(s.working.telemetry,{fitting:i.network,host:i.host,logicPowered:circuit.logic,programLoaded:false,pageOpen:i.pageOpen,controller:operation.controller},ms);
  working={operation,telemetry,remainderMs:after.remainderMs};pump=pumpRecord(after);
 }else working=frame.working.advance(s.working,ms,i.soilAdc);
 const sampleInput={...frame.working.circuitInput,program:s.program.kind==='calibration'?'calibration' as const:'none' as const,kind:s.sample,soilAdc:i.soilAdc,atMs:working.operation.fluid.clockMs};
 let soil=s.soil;
 if(!frame.soilReady)soil={...soil,clockMs:working.operation.fluid.clockMs,readings:[]};
 else if(greenhouseCalibrationReason(sampleInput))soil=greenhouseCalibrationSample(soil,sampleInput);
 else for(let atMs=(Math.floor(s.working.operation.fluid.clockMs/250)+1)*250;atMs<=working.operation.fluid.clockMs;atMs+=250)soil=greenhouseCalibrationSample(soil,{...sampleInput,atMs});
 return{...s,working,pump,soil,conditioning};
}
export function greenhouseLessonSample(s:GreenhouseLesson,kind:GreenhouseSoilReference):GreenhouseLesson{
 if(!['dry','wet'].includes(kind))throw new RangeError('Unknown soil sample');
 return{...s,sample:kind,soil:{...s.soil,kind,readings:[]},reason:null};
}
export function greenhouseLessonCapture(s:GreenhouseLesson,i:GreenhouseLessonInput):GreenhouseLesson{
 i=greenhouseLessonObservedInput(s,i);
 const condition=greenhouseReferenceConditionReason(s,i);if(condition)return{...s,reason:condition};
 if(!greenhouseLessonSoilReady(s,i))return{...s,soil:{...s.soil,readings:[]},reason:'Seat the plant and probe, then connect the keyed soil cable before recording a reference.'};
 const result=greenhouseCalibrationCapture(s.soil,{...physical(i),program:s.program.kind==='calibration'?'calibration':'none',kind:s.sample,soilAdc:i.soilAdc,atMs:s.working.operation.fluid.clockMs});
 return{...s,soil:result.state,dryPotMl:result.reason===null&&s.sample==='dry'?s.working.operation.fluid.potMl:s.dryPotMl,reason:result.reason};
}
export function greenhouseLessonPumpStart(s:GreenhouseLesson,i:GreenhouseLessonInput,kind:GreenhousePumpTrial):GreenhouseLesson{
 if(s.conditioning.mode!=='idle')return{...s,reason:'Finish soil conditioning and let the last drops settle first.'};
 const after=greenhousePumpCalibrationStart(pumpState(s),kind,pumpInput(s,i));return{...s,pump:pumpRecord(after),working:{...s.working,operation:{...s.working.operation,pumpPowered:after.powered}},reason:after.reason};
}
export function greenhouseLessonPumpStop(s:GreenhouseLesson):GreenhouseLesson{
 const after=greenhousePumpCalibrationStop(pumpState(s));return{...s,pump:pumpRecord(after),working:{...s.working,operation:{...s.working.operation,pumpPowered:false}},reason:after.reason};
}
export function greenhouseLessonCarry(s:GreenhouseLesson,i:GreenhouseLessonInput,kind:'receiver'|'probe',target:number,ms:number):GreenhouseLesson{
 if(s.conditioning.mode!=='idle')return{...s,reason:'Finish soil watering and let the last drops settle before carrying parts.'};
 if(s.pump.mode!=='idle')return{...s,reason:'Finish or stop the pump trial and let the drops settle before carrying parts.'};
 if(kind==='receiver'&&s.receiver.probeCursor===0&&s.probeTransit!==0)return{...s,reason:'Return the held probe to its staging cradle before moving the receivers.'};
 if(kind==='probe'){
  const progress=greenhouseProbeWorkshopProgress(s);greenhouseProbeWorkshopPose(progress);
  if(!Number.isInteger(target)||target<0||target>10||Math.abs(target-progress)>1+1e-9||!Number.isFinite(ms)||ms<0)throw new RangeError('Review each supported probe instruction in order');
  if(i.usbOn||i.loadOn||i.fittings.soil.plug!==0||i.serviceOpening!==1||s.working.operation.fluid.drops.length||s.receiver.receiverCursor!==12)return{...s,reason:'Keep both sources OFF, the probe unplugged, the service pane fully open and the plant seated before carrying the probe.'};
  if(progress<3||progress===3&&target<3){const value=progress+Math.sign(target-progress)*Math.min(Math.abs(target-progress),ms/1800);return{...s,probeTransit:value,receiver:{...s.receiver,probeCursor:0},reason:null};}
  const after=greenhouseReceiverAnimate(receiverState(s),isolation(i),'probe',target-3,ms);return{...s,probeTransit:3,receiver:{...s.receiver,probeCursor:after.probeCursor},reason:null};
 }

 const after=greenhouseReceiverAnimate(receiverState(s),isolation(i),kind,target,ms);
 return{...s,receiver:{receiverCursor:after.receiverCursor,probeCursor:after.probeCursor},working:{...s.working,operation:{...s.working.operation,fluid:after.fluid}}};
}
export function greenhouseLessonSourceReason(s:GreenhouseLesson,usbOn:boolean,loadOn:boolean){
 if((usbOn||loadOn)&&s.roofPanel.fit!==1)return 'Lower the held roof panel onto its rails before enabling a source.';
 if((usbOn||loadOn)&&s.receiver.probeCursor===0&&s.probeTransit!==0)return 'Return the held probe to its rest or finish inserting it before enabling a source.';
 if((usbOn||loadOn)&&s.roof.fit.some(v=>v!==1))return 'Seat both roof retaining clips before enabling a source.';
 const status=greenhouseReceiverTransitionStatus(receiverState(s));
 return (usbOn||loadOn)&&!status.receiverSeated?'Finish seating the cup or plant and probe before enabling a source.':null;
}

export function greenhouseLessonConditioningInput(s:GreenhouseLesson,i:GreenhouseLessonInput){return{...physical(i),program:s.program.kind,plantSeated:greenhouseLessonSoilReady(s,i),flowMlPerSecond:i.physicalFlowMlPerSecond};}
export function greenhouseLessonConditioningStart(s:GreenhouseLesson,i:GreenhouseLessonInput):GreenhouseLesson{
 if(s.soil.dry===null)return{...s,reason:'Record the dry reference before watering that same soil.'};
 if(!s.pump.result)return{...s,reason:'Record the settled cup-flow trial before conditioning the soil.'};
 if(s.pump.mode!=='idle')return{...s,reason:'Finish the cup trial before watering the reference soil.'};
 const conditioning=greenhouseSoilConditioningStart(s.conditioning,s.working.operation.fluid,greenhouseLessonConditioningInput(s,i));return{...s,conditioning,working:{...s.working,operation:{...s.working.operation,pumpPowered:conditioning.powered,fanPowered:false}},reason:conditioning.reason};
}
export function greenhouseLessonConditioningStop(s:GreenhouseLesson):GreenhouseLesson{const conditioning=greenhouseSoilConditioningStop(s.conditioning);return{...s,conditioning,working:{...s.working,operation:{...s.working.operation,pumpPowered:false}},reason:conditioning.reason};}

export function greenhouseLessonObservedInput(s:GreenhouseLesson,i:GreenhouseLessonInput):GreenhouseLessonInput{return i.soilSignal==='model'?{...i,soilAdc:greenhouseSoilObservedAdc(s.observation)}:i;}
/** In model mode, sample the independently evolving observation before each
 * actual control/fluid millisecond, then let landed water affect the next one.
 * A large browser frame therefore cannot apply its final wet state backwards. */
export function greenhouseLessonAdvance(s:GreenhouseLesson,i:GreenhouseLessonInput,ms:number):GreenhouseLesson{
 if(i.soilSignal!=='model')return advanceInput(s,i,ms);
 if(!Number.isFinite(ms)||ms<0||!Number.isSafeInteger(Math.floor(ms)))throw new RangeError('Invalid model observation interval');
 const total=s.working.remainderMs+ms,steps=Math.floor(total+1e-9),remainderMs=Math.max(0,Math.round((total-steps)*1e9)/1e9);
 const frame=lessonFrame(s,i);
 let next=advanceInput({...s,working:{...s.working,remainderMs:0}},greenhouseLessonObservedInput(s,i),0,frame);
 for(let n=0;n<steps;n++){next=advanceInput(next,greenhouseLessonObservedInput(next,i),1,frame);next={...next,observation:greenhouseSoilObservationTick(next.observation,next.working.operation.fluid.potMl)};}
 return{...next,working:{...next.working,remainderMs}};
}

export function greenhouseLessonRoofPanelMove(s:GreenhouseLesson,i:GreenhouseLessonInput,target:0|1,ms:number):GreenhouseLesson{
 const physical={usbOn:i.usbOn,loadOn:i.loadOn,airborneDrops:s.working.operation.fluid.drops.length,clips:s.roof.fit},reason=greenhouseHandlingReason(s,i,{kind:'roof-panel'})??greenhouseRoofPanelReason(physical);
 if(reason)return{...s,reason};
 return{...s,roofPanel:greenhouseRoofPanelAdvance(s.roofPanel,physical,target,ms),reason:null};
}
