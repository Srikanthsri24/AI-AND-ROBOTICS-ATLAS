import {bleArmAssemblyInitial,bleArmAssemblyAct,type BleArmAssemblyAction} from './ble-arm-assembly-flow';
import {bleArmCalibrationChecks} from './ble-arm-calibration';
import {raArmMechanicalFits} from './rover-arm-assembly';
import {bleArmBoardFits} from './ble-arm-board-assembly';
import {bleArmWireFits} from './ble-arm-wiring';
import {bleArmOperatingChecks} from './ble-arm-operation';
/** A prepared finished-project example, independent of learner checkpoints.
 * Every prerequisite is constructed through the same guarded source actions. */
export function bleArmPreparedExample(){let flow=bleArmAssemblyInitial();const act=(a:BleArmAssemblyAction)=>{flow=bleArmAssemblyAct(flow,a);};
 for(let channel=0;channel<6;channel++){
  act({type:'select',channel});act({type:'power',source:'logic',on:true});act({type:'power',source:'servo',on:true});act({type:'connect',connected:true});
  for(const check of bleArmCalibrationChecks){act({type:'request',check});act({type:'advance',ms:1500});act({type:'observe',check});}
  act({type:'power',source:'servo',on:false});act({type:'power',source:'logic',on:false});act({type:'record'});
 }
 act({type:'begin-mechanics'});for(const fit of raArmMechanicalFits){act({type:'fit',id:fit.id});act({type:'advance',ms:1000});}
 act({type:'begin-boards'});for(const fit of bleArmBoardFits){act({type:'fit',id:fit.id});act({type:'advance',ms:1000});}
 act({type:'begin-wiring'});for(const fit of bleArmWireFits){act({type:'fit',id:fit.id});act({type:'advance',ms:1200});}
 act({type:'begin-operation'});act({type:'operating-power',source:'logic',on:true});act({type:'operating-power',source:'servo',on:true});act({type:'operating-connect',connected:true});
 for(const check of bleArmOperatingChecks){act({type:'operating-request',id:check.id});act({type:'advance',ms:1500});act({type:'operating-observe',id:check.id});}
 act({type:'begin-transfer'});return flow;
}
