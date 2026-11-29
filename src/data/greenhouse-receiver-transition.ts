import {greenhouseReceiverPose,greenhouseReceiverDoorClear,greenhouseReceiverFittingAllowed} from './greenhouse-receiver-fitting';
import {greenhouseProbePose,greenhouseProbeDoorClear} from './greenhouse-probe-fitting';
import {greenhouseFluidSetReceiver,type GreenhouseFluid} from './greenhouse-fluid';
export type GreenhouseReceiverTransition={receiverCursor:number;probeCursor:number;fluid:GreenhouseFluid};
export type GreenhouseReceiverTransitionInput={usbOn:boolean;loadOn:boolean;soilPlug:number;serviceOpening:number};
const isolated=(s:GreenhouseReceiverTransition,i:GreenhouseReceiverTransitionInput)=>!i.usbOn&&!i.loadOn&&s.fluid.drops.length===0&&i.soilPlug===0;
/** These actions carry the existing world, including all priming/cup water.
 * Intermediate poses never switch the fluid destination or permit operation. */
export function greenhouseReceiverMove(s:GreenhouseReceiverTransition,i:GreenhouseReceiverTransitionInput,cursor:number):GreenhouseReceiverTransition{
 greenhouseReceiverPose(cursor);
 if(cursor===s.receiverCursor)return s;
 if(!isolated(s,i)||!greenhouseReceiverFittingAllowed({...i,airborneDrops:s.fluid.drops.length,probeFitted:s.probeCursor!==0}))return s;
 return{...s,receiverCursor:cursor,fluid:cursor===0?greenhouseFluidSetReceiver(s.fluid,'catch',false):cursor===12?greenhouseFluidSetReceiver(s.fluid,'pot',false):s.fluid};
}
export function greenhouseProbeMove(s:GreenhouseReceiverTransition,i:GreenhouseReceiverTransitionInput,cursor:number):GreenhouseReceiverTransition{
 greenhouseProbePose(cursor);
 if(cursor===s.probeCursor)return s;
 if(!isolated(s,i)||s.receiverCursor!==12||i.serviceOpening!==1)return s;
 return{...s,probeCursor:cursor};
}
export function greenhouseReceiverTransitionStatus(s:GreenhouseReceiverTransition){
 // Probe zero is the staged, detached position; its cursor path only makes
 // sense with the plant fully seated. Destination must agree with the pose.
 const catchReady=s.receiverCursor===0&&s.probeCursor===0&&s.fluid.receiver==='catch';
 const plantReady=s.receiverCursor===12&&s.probeCursor===7&&s.fluid.receiver==='pot';
 return{catchReady,plantReady,receiverSeated:catchReady||plantReady,doorClear:greenhouseReceiverDoorClear(s.receiverCursor)&&greenhouseProbeDoorClear(s.probeCursor)};
}
