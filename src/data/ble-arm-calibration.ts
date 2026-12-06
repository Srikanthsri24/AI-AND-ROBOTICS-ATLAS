import {bleArmBenchInitial,bleArmBenchPower,bleArmBenchConnection,bleArmBenchSend,bleArmBenchAdvance,bleArmBenchOutputs,bleArmCalibration,bleArmDeliveredPulse,type BleArmBench} from './ble-arm-bench';
import {bleArmHarnessTerminal,bleArmHarnessMove,bleArmHarnessLever} from './ble-arm-harness';
import {armKeys} from './ble-arm';
import {raArmNeutral} from './rover-arm-mechanics';
import {raArmPoseInitial} from './rover-arm-motion';
import {raArmMechanicalFits,type RaArmAssembly} from './rover-arm-assembly';

export const bleArmCalibrationChecks=['neutral','jog','return'] as const;
export type BleArmCalibrationCheck=typeof bleArmCalibrationChecks[number];
export type BleArmCalibrationObservation={check:BleArmCalibrationCheck;pulseUs:number;angle:number;units:number};
/** A separate prewired service jig, never evidence that the final arm is built.
 * Its unloaded response is authored, not a measurement of a student's servo. */
export type BleArmServiceBench={channel:number;bench:BleArmBench;requested:BleArmCalibrationCheck|null;observed:readonly BleArmCalibrationObservation[];recorded:boolean};
function channelCheck(channel:number){if(!Number.isInteger(channel)||channel<0||channel>5)throw new RangeError('Choose a servo channel from 0 to 5');}
export const bleArmServiceLessons:Record<BleArmCalibrationCheck,{title:string;instruction:string;why:string;lookFor:string}>={
 neutral:{title:'Find the neutral shaft position',instruction:'Leave the horn and link off this servo. Start USB logic, then the servo supply, connect the phone in UART mode and send H.',why:'A known starting position lets you fit the horn in the correct orientation instead of forcing the assembled arm to a new position.',lookFor:'The unloaded shaft settles and the selected channel shows its neutral delivered pulse.'},
 jog:{title:'Check one small movement',instruction:'Send this servo’s lowercase letter once. Watch the shaft move a small amount before confirming the result.',why:'This checks the channel mapping and positive direction before a link adds load to the shaft.',lookFor:'Only the selected unloaded servo moves; its source value increases by two units.'},
 return:{title:'Return before fitting the horn',instruction:'Send the uppercase letter once. Confirm the settled return, switch the servo supply off, then switch USB logic off before recording.',why:'The horn must be fitted at the checked neutral position with both sources disconnected.',lookFor:'The delivered pulse and shaft position return to the same neutral reading.'},
};
export function bleArmServiceCommandText(channel:number,check:BleArmCalibrationCheck){channelCheck(channel);if(!bleArmCalibrationChecks.includes(check))throw new RangeError('Unknown unloaded check');return check==='neutral'?'H':check==='jog'?armKeys[channel]:armKeys[channel].toUpperCase();}

