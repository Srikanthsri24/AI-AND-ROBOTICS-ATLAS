import {bleArmOperatingChecks} from '../../src/data/ble-arm-operation';
/** Private fixture: replay guarded source/assembly actions rather than synthesizing fitted state. */
import {bleArmAssemblyInitial,bleArmAssemblyAct,type BleArmAssemblyAction} from '../../src/data/ble-arm-assembly-flow';
import {raArmMechanicalFits} from '../../src/data/rover-arm-assembly';
import {bleArmBoardFits} from '../../src/data/ble-arm-board-assembly';
import {bleArmWireFits} from '../../src/data/ble-arm-wiring';
export function preparedWiring(before:string|null=null,complete=false){let s=bleArmAssemblyInitial();const act=(a:BleArmAssemblyAction)=>{s=bleArmAssemblyAct(s,a);};
 for(let channel=0;channel<6;channel++){
  act({type:'select',channel});act({type:'power',source:'logic',on:true});act({type:'power',source:'servo',on:true});act({type:'connect',connected:true});
  for(const check of ['neutral','jog','return'] as const){act({type:'request',check});act({type:'advance',ms:1500});act({type:'observe',check});}
  act({type:'power',source:'servo',on:false});act({type:'power',source:'logic',on:false});act({type:'record'});
 }
 act({type:'begin-mechanics'});for(const fit of raArmMechanicalFits){act({type:'fit',id:fit.id});act({type:'advance',ms:1000});}
 act({type:'begin-boards'});for(const fit of bleArmBoardFits){act({type:'fit',id:fit.id});act({type:'advance',ms:1000});}
 act({type:'begin-wiring'});
 if(before||complete)for(const fit of bleArmWireFits){if(fit.id===before)break;act({type:'fit',id:fit.id});act({type:'advance',ms:1200});}
 return s;
}

export function preparedOperating(){let s=preparedWiring(null,true);const act=(a:BleArmAssemblyAction)=>{s=bleArmAssemblyAct(s,a);};act({type:'begin-operation'});act({type:'operating-power',source:'logic',on:true});act({type:'operating-power',source:'servo',on:true});act({type:'operating-connect',connected:true});for(const check of bleArmOperatingChecks){act({type:'operating-request',id:check.id});act({type:'advance',ms:1500});act({type:'operating-observe',id:check.id});}return s;}
