export type PipelinePoint=[number,number,number];
export const pipelineFlowPoints:{valid:PipelinePoint[];invalid:PipelinePoint[]}={
valid:[[-110,65,95],[-110,65,55],[-110,65,80],[110,65,80],[300,65,95],[300,50.5,135]],
invalid:[[-110,65,55],[-65,65,130],[-65,50,130]]
};
const between=(a:PipelinePoint,b:PipelinePoint,t:number):PipelinePoint=>a.map((v,i)=>v+(b[i]-v)*Math.max(0,Math.min(1,t)))as PipelinePoint;
/** Centre of the visible 4 mm packet. Piecewise timing deliberately holds at validation. */
export function pipelinePacketPoint(progress:number,invalid:boolean):PipelinePoint{
 if(!Number.isFinite(progress))throw new RangeError('Invalid pipeline progress');
 const p=Math.max(0,Math.min(1,progress)),v=pipelineFlowPoints.valid,r=pipelineFlowPoints.invalid;
 if(p<.2)return between(v[0],v[1],p/.2);
 if(p<.4)return [...v[1]];
 if(invalid)return p<.7?between(r[0],r[1],(p-.4)/.3):between(r[1],r[2],(p-.7)/.3);
 if(p<.45)return between(v[1],v[2],(p-.4)/.05);
 if(p<.65)return between(v[2],v[3],(p-.45)/.2);
 if(p<.85)return between(v[3],v[4],(p-.65)/.2);
 return between(v[4],v[5],(p-.85)/.15);
}

/** The prepared plug starts on the bench, lifts clear, then approaches along its X-axis. */
export function pipelineLeadPose(lead:'vibration'|'temperature',progress:number):PipelinePoint{
 if(!Number.isFinite(progress))throw new RangeError('Invalid connector progress');
 const p=Math.max(0,Math.min(1,progress)),targetY=lead==='vibration'?62:54,z=lead==='vibration'?0:8;
 if(p<.3){const t=p/.3;return[-222,43.5+(targetY+12-43.5)*t,z];}
 if(p<.75){const t=(p-.3)/.45;return[-222+30*t,targetY+12*(1-t),z];}
 return[-192+14*(p-.75)/.25,targetY,z];
}

export const pipelineReviewAngle=(progress:number)=>.7*Math.sin(Math.PI*Math.max(0,Math.min(1,progress)));
