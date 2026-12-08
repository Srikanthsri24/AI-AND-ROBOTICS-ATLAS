/** Behavioral reference for autonomous_line_following.ino.
 * Each channel supplies the 12 ADC conversions after the sketch's discarded
 * first read. Capture time and the optical/traction plant are modeled elsewhere.
 * All divisions truncate toward zero, as on the Uno. Millis arithmetic wraps u32.
 */
export type LineChannels=[number,number,number];
export type LineCalibration={signature:number;white:LineChannels;black:LineChannels};
export type LineAdcCapture=[number[],number[],number[]];
export type LineControllerInput={pressed:boolean;capture:LineAdcCapture;command?:string};
export type LineControllerState={clockMs:number;saved:LineCalibration;candidate:LineCalibration;eeprom:LineCalibration;hasWhite:boolean;calibrated:boolean;running:boolean;raw:boolean;stable:boolean;changedAt:number;sampledAt:number;reportedAt:number;pwm: [number,number];standby:boolean;serial:string[];normalized:LineChannels|null};
export const lineCalibrationMagic=0x514c;
const blank=():LineCalibration=>({signature:0,white:[0,0,0],black:[0,0,0]});
const copy=(v:LineCalibration):LineCalibration=>({signature:v.signature,white:[...v.white],black:[...v.black]});
export function lineCalibrationValid(value:unknown):value is LineCalibration{const v=value as LineCalibration;return !!v&&v.signature===lineCalibrationMagic&&Array.isArray(v.white)&&Array.isArray(v.black)&&v.white.length===3&&v.black.length===3&&v.white.every((x,i)=>Number.isInteger(x)&&x>=0&&x<=1023&&Number.isInteger(v.black[i])&&v.black[i]>=0&&v.black[i]<=1023&&Math.abs(v.black[i]-x)>=120);}
function at(n:number){if(!Number.isSafeInteger(n)||n<0)throw new RangeError('Use a non-negative whole millisecond clock.');return n>>>0;}
function capture(input:LineAdcCapture):LineChannels{if(!Array.isArray(input)||input.length!==3||input.some(channel=>!Array.isArray(channel)||channel.length!==12||channel.some(n=>!Number.isInteger(n)||n<0||n>1023)))throw new RangeError('Three channels each require twelve 10-bit ADC conversions.');return input.map(channel=>Math.trunc(channel.reduce((sum,n)=>sum+n,0)/12)) as LineChannels;}
export function lineSteadyCapture(values:LineChannels):LineAdcCapture{return values.map(value=>Array(12).fill(value)) as LineAdcCapture;}
export function lineControllerBoot(eeprom:LineCalibration|null=null,pressed=false):LineControllerState{const stored=eeprom?copy(eeprom):blank(),calibrated=lineCalibrationValid(stored);return{clockMs:0,saved:copy(stored),candidate:blank(),eeprom:stored,hasWhite:false,calibrated,running:false,raw:pressed,stable:pressed,changedAt:0,sampledAt:0,reportedAt:0,pwm:[0,0],standby:false,serial:[calibrated?'Calibration loaded.':'Capture W then B with wheels disabled.'],normalized:null};}
export function lineControllerLoop(previous:LineControllerState,input:LineControllerInput,clockMs:number):LineControllerState{
 const now=at(clockMs);if(clockMs<previous.clockMs)throw new RangeError('Clock cannot move backwards.');if(typeof input.pressed!=='boolean')throw new TypeError('Start state must be boolean.');const readings=capture(input.capture);if(input.command!==undefined&&input.command.length!==1)throw new RangeError('A loop consumes at most one serial byte.');
 const s:LineControllerState={...previous,clockMs,saved:copy(previous.saved),candidate:copy(previous.candidate),eeprom:copy(previous.eeprom),pwm:[...previous.pwm],serial:[],normalized:previous.normalized?[...previous.normalized]:null};
 const stop=()=>{s.running=false;s.standby=false;};
 if(input.command==='W'){stop();s.candidate.white=readings;s.hasWhite=true;s.serial.push('Light reference stored. Put all sensors over dark and send B.');}
 else if(input.command==='B'){stop();if(!s.hasWhite)s.serial.push('Send W over the light swatch first.');else{s.candidate.black=readings;s.candidate.signature=lineCalibrationMagic;if(!lineCalibrationValid(s.candidate))s.serial.push('Contrast too low. Check height and recapture swatches.');else{s.saved=copy(s.candidate);s.eeprom=copy(s.saved);s.calibrated=true;s.serial.push('Calibration saved. Place rover on line and press Start.');}}}
 if(input.pressed!==s.raw){s.raw=input.pressed;s.changedAt=now;}
 if(s.raw!==s.stable&&((now-s.changedAt)>>>0)>=35){s.stable=s.raw;if(s.stable){if(s.running)stop();else if(s.calibrated)s.running=true;else s.serial.push('Calibrate before starting.');}}
 if(!s.running||((now-s.sampledAt)>>>0)<12)return s;
 s.sampledAt=now;s.normalized=readings.map((value,i)=>Math.max(0,Math.min(1000,Math.trunc(1000*(value-s.saved.white[i])/(s.saved.black[i]-s.saved.white[i]))))) as LineChannels;
 if(Math.max(...s.normalized)<220){stop();s.serial.push('LINE LOST. Reposition and press Start.');return s;}
 const[left,centre,right]=s.normalized,correction=Math.trunc(74*(right-left)/(left+centre+right));s.pwm=[92+correction,92-correction];s.standby=true;
 if(((now-s.reportedAt)>>>0)>=200){s.reportedAt=now;s.serial.push(`${left},${centre},${right} | correction ${correction}`);}return s;
}
export function lineEffectivePwm(state:LineControllerState):[number,number]{return state.standby?[...state.pwm]:[0,0];}
