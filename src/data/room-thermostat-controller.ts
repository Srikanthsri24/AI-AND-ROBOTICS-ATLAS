/** Reference for smart_room_temperature.ino. Inputs represent the library result
 * and the actual 10-bit ADC sample, not an invented continuous thermostat.
 * AVR float arithmetic and unsigned 32-bit millis are preserved explicitly.
 */
export type RoomThermostatInput={adc:number;temperature:number|null;ack:boolean};
export type RoomThermostatState={clockMs:number;sampledAt:number;sensorReady:boolean;fan:boolean;samples:number;reading:{temperature:number;target:number}|null;serial:string};
export const roomThermostatPeriod=750;
function validate(input:RoomThermostatInput){
 if(!Number.isInteger(input.adc)||input.adc<0||input.adc>1023)throw new RangeError('Target ADC must be a 10-bit integer.');
 if(input.temperature!==null&&!Number.isFinite(input.temperature))throw new RangeError('Use null for an unavailable temperature.');
}
function time(at:number){if(!Number.isSafeInteger(at)||at<0)throw new RangeError('Clock must be non-negative whole milliseconds.');return at>>>0;}
export function roomThermostatTarget(adc:number){
 validate({adc,temperature:null,ack:false});
 return Math.fround(18+Math.fround(Math.fround(14*adc)/1023));
}
export function roomThermostatBoot(input:RoomThermostatInput,at=0):RoomThermostatState{
 validate(input);time(at);
 return {clockMs:at,sampledAt:0,sensorReady:input.ack,fan:false,samples:0,reading:null,serial:'temperature_C,target_C,fan'};
}
export function roomThermostatLoop(state:RoomThermostatState,input:RoomThermostatInput,at:number):RoomThermostatState{
 validate(input);const now=time(at);if(at<state.clockMs)throw new RangeError('Clock cannot move backwards.');
 const next={...state,clockMs:at,serial:''};
 if(((now-state.sampledAt)>>>0)<roomThermostatPeriod)return next;
 // begin() is retried only after a previous failed begin/read. An existing
 // initialized sensor can still fail its next read when its bus is disconnected.
 const sensorReady=state.sensorReady||input.ack;
 const temperature=sensorReady&&input.ack&&input.temperature!==null?Math.fround(input.temperature):null;
 if(temperature===null||!Number.isFinite(temperature))return {...next,sampledAt:now,sensorReady:false,fan:false,samples:state.samples+1,reading:null,serial:'Sensor unavailable. Fan off.'};
 const target=roomThermostatTarget(input.adc),lower=Math.fround(target-.5),upper=Math.fround(target+.5);
 let fan=state.fan;
 if(fan&&temperature<=lower)fan=false;
 else if(!fan&&temperature>=upper)fan=true;
 return {...next,sampledAt:now,sensorReady:true,fan,samples:state.samples+1,reading:{temperature,target},serial:`${temperature.toFixed(2)},${target.toFixed(2)},${fan?'ON':'OFF'}`};
}
