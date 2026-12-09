export type LinePlacementPose={x:number;y:number;z:number;heading:number};
export const linePlacementDuration=2.6;
const ease=(t:number)=>t*t*(3-2*t);
/** Lift, translate without wheel rolling, then lower onto the course. */
export function linePlacementFrame(start:LinePlacementPose,target:LinePlacementPose,seconds:number){
 if(!Number.isFinite(seconds)||seconds<0)throw new RangeError('Placement time must be finite and nonnegative.');
 const t=Math.min(seconds,linePlacementDuration),height=Math.max(start.y,target.y)+30;
 const phase=t<.65?'Lifting the assembled robot':t<1.95?'Moving to the course start':t<2.6?'Lowering the tyres onto the course':'ready';
 const travel=ease(Math.min(1,Math.max(0,(t-.65)/1.3))),lift=ease(Math.min(1,t/.65)),lower=ease(Math.min(1,Math.max(0,(t-1.95)/.65)));
 const turn=Math.atan2(Math.sin(target.heading-start.heading),Math.cos(target.heading-start.heading));
 return{phase,pose:{x:start.x+(target.x-start.x)*travel,z:start.z+(target.z-start.z)*travel,heading:start.heading+turn*travel,y:t<.65?start.y+(height-start.y)*lift:height+(target.y-height)*lower}};
}
