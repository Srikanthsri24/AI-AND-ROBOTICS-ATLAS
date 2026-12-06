import {bleArmHarnessInitial,bleArmHarnessMove,bleArmHarnessLeads,bleArmHarnessLever,type BleArmHarness,type HarnessRow} from './ble-arm-harness';
import {bleArmPowerInitial,bleArmPowerRoutes,bleArmPowerFitEnd,type BleArmPower} from './ble-arm-power';
import {bleArmUsbFitEnd,type BleArmUsbFit} from './ble-arm-usb';
import {raArmUsbConnected} from './rover-arm-usb';
import {armLimits} from './ble-arm';
import {bleArmLogicFitInitial,bleArmLogicConnected,bleArmLogicFitEnd,type BleArmLogicFit} from './ble-arm-logic-harness';
import {bleArmControllerSetup,bleArmControllerLoop,type BleArmController} from './ble-arm-controller';
import {raArmNeutral} from './rover-arm-mechanics';
import {raArmDriverInitial,raArmDriverPower,raArmDriverConfigure50,raArmDriverWrite,raArmDriverOutputs,type RaArmDriver, type RaArmBus} from './rover-arm-driver';
import {raArmPoseInitial,raArmPoseAdvance,type RaArmPose,type RaArmCalibration} from './rover-arm-motion';

const nominalTickUs=122/25;
export const bleArmDeliveredPulse=(requested:number)=>Math.trunc(requested/nominalTickUs)*nominalTickUs;
const neutralPulse=bleArmDeliveredPulse(1500);
/** An explicitly authored unloaded response, not a manufacturer's pulse-angle
 * specification. Two nominal delivered-pulse endpoints cover each source limit.
 * Neutral horn indexing follows the physical teaching kit's assembled pose. */
export const bleArmCalibration:readonly RaArmCalibration[]=armLimits.map(([low,high],i)=>{
 const pulseA=bleArmDeliveredPulse(1500+8*low),pulseB=bleArmDeliveredPulse(1500+8*high),angle=(pulse:number)=>raArmNeutral[i]+(pulse-neutralPulse)*Math.PI/180/8,angleA=angle(pulseA),angleB=angle(pulseB);
 return{pulseA,pulseB,angleA,angleB,minAngle:Math.min(angleA,angleB),maxAngle:Math.max(angleA,angleB),responseMs:80};
});
export type BleArmBench={host:boolean;usbFit:BleArmUsbFit;power:BleArmPower;harness:BleArmHarness;logic:boolean;servo:boolean;connected:boolean;uart:boolean;driverFound:boolean;clock:number;carry:number;queue:number[];radioQueue:number[];logicFit:BleArmLogicFit;controller:BleArmController;driver:RaArmDriver;pose:RaArmPose};
export const bleArmBenchInitial=():BleArmBench=>({host:false,usbFit:[0,0],power:bleArmPowerInitial(),harness:bleArmHarnessInitial(),logic:false,servo:false,connected:false,uart:true,driverFound:true,clock:0,carry:0,queue:[],radioQueue:[],logicFit:bleArmLogicFitInitial(),controller:bleArmControllerSetup(),driver:raArmDriverInitial(),pose:raArmPoseInitial(raArmNeutral)});
const fitted=(s:BleArmBench,id:string)=>bleArmLogicConnected(s.logicFit,id);
export const bleArmRadioPowered=(s:BleArmBench)=>s.logic&&fitted(s,'five-feed')&&fitted(s,'ground-feed')&&fitted(s,'radio-vin')&&fitted(s,'radio-ground');
export const bleArmPcaPowered=(s:BleArmBench)=>s.logic&&fitted(s,'five-feed')&&fitted(s,'ground-feed')&&fitted(s,'pca-vcc')&&fitted(s,'pca-ground');
const bus=(s:BleArmBench):RaArmBus=>({unoPowered:s.logic,ground:fitted(s,'ground-feed')&&fitted(s,'pca-ground'),sda:fitted(s,'sda'),scl:fitted(s,'scl'),address40:s.driverFound});
export function bleArmBenchFitEnd(s:BleArmBench,id:string,end:0|1,withdrawal:number):BleArmBench{return{...s,logicFit:bleArmLogicFitEnd(s.logicFit,id,end,withdrawal,s.host||s.servo)};}

export function bleArmBenchFitUsb(s:BleArmBench,end:0|1,withdrawal:number):BleArmBench{return{...s,usbFit:bleArmUsbFitEnd(s.usbFit,end,withdrawal,s.host||s.servo)};}

