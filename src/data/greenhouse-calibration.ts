import {greenhouseCircuit,type GreenhouseCircuitInput} from './greenhouse-circuit';
import {greenhouseReferencesValid,type GreenhouseReferences} from './greenhouse-workshop-controller';
export type GreenhouseSoilReference='dry'|'wet';
export type GreenhouseCalibrationReading={atMs:number;adc:number};
export type GreenhouseCalibration={clockMs:number;kind:GreenhouseSoilReference;readings:readonly GreenhouseCalibrationReading[];dry:number|null;wet:number|null};
export type GreenhouseCalibrationInput=GreenhouseCircuitInput&{program:'none'|'calibration'|'greenhouse';kind:GreenhouseSoilReference;soilAdc:number;atMs:number};
export const greenhouseCalibrationInitial=():GreenhouseCalibration=>({clockMs:0,kind:'dry',readings:[],dry:null,wet:null});
export function greenhouseCalibrationReason(input:GreenhouseCalibrationInput){
 const c=greenhouseCircuit(input);
 if(input.loadOn)return 'Turn the independent load source OFF before measuring soil references.';
 if(!c.logic)return 'Fit both USB ends and enable computer USB logic power.';
 if(!c.soil)return 'Complete the soil supply, ground and A0 signal connections.';
 if(input.program!=='calibration')return 'Load the soil calibration example before recording readings.';
 if(!Number.isInteger(input.soilAdc)||input.soilAdc<=30||input.soilAdc>=920)return 'The soil signal is outside the lesson range. Check the probe, supply and A0 lead.';
 return null;
}
/** Bench timestamps continue across a USB reset; recorded references are a
 * notebook measurement and are not erased by losing power. Live samples are. */
export function greenhouseCalibrationSample(s:GreenhouseCalibration,input:GreenhouseCalibrationInput):GreenhouseCalibration{
 if(!Number.isSafeInteger(input.atMs)||input.atMs<s.clockMs)throw new RangeError('Calibration timestamps must be monotonic non-negative milliseconds');
 if(!['dry','wet'].includes(input.kind))throw new RangeError('Unknown soil reference sample');
 const cleared={...s,clockMs:input.atMs,kind:input.kind,readings:[]};
 if(greenhouseCalibrationReason(input))return cleared;
 const readings=s.kind===input.kind?s.readings.filter(r=>input.atMs-r.atMs<=1500):[],last=readings.at(-1);
 if(last&&input.atMs-last.atMs<250)return {...s,clockMs:input.atMs};
 return {...s,clockMs:input.atMs,kind:input.kind,readings:[...readings,{atMs:input.atMs,adc:input.soilAdc}].slice(-5)};
}
export function greenhouseCalibrationCapture(s:GreenhouseCalibration,input:GreenhouseCalibrationInput):{state:GreenhouseCalibration;reason:string|null}{
 const sampled=greenhouseCalibrationSample(s,input),blocked=greenhouseCalibrationReason(input);
 if(blocked)return {state:sampled,reason:blocked};
 if(sampled.readings.length<5)return {state:sampled,reason:'Wait for five fresh readings, at least 250 ms apart.'};
 const values=sampled.readings.map(r=>r.adc);
 if(Math.max(...values)-Math.min(...values)>6)return {state:sampled,reason:'The probe reading is moving. Let the sample settle before recording it.'};
 const value=Math.round(values.reduce((a,b)=>a+b,0)/values.length),candidate={...sampled,[input.kind]:value};
 if(candidate.dry!==null&&candidate.wet!==null&&!greenhouseReferencesValid({dry:candidate.dry,wet:candidate.wet}))return {state:sampled,reason:'Dry must read higher than wet. Check the two soil samples and record them again.'};
 return {state:candidate,reason:null};
}
export function greenhouseCapturedReferences(s:GreenhouseCalibration):GreenhouseReferences|null{
 return s.dry!==null&&s.wet!==null&&greenhouseReferencesValid({dry:s.dry,wet:s.wet})?{dry:s.dry,wet:s.wet}:null;
}
export const greenhouseCalibrationProgram=String.raw`// Smart greenhouse: soil-reference measurement only
// Arduino C++ / Uno R3. Keep the independent pump/fan source OFF.
// Serial Monitor: 115200 baud. Use the same probe and potting mix.
const byte PUMP=5,FAN=6,SOIL=A0,TEMP=A1;
unsigned long sampled=0;
void setup(){
 pinMode(PUMP,OUTPUT);pinMode(FAN,OUTPUT);
 digitalWrite(PUMP,LOW);digitalWrite(FAN,LOW);
 Serial.begin(115200);
}
void loop(){
 digitalWrite(PUMP,LOW);digitalWrite(FAN,LOW);
 if(millis()-sampled>=250){
  sampled=millis();int soil=analogRead(SOIL),temperature=analogRead(TEMP);
  Serial.print("SOIL_ADC=");Serial.print(soil);
  Serial.print(",TEMP_ADC=");Serial.println(temperature);
 }
}
`;
