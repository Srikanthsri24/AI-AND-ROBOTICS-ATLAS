/** Behavioural reference for the unchanged solar_meter.ino download.
 * Values supplied here are simulated INA219 API readings, not ADC/AVR timing. */
export type SolarMeterInput={volts:number;milliamps:number;voltageOk:boolean;currentOk:boolean};
export type SolarMeterSample={at:number;volts:number;milliamps:number;milliwatts:number};
export type SolarMeterController={halted:boolean;calibrated:boolean;lines:readonly string[];last:SolarMeterSample|null;loops:number};
export const solarMeterNotFound='INA219 not found at 0x40. Check VCC, GND, SDA and SCL.';
export const solarMeterReadFailed='Read failed. Check the I2C leads.';
export function solarMeterControllerSetup(found:boolean):SolarMeterController{return{halted:!found,calibrated:found,lines:[found?'seconds,load_V,current_mA,load_mW':solarMeterNotFound],last:null,loops:0};}
export function solarMeterControllerLoop(s:SolarMeterController,now:number,input:SolarMeterInput):SolarMeterController{
 if(!Number.isInteger(now)||now<0||now>0xffffffff||!Number.isFinite(input.volts)||!Number.isFinite(input.milliamps))throw new RangeError('Use uint32 milliseconds and finite simulated sensor readings');
 if(s.halted)return s;
 if(!input.voltageOk||!input.currentOk)return{...s,lines:[...s.lines.slice(-63),solarMeterReadFailed],loops:s.loops+1};
 // The sketch stores both API results in float and multiplies them as float.
 const volts=Math.fround(input.volts),milliamps=Math.fround(input.milliamps),milliwatts=Math.fround(volts*milliamps),last={at:now,volts,milliamps,milliwatts};
 return{...s,last,loops:s.loops+1,lines:[...s.lines.slice(-63),`${(now*.001).toFixed(3)},${volts.toFixed(3)},${milliamps.toFixed(2)},${milliwatts.toFixed(2)}`]};
}
export type SolarMeterSession={controller:SolarMeterController|null;powered:boolean;elapsed:number;due:number;now:number};
export const solarMeterSessionInitial=():SolarMeterSession=>({controller:null,powered:false,elapsed:0,due:0,now:0});
export function solarMeterSessionAdvance(s:SolarMeterSession,ms:number,settings:{usb:boolean;programmed:boolean;sensorFound:boolean;reading:SolarMeterInput}):SolarMeterSession{
 if(!Number.isFinite(ms)||ms<0||ms>100)throw new RangeError('Use a bounded 0–100 ms frame');
 if(!settings.usb||!settings.programmed)return s.powered||s.controller?solarMeterSessionInitial():s;
 let controller=s.controller??solarMeterControllerSetup(settings.sensorFound),elapsed=s.elapsed+ms,due=s.due,now=s.now;
 // delay(1000) belongs to the sketch, not a render-frame counter. Late frames
 // retain the sample clock rather than printing once on every display frame.
 while(due<=elapsed&&!controller.halted){now=due>>>0;controller=solarMeterControllerLoop(controller,now,settings.reading);due+=1000;}
 return{controller,powered:true,elapsed,due,now};
}