export function bleArmBenchFitPower(s:BleArmBench,id:string,end:0|1,value:number):BleArmBench{return{...s,power:bleArmPowerFitEnd(s.power,id,end,value,s.host||s.servo)};}
export function bleArmBenchPowerLever(s:BleArmBench,bank:number,port:number,value:number):BleArmBench{return{...s,power:bleArmHarnessLever(s.harness,s.power,bank,port,value,s.host||s.servo)};}
export const bleArmBenchOutputs=(s:BleArmBench)=>{const r=bleArmPowerRoutes(s.power),physical=bleArmHarnessLeads(s.harness,s.power),leads=r.channels.map((lead,ch)=>({power:lead.power&&physical[ch].power,ground:lead.ground&&physical[ch].ground,signal:lead.signal&&physical[ch].signal}));return raArmDriverOutputs(s.driver,{servoSupply:s.servo&&r.sourceReady,outputEnabled:true,leads});};
function deliver(s:BleArmBench){for(const w of s.controller.writes)s.driver=raArmDriverWrite(s.driver,bus(s),{...w,kind:'servo',id:s.driver.accepted,atUs:s.clock*1000});}
export function bleArmBenchPower(previous:BleArmBench,source:'logic'|'servo',on:boolean):BleArmBench{
 if((source==='logic'?previous.host:previous.servo)===on)return previous;const s={...previous,[source]:on};
 if(source==='logic'){s.host=on;s.logic=raArmUsbConnected(on,...s.usbFit);on=s.logic;}
 if(source==='logic'){
  s.driver=raArmDriverPower(s.driver,on&&bleArmPcaPowered(s));s.connected=false;s.queue=[];s.radioQueue=[];s.carry=0;
  if(on){s.clock=0;s.controller=bleArmControllerSetup(s.driverFound&&bleArmPcaPowered(s)&&fitted(s,'sda')&&fitted(s,'scl'));if(!s.controller.halted){s.driver=raArmDriverConfigure50(s.driver,bus(s));deliver(s);}}
 }
 return s;
}
export function bleArmBenchConnection(s:BleArmBench,connected:boolean):BleArmBench{
 if(connected&&!bleArmRadioPowered(s))throw new Error('Complete the radio supply and reference before connecting the phone');return{...s,connected};
}
export function bleArmBenchSend(s:BleArmBench,text:string):BleArmBench{
 if(!bleArmRadioPowered(s)||!s.connected||!s.uart)throw new Error('The phone needs a powered UART/Data connection');
 if(!text.length||text.length>128||[...text].some(ch=>ch.charCodeAt(0)>255))throw new RangeError('Send 1–128 single-byte characters');
 // This is a bounded teaching FIFO, not an AVR SoftwareSerial buffer emulator.
 if(s.queue.length+s.radioQueue.length+text.length>256)throw new Error('Wait for the pending teaching UART bytes to drain');
 return{...s,radioQueue:[...s.radioQueue,...[...text].map(ch=>ch.charCodeAt(0))]};
}
/** Browser polls one source loop per ≤5 ms teaching quantum. It does not
 * reproduce BLE packets, UART electrical timing or AVR execution cycles. */
export function bleArmBenchAdvance(previous:BleArmBench,ms:number):BleArmBench{
 if(!Number.isFinite(ms)||ms<0||ms>60000)throw new RangeError('Use a finite elapsed interval up to one minute');
 const s:BleArmBench={...previous,carry:previous.carry+ms,queue:[...previous.queue],radioQueue:[...previous.radioQueue]};
 while(s.carry>=1){const dt=Math.min(5,Math.floor(s.carry));s.carry-=dt;s.pose=raArmPoseAdvance(s.pose,bleArmBenchOutputs(s),bleArmCalibration,dt);
  // The private visual response has reached its existing 1e-4 rad settling
  // tolerance. Hold the exact target instead of rerouting wires for residuals.
  s.pose={...s.pose,angles:s.pose.angles.map((angle,i)=>s.pose.status[i]==='settled'&&s.pose.targets[i]!==null?s.pose.targets[i]!:angle)};
  if(!s.logic)continue;s.clock=(s.clock+dt)>>>0;
  if(bleArmRadioPowered(s)&&s.uart&&fitted(s,'radio-cts')&&s.radioQueue.length){const byte=s.radioQueue.shift()!;if(fitted(s,'radio-txo'))s.queue.push(byte);}
  const received=!s.controller.halted&&s.queue.length?s.queue.shift()!:null;s.controller=bleArmControllerLoop(s.controller,s.clock,received);deliver(s);
 }
 return s;
}

export function bleArmBenchFitHarness(s:BleArmBench,ch:number,part:'female'|'male'|HarnessRow,value:number):BleArmBench{return{...s,harness:bleArmHarnessMove(s.harness,s.power,ch,part,value,s.host||s.servo)};}
