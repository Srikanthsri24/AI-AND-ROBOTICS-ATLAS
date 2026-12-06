import {bleArmWiringReady,type BleArmWiring} from './ble-arm-wiring';
import {bleArmBenchAdvance,bleArmBenchPower,bleArmBenchConnection,bleArmBenchSend,bleArmBenchOutputs,bleArmDeliveredPulse,bleArmCalibration,type BleArmBench} from './ble-arm-bench';
import {armNames,armKeys} from './ble-arm';
import {raArmJoints} from './rover-arm-mechanics';
export const bleArmOperatingChecks=[
 {id:'home',channel:null,key:'H',units:0,title:'Enable all six channels at home',part:'ra-pca-board',instruction:'With the work area clear, send H once. Watch the driver enable six neutral outputs and check the assembled arm at its starting pose.',why:'The sketch starts with its outputs FULL OFF. Phone pairing alone cannot move a servo; H enables the channel requests.'},
 ...armNames.flatMap((name,channel)=>[
 {id:`${channel}-jog`,channel,key:armKeys[channel],units:2,title:`${name} · small movement`,part:channel===5?'ra-arm-left-finger':`ra-arm-${raArmJoints[channel].id}-link`,instruction:`Send lowercase ${armKeys[channel]} once. Watch the highlighted ${channel===5?'finger slide':'link turn'} and the attached mechanism move. The other five channel commands stay at home.`,why:raArmJoints[channel].connection+' The source changes this target by two command units; it does not accept an angle in manufacturer-measured degrees.'},
 {id:`${channel}-return`,channel,key:armKeys[channel].toUpperCase(),units:0,title:`${name} · return home`,part:channel===5?'ra-arm-left-finger':`ra-arm-${raArmJoints[channel].id}-link`,instruction:`Send uppercase ${armKeys[channel].toUpperCase()} once. Watch the same output return before checking the next joint.`,why:'Returning each joint keeps the following test easy to understand: only the selected channel has a nonzero command.'},
 ]),
] as const;
export type BleArmOperatingObservation={id:string;pulses:readonly number[];angles:readonly number[]};
export type BleArmOperation={bench:BleArmBench;requested:string|null;observed:readonly BleArmOperatingObservation[]};
export function bleArmOperationInitial(wiring:BleArmWiring):BleArmOperation{
 if(!bleArmWiringReady(wiring))throw new Error('Finish every final wiring operation before powering the assembled arm');
 return{bench:wiring.bench,requested:null,observed:[]};
}
export function bleArmOperationPower(s:BleArmOperation,source:'logic'|'servo',on:boolean):BleArmOperation{
 if(source==='servo'&&on&&!s.bench.logic)throw new Error('Start USB controller logic before the servo supply');
 if(source==='logic'&&!on&&s.bench.servo)throw new Error('Switch the servo supply off before USB logic');
 if((source==='logic'?s.bench.host:s.bench.servo)===on)return s;
 return{bench:bleArmBenchPower(s.bench,source,on),requested:null,observed:[]};
}
export const bleArmOperationConnect=(s:BleArmOperation,connected:boolean):BleArmOperation=>({...s,bench:bleArmBenchConnection(s.bench,connected)});
export const bleArmOperationAdvance=(s:BleArmOperation,ms:number):BleArmOperation=>({...s,bench:bleArmBenchAdvance(s.bench,ms)});
export function bleArmOperationRequest(s:BleArmOperation,id:string):BleArmOperation{
 const check=bleArmOperatingChecks[s.observed.length];if(!check||check.id!==id||s.requested)throw new Error('Request and confirm each operating check in order');
 if(!s.bench.logic||!s.bench.servo||!s.bench.connected||!s.bench.uart||s.bench.controller.halted)throw new Error('Power the completed bench and connect the phone in UART mode first');
 return{...s,requested:id,bench:bleArmBenchSend(s.bench,check.key)};
}
export function bleArmOperationObserve(s:BleArmOperation,id:string):BleArmOperation{
 const check=bleArmOperatingChecks[s.observed.length],b=s.bench;
 if(!check||check.id!==id||s.requested!==id)throw new Error('Request the current operating check before confirming it');
 if(!b.logic||!b.servo||!b.connected||!b.uart||!b.controller.armed||b.controller.halted||b.queue.length||b.radioQueue.length)throw new Error('Wait for the powered UART request to finish');
 const output=bleArmBenchOutputs(b);
 for(let channel=0;channel<6;channel++){
  const units=check.channel===channel?check.units:0,pulse=bleArmDeliveredPulse(1500+8*units),c=bleArmCalibration[channel],angle=c.angleA+(pulse-c.pulseA)/(c.pulseB-c.pulseA)*(c.angleB-c.angleA),o=output[channel];
  if(b.controller.current[channel]!==units||b.controller.target[channel]!==units||o.status!=='tracking'||o.pulseUs===null||Math.abs(o.pulseUs-pulse)>.001||b.pose.status[channel]!=='settled'||Math.abs(b.pose.angles[channel]-angle)>.0001)throw new Error('Wait for all six actual channel outputs and the selected mechanism to settle');
 }
 return{...s,requested:null,observed:[...s.observed,{id,pulses:output.map(o=>o.pulseUs!),angles:[...b.pose.angles]}]};
}
export function bleArmOperationReady(s:BleArmOperation){return !s.requested&&s.observed.length===bleArmOperatingChecks.length&&s.observed.every((o,i)=>o.id===bleArmOperatingChecks[i].id)&&s.bench.logic&&s.bench.servo&&s.bench.connected&&!s.bench.controller.halted;}
