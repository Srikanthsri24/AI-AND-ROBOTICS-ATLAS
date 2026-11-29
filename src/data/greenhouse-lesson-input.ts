import {greenhouseHeldPart} from './greenhouse-handling';
import {greenhouseLessonSourceReason,type GreenhouseLesson,type GreenhouseLessonInput} from './greenhouse-lesson';
import {greenhouseReceiverTransitionStatus} from './greenhouse-receiver-transition';
/** Reject an impossible hand action before replacing any actual scene inputs.
 * Motor and network behavior still derive from the retained physical circuit. */
export function greenhouseLessonInputChange(s:GreenhouseLesson,current:GreenhouseLessonInput,next:GreenhouseLessonInput){
 const sourceReason=greenhouseLessonSourceReason(s,next.usbOn,next.loadOn);
 if(sourceReason)return{input:current,reason:sourceReason};
 const held=greenhouseHeldPart(s,current);if((next.usbOn||next.loadOn)&&held)return{input:current,reason:held.message};
 if(next.fittings.soil.plug!==current.fittings.soil.plug){
  if(current.usbOn||current.loadOn||next.usbOn||next.loadOn)return{input:current,reason:'Turn both sources OFF before handling the keyed soil-probe cable.'};
  if(next.fittings.soil.plug>0&&(s.receiver.receiverCursor!==12||s.receiver.probeCursor!==7))return{input:current,reason:'Seat the plant and probe before inserting the keyed soil cable.'};
 }
 if(next.serviceOpening!==current.serviceOpening){
  if(current.usbOn||current.loadOn||next.usbOn||next.loadOn)return{input:current,reason:'Turn both sources OFF before handling the service pane.'};
  const status=greenhouseReceiverTransitionStatus({...s.receiver,fluid:s.working.operation.fluid});
  if(next.serviceOpening<current.serviceOpening&&!status.doorClear)return{input:current,reason:'Finish carrying the part clear of the service opening before closing the pane.'};
 }
 return{input:next,reason:null};
}
