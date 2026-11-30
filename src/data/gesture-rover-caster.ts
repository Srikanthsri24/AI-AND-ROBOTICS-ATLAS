import {gestureDriveDimensions as d} from './gesture-rover-drive';
/** Ideal zero-trail caster following the displayed axle phases, in millimetres.
 * Instant swivel alignment is illustrative, not a bearing/friction simulation. */
export interface GestureCasterState {left:number;right:number;swivel:number;roll:number}
export const gestureCasterInitial=(left=0,right=0):GestureCasterState=>({left,right,swivel:0,roll:0});
export function gestureCasterAdvance(s:GestureCasterState,left:number,right:number,grounded:boolean):GestureCasterState{
 if(![left,right].every(Number.isFinite))throw new RangeError('Caster phases must be finite');
 if(!grounded)return{...s,left,right};
 const dl=(left-s.left)*d.wheelRadius,dr=(right-s.right)*d.wheelRadius,angle=(dl-dr)/d.track;
 // At the caster (115 mm behind the driven axle), instantaneous local
 // velocity is [lever * yawRate, axleSpeed]. Integrate its arc, not chord.
 const x=(-80-d.axleZ)*angle,z=(dl+dr)/2,distance=Math.hypot(x,z);
 return{left,right,swivel:distance>1e-9?Math.atan2(x,z):s.swivel,roll:s.roll+distance/10};
}