export function bleArmServiceInitial(channel=0):BleArmServiceBench{
 channelCheck(channel);let bench=bleArmBenchInitial();
 for(let ch=0;ch<6;ch++)if(ch!==channel){
  let power=bench.power,harness=bench.harness;
  for(const row of['ground','power']as const){const t=bleArmHarnessTerminal(ch,row);power=bleArmHarnessLever(harness,power,t.bank!,t.port!,1);harness=bleArmHarnessMove(harness,power,ch,row,12);}
  harness=bleArmHarnessMove(harness,power,ch,'signal',12);harness=bleArmHarnessMove(harness,power,ch,'male',12);
  bench={...bench,power,harness};
 }
 bench={...bench,pose:raArmPoseInitial(raArmNeutral.map(angle=>angle+.06))};
 return{channel,bench,requested:null,observed:[],recorded:false};
}
export function bleArmServiceSelect(s:BleArmServiceBench,channel:number){
 channelCheck(channel);if(s.bench.host||s.bench.servo)throw new Error('Switch both service-jig sources off before changing the unloaded servo');
 if(s.observed.length===3&&!s.recorded)throw new Error('Record this completed check before selecting another servo');
 return bleArmServiceInitial(channel);
}
export function bleArmServicePower(s:BleArmServiceBench,source:'logic'|'servo',on:boolean):BleArmServiceBench{
 if(source==='servo'&&on&&!s.bench.logic)throw new Error('Start USB controller logic before the servo supply');
 if(source==='logic'&&!on&&s.bench.servo)throw new Error('Switch the servo supply off before disconnecting USB logic');
 if(on&&s.observed.length===3)throw new Error('Record the completed check with both sources off');
 const wasOn=source==='logic'?s.bench.host:s.bench.servo,bench=bleArmBenchPower(s.bench,source,on);
 return on&&!wasOn?{...s,bench,requested:null,observed:[],recorded:false}:{...s,bench};
}
export function bleArmServiceConnect(s:BleArmServiceBench,connected:boolean):BleArmServiceBench{return{...s,bench:bleArmBenchConnection(s.bench,connected)};}
export function bleArmServiceAdvance(s:BleArmServiceBench,ms:number):BleArmServiceBench{return{...s,bench:bleArmBenchAdvance(s.bench,ms)};}
export function bleArmServiceCommand(s:BleArmServiceBench,check:BleArmCalibrationCheck):BleArmServiceBench{
 const next=bleArmCalibrationChecks[s.observed.length];
 if(s.recorded||check!==next)throw new Error('Check neutral, small jog and return in order');
 if(s.requested===check)throw new Error('Wait for and observe the current request');
 if(!s.bench.logic||!s.bench.servo||!s.bench.connected||!s.bench.uart)throw new Error('Power the service jig and connect the phone in UART mode first');
 const command=bleArmServiceCommandText(s.channel,check);
 return{...s,requested:check,bench:bleArmBenchSend(s.bench,command)};
}
export function bleArmServiceObserve(s:BleArmServiceBench,check:BleArmCalibrationCheck):BleArmServiceBench{
 if(s.recorded||check!==bleArmCalibrationChecks[s.observed.length]||s.requested!==check)throw new Error('Request and observe neutral, small jog and return in order');
 const b=s.bench,output=bleArmBenchOutputs(b),units=check==='jog'?2:0,pulse=bleArmDeliveredPulse(1500+8*units),c=bleArmCalibration[s.channel],angle=c.angleA+(pulse-c.pulseA)/(c.pulseB-c.pulseA)*(c.angleB-c.angleA),selected=output[s.channel];
 if(!b.logic||!b.servo||!b.connected||!b.uart||!b.controller.armed||b.controller.halted||b.queue.length||b.radioQueue.length||b.controller.current[s.channel]!==units||b.controller.target[s.channel]!==units||selected.status!=='tracking'||selected.pulseUs===null||Math.abs(selected.pulseUs-pulse)>.001||b.pose.status[s.channel]!=='settled'||Math.abs(b.pose.angles[s.channel]-angle)>.0001)throw new Error('Wait for the selected unloaded servo and delivered pulse to settle');
 if(output.some((o,ch)=>ch!==s.channel&&o.pulseUs!==null))throw new Error('Only the selected unloaded servo may be connected on the service jig');
 return{...s,observed:[...s.observed,{check,pulseUs:selected.pulseUs,angle:b.pose.angles[s.channel],units}]};
}
export function bleArmServiceRecord(s:BleArmServiceBench,assembly:RaArmAssembly):{service:BleArmServiceBench;assembly:RaArmAssembly}{
 if(s.recorded||assembly.calibrated.some(c=>c.channel===s.channel))throw new Error('This servo check is already recorded');
 if(s.bench.host||s.bench.servo)throw new Error('Switch both service-jig sources off before recording horn indexing');
 if(s.observed.length!==3||s.observed.some((o,i)=>o.check!==bleArmCalibrationChecks[i]))throw new Error('Observe neutral, small jog and return before recording');
 const horn=raArmMechanicalFits.find(f=>f.horn&&f.channel===s.channel)!;
 if(assembly.completed.includes(horn.id)||assembly.active===horn.id)throw new Error('Check this servo before fitting its horn');
 return{service:{...s,recorded:true},assembly:{...assembly,calibrated:[...assembly.calibrated,{channel:s.channel,value:{...bleArmCalibration[s.channel]}}]}};
}
