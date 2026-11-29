import {greenhouseSoilObservationInitial} from './greenhouse-soil-observation';
import {greenhouseLessonInitial,type GreenhouseLesson,type GreenhouseLessonInput} from './greenhouse-lesson';
import {greenhouseFittedWires,greenhousePhysicalCircuitInput} from './greenhouse-fitted-circuit';
import {greenhouseNetworkMated} from './greenhouse-network';
import {greenhousePumpCalibrationInitial} from './greenhouse-pump-calibration';
import type {GreenhouseFluid} from './greenhouse-fluid';
/** Wiring's actual prepared arrangement is plant seated / probe fitted. Carry
 * that same world into commissioning; never substitute the cup arrangement or
 * a fresh reservoir. The mechanical kit still needs its separate earned record. */
export function greenhouseLessonFromWiring(cursor:number,input:GreenhouseLessonInput,fluid:GreenhouseFluid):GreenhouseLesson{
 if(cursor!==37)throw new Error('Complete all 37 wiring movements before commissioning.');
 if(input.usbOn||input.loadOn)throw new Error('Turn both sources OFF before leaving the wiring lesson.');
 const circuit=greenhousePhysicalCircuitInput(input.fittings,input);
 if(!circuit.shieldSeated||!circuit.usbSeated||!circuit.barrelSeated||greenhouseFittedWires(input.fittings).size!==21||!greenhouseNetworkMated(input.network))throw new Error('Retain all 21 wires, both USB ends, the load plug and both network ends before the wiring handoff.');
 if(fluid.receiver!=='pot'||fluid.drops.length)throw new Error('The wiring handoff requires the seated plant arrangement with no falling water.');
 const initial=greenhouseLessonInitial(0),{fluid:_,...pump}=greenhousePumpCalibrationInitial(fluid);
 return{...initial,probeTransit:3,observation:greenhouseSoilObservationInitial(fluid.potMl),working:{...initial.working,operation:{...initial.working.operation,fluid},telemetry:{...initial.working.telemetry,clockMs:fluid.clockMs}},receiver:{receiverCursor:12,probeCursor:7},pump};
}

import {greenhouseWiringPose} from './greenhouse-wiring-workflow';
export type GreenhouseWiringCompletion={cursor:number;fluid:GreenhouseFluid};
/** UI entry for the prepared wiring bench. Reuse the physical handoff audit;
 * do not bypass its retained-connector or source-isolation checks. */
export function greenhouseWiringHandoff({cursor,fluid}:GreenhouseWiringCompletion):{lesson:GreenhouseLesson;input:GreenhouseLessonInput}{
 const pose=greenhouseWiringPose(cursor),input:GreenhouseLessonInput={...pose,shieldSeated:true,usbOn:false,loadOn:false,host:{address:'192.168.4.10',mask:'255.255.255.0'},pageOpen:false,soilAdc:690,temperatureAdc:153,soilSignal:'model',serviceOpening:1};
 const lesson=greenhouseLessonFromWiring(cursor,input,fluid);
 lesson.observation={...lesson.observation,clockMs:fluid.clockMs};
 return{lesson,input};
}
