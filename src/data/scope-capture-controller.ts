/** Loop-level reference for wearable_scope.ino. Samples are supplied by the
 * physical input model; this state does not invent an OLED link or USB upload.
 * Display-transfer latency is excluded from this bounded teaching reference.
 */
export type ScopeButton={raw:boolean;stable:boolean;changedAt:number};
export type ScopeCaptureState={intervalUs:2000|4000;lastIntervalUs:2000|4000;hold:boolean;hasFrame:boolean;index:number;nextSampleUs:number;buffer:number[];pixels:number[];frames:number;timeButton:ScopeButton;holdButton:ScopeButton};
const button=():ScopeButton=>({raw:false,stable:false,changedAt:0});
export function scopeCaptureInitial(nowUs=0):ScopeCaptureState{return{intervalUs:2000,lastIntervalUs:2000,hold:false,hasFrame:false,index:0,nextSampleUs:nowUs>>>0,buffer:Array(128).fill(63),pixels:[],frames:0,timeButton:button(),holdButton:button()};}
export function scopeAdcPixel(adc:number){if(!Number.isInteger(adc)||adc<0||adc>1023)throw new RangeError('A0 conversion must be 0–1023');return 63-Math.floor((adc*51+511)/1023);}
function pressed(before:ScopeButton,low:boolean,nowMs:number):[ScopeButton,boolean]{let s={...before};if(low!==s.raw){s.raw=low;s.changedAt=nowMs>>>0;}if(s.raw===s.stable||((nowMs-s.changedAt)>>>0)<28)return[s,false];s.stable=s.raw;return[s,s.stable];}
export function scopeCaptureLoop(before:ScopeCaptureState,input:{nowUs:number;nowMs:number;timeLow:boolean;holdLow:boolean;adc:number;captureEnabled?:boolean}):ScopeCaptureState{
 if(!Number.isFinite(input.nowUs)||!Number.isFinite(input.nowMs))throw new RangeError('Scope clocks must be finite');scopeAdcPixel(input.adc);
 const now=input.nowUs>>>0;let s={...before,buffer:before.buffer.slice()},edge:boolean;
 [s.timeButton,edge]=pressed(before.timeButton,input.timeLow,input.nowMs);
 if(edge&&!s.hold){s.intervalUs=s.intervalUs===2000?4000:2000;s.index=0;s.nextSampleUs=now;}
 [s.holdButton,edge]=pressed(before.holdButton,input.holdLow,input.nowMs);
 if(edge&&s.hasFrame){s.hold=!s.hold;s.index=0;s.nextSampleUs=now;}
 if(input.captureEnabled===false||s.hold||((now-s.nextSampleUs)|0)<0)return s;
 s.nextSampleUs=(now+s.intervalUs)>>>0;s.buffer[s.index++]=scopeAdcPixel(input.adc);
 if(s.index===128){s.lastIntervalUs=s.intervalUs;s.hasFrame=true;s.pixels=s.buffer.slice();s.frames++;s.index=0;s.nextSampleUs=now;}
 return s;
}
/** Hardware Timer1 first toggles from LOW after 50 ms. Absolute elapsed time
 * is supplied separately from wrapping Arduino micros(), so phase stays intact.
 */
export function scopeSquareAdc(elapsedUs:number){if(!Number.isFinite(elapsedUs)||elapsedUs<0)throw new RangeError('Invalid timer elapsed time');return Math.floor(elapsedUs/50000)%2?1023:0;}
export function scopeFrameSpan(s:ScopeCaptureState){return 127*(s.hasFrame?s.lastIntervalUs:s.intervalUs)/1000;}
