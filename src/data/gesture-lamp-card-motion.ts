export type GestureLampTrial='right'|'left'|'both'|'hold';
type Segment={until:number;x:number;y:number;phase:string};
const plans:Record<GestureLampTrial,Segment[]>={
 right:[{until:0,x:-20,y:24,phase:'Ready'},{until:850,x:100,y:24,phase:'Cross left then right'},{until:1050,x:100,y:58,phase:'Lift clear'},{until:1450,x:-20,y:58,phase:'Return above the paths'},{until:1650,x:-20,y:24,phase:'Lower beside the gate'},{until:1750,x:-20,y:24,phase:'Both paths clear'}],
 left:[{until:0,x:-20,y:24,phase:'Ready'},{until:200,x:-20,y:58,phase:'Lift clear'},{until:600,x:100,y:58,phase:'Move to the right side'},{until:800,x:100,y:24,phase:'Lower beside the gate'},{until:1650,x:-20,y:24,phase:'Cross right then left'},{until:1750,x:-20,y:24,phase:'Both paths clear'}],
 both:[{until:0,x:-20,y:24,phase:'Choose the broad card'},{until:200,x:-20,y:58,phase:'Lift clear'},{until:500,x:35,y:58,phase:'Move above both paths'},{until:750,x:35,y:24,phase:'Lower across both together'},{until:1150,x:35,y:24,phase:'Hold both paths blocked'},{until:1400,x:35,y:58,phase:'Lift away from both'},{until:1700,x:-20,y:58,phase:'Return above the paths'},{until:1900,x:-20,y:24,phase:'Lower beside the gate'},{until:2000,x:-20,y:24,phase:'Both paths clear'}],
 hold:[{until:0,x:-20,y:24,phase:'Ready'},{until:250,x:15,y:24,phase:'Cover the left path'},{until:1400,x:15,y:24,phase:'Hold longer than 650 ms'},{until:1650,x:-20,y:24,phase:'Withdraw from the left path'},{until:1750,x:-20,y:24,phase:'Both paths clear'}],
};
/** Continuous card movement. Broad interruption lowers vertically across both
 * paths; no trial teleports through a receiver or directly sets a beam flag. */
export function gestureLampCardPose(kind:GestureLampTrial,ms:number){if(!Number.isFinite(ms)||ms<0)throw new RangeError('Invalid gesture playback time');const plan=plans[kind];if(!plan)throw new RangeError('Unknown card trial');let index=1;while(index<plan.length-1&&ms>plan[index].until)index++;const a=plan[index-1],b=plan[index],t=Math.max(0,Math.min(1,(ms-a.until)/(b.until-a.until))),ease=t*t*(3-2*t);return{x:a.x+(b.x-a.x)*ease,y:a.y+(b.y-a.y)*ease,width:kind==='both'?58:14,phase:b.phase,done:ms>=plan[plan.length-1].until};}
