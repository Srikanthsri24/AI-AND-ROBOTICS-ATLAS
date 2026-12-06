import type {MimicFive} from './mimic-hand-controller';
import {mimicFitSteps,type MimicFitState} from './mimic-hand-assembly';
export type MimicPower={logic:boolean;servo:boolean};
export const mimicServoRest=():MimicFive=>[90,90,90,90,90];
/** Visual motion smoothing, not a manufacturer's speed/torque model.
 * Without power or a signal the display holds its last pose; elastic release
 * and the physical servo's loss-of-signal response are not simulated. */
export function mimicServoStep(previous:MimicFive,command:MimicFive,ms:number,power:MimicPower):MimicFive{
 if(!Number.isFinite(ms)||ms<0||[previous,command].some(a=>a.length!==5||a.some(v=>!Number.isFinite(v)||v<90||v>115)))throw new RangeError('Use valid five-channel servo poses and elapsed time');
 if(!power.logic||!power.servo||ms===0)return previous;
 const maximum=Math.min(ms,100)*.18;return previous.map((v,i)=>v+Math.max(-maximum,Math.min(maximum,command[i]-v))) as MimicFive;
}
export function mimicAssemblyPower(state:MimicFitState,current:MimicPower):MimicPower{
 if(!state.active)return current;const usb=mimicFitSteps.findIndex(s=>s.id==='usb'),connected=state.index>usb||state.index===usb&&state.phase==='fitted';
 return{logic:connected,servo:state.index===usb&&state.phase==='fitted'};
}
