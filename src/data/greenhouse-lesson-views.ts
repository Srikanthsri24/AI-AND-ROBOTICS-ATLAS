import {greenhouseLessonSoilReady,type GreenhouseLesson,type GreenhouseLessonInput} from './greenhouse-lesson';
import {greenhouseCapturedReferences} from './greenhouse-calibration';
import {greenhouseLoadedReferencesMatch} from './greenhouse-programming';
import {greenhouseReceiverTransitionStatus} from './greenhouse-receiver-transition';
export type GreenhouseLessonView='program'|'soil'|'pump'|'receiver'|'working';
/** Viewing a panel never earns a measurement, moves a part or loads firmware. */
export function greenhouseLessonViewReason(s:GreenhouseLesson,i:GreenhouseLessonInput,view:GreenhouseLessonView):string|null{
 if(view==='program')return null;
 if(view==='soil'){if(s.program.kind!=='calibration')return 'Load the soil-reference example to open its measurement lesson.';return greenhouseLessonSoilReady(s,i)?null:'Seat the plant and probe and reconnect the soil lead before measuring references.';}
 if(view==='pump')return s.program.kind==='pump-calibration'?null:'Load the pump-flow example to open the supervised trials.';
 if(view==='receiver')return null; // Reverse fitting is needed to prepare the cup before the first flow trial.
 if(view!=='working')throw new RangeError('Unknown greenhouse lesson view');
 if(!greenhouseLoadedReferencesMatch(s.program,greenhouseCapturedReferences(s.soil)))return 'Load greenhouse logic with the current measured soil references.';
 if(!s.roofPanel.earned)return 'Lift and reseat the roof panel before the working-system lesson.';
 if(!s.roof.earned.every(Boolean))return 'Inspect and refit both roof retaining clips before the working-system lesson.';
 if(!s.pump.result)return 'Complete the measured pump-flow trial first.';
 if(!greenhouseReceiverTransitionStatus({...s.receiver,fluid:s.working.operation.fluid}).plantReady)return 'Seat the plant and insert the probe before the working-system lesson.';
 if(i.fittings.soil.plug!==1)return 'Reconnect the keyed soil-probe cable with both sources OFF before the working trial.';
 return null;
}
