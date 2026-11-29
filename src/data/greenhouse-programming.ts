import {smartGreenhouseProgram} from './smart-greenhouse';
import {greenhouseCalibrationProgram} from './greenhouse-calibration';
import {greenhousePumpCalibrationProgram} from './greenhouse-pump-calibration';
import {greenhouseCircuit,type GreenhouseCircuitInput} from './greenhouse-circuit';
import {greenhouseControllerInitial,greenhouseDefaultReferences,greenhouseReferencesValid,type GreenhouseReferences} from './greenhouse-workshop-controller';
import type {GreenhouseOperation} from './greenhouse-operation';
export type GreenhouseProgramKind='calibration'|'pump-calibration'|'greenhouse';
export type GreenhouseModelProgram=
 |{kind:'none';references:null;loadedAtMs:null}
 |{kind:'calibration'|'pump-calibration';references:null;loadedAtMs:number}
 |{kind:'greenhouse';references:Readonly<GreenhouseReferences>;loadedAtMs:number};
export type GreenhouseProgrammingInput=GreenhouseCircuitInput&{atMs:number};
export const greenhouseModelProgramInitial=():GreenhouseModelProgram=>({kind:'none',references:null,loadedAtMs:null});
export function greenhouseProgramArtifact(kind:GreenhouseProgramKind,references:GreenhouseReferences|null){
 if(kind==='calibration')return{filename:'greenhouse_soil_calibration.ino',language:'Arduino C++',board:'Arduino Uno R3',libraries:[] as string[],source:greenhouseCalibrationProgram};
 if(kind==='pump-calibration')return{filename:'greenhouse_pump_flow.ino',language:'Arduino C++',board:'Arduino Uno R3',libraries:[] as string[],source:greenhousePumpCalibrationProgram};
 if(kind!=='greenhouse')throw new RangeError('Unknown greenhouse program');
 if(!references||!greenhouseReferencesValid(references))throw new RangeError('Record a valid dry/wet reference pair before preparing the greenhouse sketch');
 const declaration=/const int DRY_ADC=\d+, WET_ADC=\d+;/g,matches=smartGreenhouseProgram.source.match(declaration);
 if(matches?.length!==1)throw new Error('The greenhouse reference declaration changed; update the measured-reference generator');
 return{filename:smartGreenhouseProgram.filename,language:'Arduino C++',board:'Arduino Uno R3',libraries:['Ethernet'],source:smartGreenhouseProgram.source.replace(declaration,'const int DRY_ADC='+references.dry+', WET_ADC='+references.wet+';')};
}
export function greenhouseProgrammingReason(input:GreenhouseProgrammingInput,kind:GreenhouseProgramKind,references:GreenhouseReferences|null){
 if(input.loadOn)return 'Turn the independent load source OFF before changing programs.';
 if(!greenhouseCircuit(input).logic)return 'Fit both USB ends and enable computer USB logic power.';
 if(!input.shieldSeated)return 'Seat the Uno/shield stack before continuing this greenhouse lesson.';
 if(kind==='greenhouse'&&(!references||!greenhouseReferencesValid(references)))return 'Record the measured dry and wet soil references first.';
 return null;
}
/** Loads only the browser's model program. Real hardware upload remains an
 * explicit Arduino IDE action using the downloaded sketch. Reset the controller,
 * never the physical fluid, rotor position or cumulative powered-time record. */
export function greenhouseLoadModelProgram(previous:GreenhouseModelProgram,operation:GreenhouseOperation,input:GreenhouseProgrammingInput,kind:GreenhouseProgramKind,references:GreenhouseReferences|null){
 if(!Number.isSafeInteger(input.atMs)||input.atMs<0||input.atMs<(previous.loadedAtMs??0))throw new RangeError('Invalid program-load timestamp');
 if(!['calibration','pump-calibration','greenhouse'].includes(kind))throw new RangeError('Unknown greenhouse program');
 const reason=greenhouseProgrammingReason(input,kind,references);if(reason)return{program:previous,operation,reason};
 greenhouseProgramArtifact(kind,references);
 const program:GreenhouseModelProgram=kind==='greenhouse'?{kind,references:Object.freeze({...references!}),loadedAtMs:input.atMs}:{kind,references:null,loadedAtMs:input.atMs};
 return{program,operation:{...operation,controller:greenhouseControllerInitial(),pumpPowered:false,fanPowered:false},reason:null};
}
export function greenhouseLoadedProgramSettings(program:GreenhouseModelProgram){
 return{program:program.kind==='greenhouse'?'greenhouse' as const:'none' as const,references:program.kind==='greenhouse'?program.references:greenhouseDefaultReferences};
}
export function greenhouseLoadedReferencesMatch(program:GreenhouseModelProgram,references:GreenhouseReferences|null){
 return program.kind==='greenhouse'&&!!references&&program.references.dry===references.dry&&program.references.wet===references.wet;
}
