import {greenhouseReceiverPose,type GreenhouseReceiverPose} from './greenhouse-receiver-fitting';
import {greenhouseCircuit,type GreenhouseCircuitInput} from './greenhouse-circuit';
import {greenhouseFluidAdvance,greenhouseExampleFlowMlPerSecond,type GreenhouseFluid} from './greenhouse-fluid';
import {greenhouseCatchCapacityMl,greenhouseIntakeMinimumMl} from './greenhouse-plumbing';
export const greenhousePrimeLimitMs=15000,greenhouseFlowTrialMs=5000;
export type GreenhousePumpTrial='prime'|'measure';
export type GreenhouseFlowMeasurement={deliveredMl:number;poweredMs:number;mlPerSecond:number};
export type GreenhousePumpCalibration={fluid:GreenhouseFluid;mode:'idle'|'prime'|'measure'|'settling';purpose:GreenhousePumpTrial|null;poweredMs:number;baselineMl:number;remainderMs:number;powered:boolean;result:GreenhouseFlowMeasurement|null;reason:string|null};
export type GreenhousePumpCalibrationInput=GreenhouseCircuitInput&{program:'none'|'calibration'|'pump-calibration'|'greenhouse';cupSeated:boolean;flowMlPerSecond?:number};
export const greenhousePumpCalibrationInitial=(fluid:GreenhouseFluid):GreenhousePumpCalibration=>({fluid,mode:'idle',purpose:null,poweredMs:0,baselineMl:fluid.catchMl,remainderMs:0,powered:false,result:null,reason:null});
export const greenhouseLinePrimed=(s:GreenhouseFluid)=>s.slugs.length>0&&s.slugs.every(slug=>slug.water);
export function greenhousePumpCalibrationReason(s:GreenhousePumpCalibration,input:GreenhousePumpCalibrationInput){
 const c=greenhouseCircuit(input),rate=input.flowMlPerSecond??greenhouseExampleFlowMlPerSecond;
 if(!Number.isFinite(rate)||rate<=0||rate>100/60)return 'Use a valid example pump-flow setting before starting a trial.';
 if(s.fluid.receiver!=='catch'||!input.cupSeated)return 'Place the calibration cup under the outlet before running the pump.';
 if(!c.logic)return 'Fit both USB ends and enable logic power.';
 if(input.program!=='pump-calibration')return 'Load the pump calibration example. The soil-reading sketch does not command the pump.';
 if(!c.pump.signal||!c.pump.reference||!c.pump.output)return 'Complete the D5 command, common reference and both pump output connections.';
 if(!c.pump.supply)return 'Fit the independent load-supply connections and enable that source.';
 if(s.fluid.reservoirMl<=greenhouseIntakeMinimumMl)return 'Refill the reservoir above its intake before a pump trial.';
 return null;
}
export function greenhousePumpCalibrationStart(s:GreenhousePumpCalibration,purpose:GreenhousePumpTrial,input:GreenhousePumpCalibrationInput):GreenhousePumpCalibration{
 if(!['prime','measure'].includes(purpose))throw new RangeError('Unknown pump trial');
 if(s.mode!=='idle'||s.fluid.drops.length)return {...s,reason:'Stop the pump and let airborne drops settle before starting another trial.'};
 const reason=greenhousePumpCalibrationReason(s,input);if(reason)return {...s,reason};
 if(purpose==='measure'&&!greenhouseLinePrimed(s.fluid))return {...s,reason:'Prime the tube first. A dry tube consumes pumped volume before water reaches the cup.'};
 const maximumMl=(purpose==='prime'?greenhousePrimeLimitMs:greenhouseFlowTrialMs)/1000*(100/60)+.025;
 if(greenhouseCatchCapacityMl-s.fluid.catchMl<maximumMl)return {...s,reason:'Provide enough free cup capacity for the trial before starting.'};
 return {...s,mode:purpose,purpose,poweredMs:0,baselineMl:s.fluid.catchMl,powered:true,result:purpose==='measure'?null:s.result,reason:null};
}
export function greenhousePumpCalibrationStop(s:GreenhousePumpCalibration):GreenhousePumpCalibration{
 return {...s,mode:s.mode==='idle'?'idle':'settling',purpose:null,powered:false,reason:'Trial stopped. Collected and in-flight water are preserved.'};
}
/** Cup placement is a classroom interlock, not a sensor invented on the Uno.
 * The two sources and retained circuit determine actual motor power. Existing
 * fluid state continues through stop/source loss, including airborne drops. */
