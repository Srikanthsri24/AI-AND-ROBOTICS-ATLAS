import type {GreenhouseLesson,GreenhouseLessonInput} from './greenhouse-lesson';
import {greenhouseExampleSoilProfile,greenhouseSoilObservedAdc,greenhouseSoilTarget} from './greenhouse-soil-observation';
/** Classroom checks for the authored model, not universal sensor thresholds.
 * External observed readings keep the separate generic calibration workflow. */
export function greenhouseReferenceConditionReason(s:GreenhouseLesson,i:GreenhouseLessonInput):string|null{
 if(i.soilSignal!=='model')return null;
 const fluid=s.working.operation.fluid;
 if(s.conditioning.mode!=='idle'||fluid.drops.length)return 'Stop soil watering and let the last drops arrive before recording a reference.';
 if(s.sample==='dry')return fluid.potMl>.05?'This pot is already watered. Keep the recorded dry value; do not relabel wet soil as a new dry reference.':null;
 if(s.soil.dry===null||s.dryPotMl===null)return 'Record the dry reference before preparing the watered reference.';
 if(fluid.potMl<=s.dryPotMl+.05)return 'Deliver water to this same pot before recording its watered reference.';
 if(fluid.potMl>greenhouseExampleSoilProfile.retainedWaterMl+.025)return 'Let excess water drain into the tray before recording the watered reference.';
 if(Math.abs(s.observation.filteredAdc-greenhouseSoilTarget(fluid.potMl))>3)return 'Keep the bench clock running and let the probe reading settle after watering.';
 if(s.soil.dry-greenhouseSoilObservedAdc(s.observation)<30)return 'In this example, water the soil until the wet reading is at least 30 ADC counts below the recorded dry value.';
 return null;
}
