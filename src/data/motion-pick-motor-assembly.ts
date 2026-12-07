import {motionMotorFitOrder} from './motion-pick-motor-wires';
export type MotionMotorAssembly={current:number;completed:number;progress:number;playing:boolean;clockMs:number};
export const motionMotorAssemblyInitial=():MotionMotorAssembly=>({current:0,completed:0,progress:0,playing:false,clockMs:0});
export const motionMotorAssemblyPlay=(s:MotionMotorAssembly,powered=false)=>powered||s.completed>s.current?s:{...s,playing:true};
export const motionMotorAssemblyPause=(s:MotionMotorAssembly)=>s.playing?{...s,playing:false}:s;
export function motionMotorAssemblyTick(s:MotionMotorAssembly,ms:number,powered=false):MotionMotorAssembly{
 if(!Number.isFinite(ms)||ms<0||ms>100)throw new RangeError('Bound a wiring animation frame to0…100ms');
 if(powered)return motionMotorAssemblyPause(s);
 if(!s.playing)return s;
 const progress=Math.min(1,s.progress+ms/12000),clockMs=s.clockMs+ms;
 return progress===1?{...s,clockMs,progress,playing:false,completed:s.current+1}:{...s,clockMs,progress};
}
export const motionMotorAssemblyNext=(s:MotionMotorAssembly,powered=false)=>powered||s.playing||s.progress!==1||s.completed!==s.current+1||s.current===3?s:{...s,current:s.current+1,progress:0};
/** Inspection poses are deliberately absent from this reducer. Scrubbing a
 * private preview cannot complete a physical fitting action or unlock Next. */
export const motionMotorAssemblyReset=(s:MotionMotorAssembly,powered=false)=>powered?s:motionMotorAssemblyInitial();
export const motionMotorAssemblyPoses=(s:MotionMotorAssembly,preview:number|null=null)=>[0,1,2,3].map(i=>{const rank=motionMotorFitOrder.findIndex(value=>value===i);return rank<s.completed?1:rank===s.current?preview??s.progress:0;});
