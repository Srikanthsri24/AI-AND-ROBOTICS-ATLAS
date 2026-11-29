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

export function greenhouseReceiverTransitionReason(s:GreenhouseReceiverTransition,i:GreenhouseReceiverTransitionInput,kind:'receiver'|'probe'):string|null{
 if(i.usbOn||i.loadOn)return 'Turn USB logic and the independent load supply OFF before handling the cup, plant or probe.';
 if(s.fluid.drops.length)return 'Wait for the last falling drops to settle before moving the receiver.';
 if(i.soilPlug!==0)return 'Disconnect the soil-probe cable completely before moving the probe or plant.';
 if(i.serviceOpening!==1)return 'Open the left service pane fully before carrying parts through it.';
 if(kind==='receiver'&&s.probeCursor!==0)return 'Remove and stage the soil probe before moving the plant.';
 if(kind==='probe'&&s.receiverCursor!==12)return 'Seat the plant on the tray before inserting the soil probe.';
 return null;
}
/** Advance only within one numbered instruction, so a long browser frame
 * cannot skip the learner's next review. Reverse uses the same physical path. */
export function greenhouseReceiverAnimate(s:GreenhouseReceiverTransition,i:GreenhouseReceiverTransitionInput,kind:'receiver'|'probe',target:number,elapsedMs:number):GreenhouseReceiverTransition{
 if(!Number.isFinite(elapsedMs)||elapsedMs<0)throw new RangeError('Invalid receiver animation interval');
 const max=kind==='receiver'?12:7;
 if(!Number.isInteger(target)||target<0||target>max)throw new RangeError('Invalid receiver animation target');
 if(greenhouseReceiverTransitionReason(s,i,kind))return s;
 const cursor=kind==='receiver'?s.receiverCursor:s.probeCursor;
 if(Math.abs(target-cursor)>1+1e-9)throw new RangeError('Review each carrying instruction in order');
 const distance=Math.min(Math.abs(target-cursor),elapsedMs/1800),next=cursor+Math.sign(target-cursor)*distance;
 return kind==='receiver'?greenhouseReceiverMove(s,i,next):greenhouseProbeMove(s,i,next);
}
