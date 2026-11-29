import {greenhouse} from './smart-greenhouse';

export type GreenhouseReferences={dry:number;wet:number};
export type GreenhouseSample={usb:boolean;soilAdc:number;temperatureAdc:number};
export type GreenhouseController={
 clockMs:number;remainderMs:number;sampled:number;wateringAt:number;soakAt:number;
 raw:number;moisture:number;celsius:number;valid:boolean;pump:boolean;fan:boolean;soak:boolean;
};
export const greenhouseDefaultReferences:Readonly<GreenhouseReferences>={dry:570,wet:300};
export const greenhouseControllerInitial=():GreenhouseController=>({clockMs:0,remainderMs:0,sampled:0,wateringAt:0,soakAt:0,raw:0,moisture:0,celsius:0,valid:false,pump:false,fan:false,soak:false});
const f=Math.fround;
/** The TMP36 expression uses the same single-precision operations as the Uno
 * sketch. The soil result is a calibrated relative index, not water content. */
export const greenhouseTemperature=(adc:number)=>f(f(f(f(adc*5)/1023)-.5)*100);
export function greenhouseReferencesValid(r:GreenhouseReferences){return Number.isInteger(r.dry)&&Number.isInteger(r.wet)&&r.dry>r.wet&&r.wet>30&&r.dry<920;}
/** One millisecond of the downloadable sketch's control() loop. Load-source
 * power, fluid delivery and Ethernet transport belong to the physical scene;
 * these booleans are the Uno's commands, not proof a disconnected load moves. */
function tick(s:GreenhouseController,input:GreenhouseSample,r:GreenhouseReferences):GreenhouseController{
 const now=s.clockMs+1;let {pump,fan,soak,wateringAt,soakAt,sampled,raw,moisture,celsius,valid}=s;
 if(pump&&now-wateringAt>=greenhouse.pulseMs){pump=false;soak=true;soakAt=now;}
 if(soak&&now-soakAt>=greenhouse.soakMs)soak=false;
 if(now-sampled>=250){
  sampled=now;raw=input.soilAdc;celsius=greenhouseTemperature(input.temperatureAdc);
  valid=raw>30&&raw<920&&celsius>-5&&celsius<60;
  moisture=Math.max(0,Math.min(100,Math.trunc((raw-r.dry)*100/(r.wet-r.dry))));
  if(!valid){if(pump){soak=true;soakAt=now;}pump=false;fan=false;}
  else{
   if(celsius>=greenhouse.fanOn)fan=true;
   if(celsius<=greenhouse.fanOff)fan=false;
   if(!pump&&!soak&&moisture<=greenhouse.dry){pump=true;wateringAt=now;}
  }
 }
 return {...s,clockMs:now,sampled,wateringAt,soakAt,raw,moisture,celsius,valid,pump,fan,soak};
}
export function greenhouseControllerAdvance(s:GreenhouseController,input:GreenhouseSample,ms:number,references:GreenhouseReferences=greenhouseDefaultReferences):GreenhouseController{
 if(!Number.isFinite(ms)||ms<0||!Number.isSafeInteger(Math.floor(ms)))throw new RangeError('A finite non-negative interval is required');
 if(!greenhouseReferencesValid(references))throw new RangeError('Measure a higher dry ADC and lower wet ADC within the sensor range');
 for(const n of[input.soilAdc,input.temperatureAdc])if(!Number.isInteger(n)||n<0||n>1023)throw new RangeError('ADC readings must be integers from 0 to 1023');
 if(!input.usb)return greenhouseControllerInitial();
 const total=s.remainderMs+ms,whole=Math.floor(total+1e-9),remainderMs=Math.max(0,Math.round((total-whole)*1e9)/1e9);
 let next=s;for(let n=0;n<whole;n++)next=tick(next,input,references);
 return {...next,remainderMs};
}