export function greenhousePumpCalibrationAdvance(previous:GreenhousePumpCalibration,input:GreenhousePumpCalibrationInput,elapsedMs:number):GreenhousePumpCalibration{
 if(!Number.isFinite(elapsedMs)||elapsedMs<0||!Number.isSafeInteger(Math.floor(elapsedMs)))throw new RangeError('Invalid pump trial interval');
 const rate=input.flowMlPerSecond??greenhouseExampleFlowMlPerSecond;if(!Number.isFinite(rate)||rate<=0||rate>100/60)throw new RangeError('Invalid example pump flow');
 const total=previous.remainderMs+elapsedMs,steps=Math.floor(total+1e-9),remainderMs=Math.max(0,Math.round((total-steps)*1e9)/1e9);
 let s={...previous,remainderMs};
 const interlock=()=>{if(s.mode!=='prime'&&s.mode!=='measure')return;const reason=greenhousePumpCalibrationReason(s,input);if(reason){s={...s,mode:'settling',purpose:null,powered:false,reason};}};
 interlock();
 for(let n=0;n<steps;n++){
  interlock();const powered=s.mode==='prime'||s.mode==='measure',fluid=greenhouseFluidAdvance(s.fluid,{powered,flowMlPerSecond:rate},1);s={...s,fluid,powered,poweredMs:s.poweredMs+(powered?1:0)};
  if(s.mode==='measure'&&!greenhouseLinePrimed(fluid))s={...s,mode:'settling',purpose:null,powered:false,reason:'Air entered the line. Re-prime before measuring flow.'};
  if((s.mode==='prime'||s.mode==='measure')&&s.poweredMs>=(s.mode==='prime'?greenhousePrimeLimitMs:greenhouseFlowTrialMs))s={...s,mode:'settling',powered:false};
  if(s.mode==='settling'&&s.fluid.drops.length===0){
   const deliveredMl=s.fluid.catchMl-s.baselineMl,valid=s.purpose==='measure'&&s.poweredMs===greenhouseFlowTrialMs&&input.cupSeated&&s.fluid.receiver==='catch'&&deliveredMl>0;
   s={...s,mode:'idle',powered:false,result:valid?{deliveredMl,poweredMs:s.poweredMs,mlPerSecond:deliveredMl/(s.poweredMs/1000)}:s.result,reason:valid?'Flow recorded from the collected volume and powered time.':s.reason??(s.purpose==='prime'?'Prime trial ended. Inspect the filled tube before measuring.':null)};
  }
 }
 interlock();return {...s,powered:s.mode==='prime'||s.mode==='measure'};
}
export const greenhousePumpCalibrationProgram=String.raw`// Smart greenhouse: supervised pump priming and timed flow trial
// Arduino C++ / Uno R3 / Serial Monitor 115200 baud.
// Inspect the cup, reservoir, hose and wiring before enabling load power.
// p = prime (15 s maximum); m = measure (5 s); x = stop.
// The Uno cannot detect the cup or measure its collected volume.
const byte PUMP=5,FAN=6;
unsigned long started=0,duration=0;
bool running=false;
void stopPump(){running=false;digitalWrite(PUMP,LOW);digitalWrite(FAN,LOW);}
void setup(){
 pinMode(PUMP,OUTPUT);pinMode(FAN,OUTPUT);stopPump();Serial.begin(115200);
}
void loop(){
 if(running&&millis()-started>=duration)stopPump();
 while(Serial.available()){
  char command=Serial.read();
  if(command=='x')stopPump();
  else if(!running&&(command=='p'||command=='m')){
   duration=command=='p'?15000UL:5000UL;started=millis();running=true;
  }
 }
 digitalWrite(PUMP,running?HIGH:LOW);digitalWrite(FAN,LOW);
}
`;

/** Bind the trial guard to the rendered receiver positions, not a learner
 * checkbox. The cup must be seated and the plant on its staging pad. */
export function greenhousePumpCupSeated(pose:GreenhouseReceiverPose){
 const ready=greenhouseReceiverPose(0),same=(a:readonly number[],b:readonly number[])=>a.length===3&&a.every((v,i)=>Number.isFinite(v)&&Math.abs(v-b[i])<=1e-6);
 return same(pose.cup,ready.cup)&&same(pose.pot,ready.pot);
}
export function greenhousePumpInputFromPose(input:Omit<GreenhousePumpCalibrationInput,'cupSeated'>,pose:GreenhouseReceiverPose):GreenhousePumpCalibrationInput{
 return {...input,cupSeated:greenhousePumpCupSeated(pose)};
}
