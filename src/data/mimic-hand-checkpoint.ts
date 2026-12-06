import {mimicFitInitial,mimicFitSteps,type MimicFitState} from './mimic-hand-assembly';

export const mimicCheckpointKey='atlas:mimic-hand:assembly:v1';
/** Persist only a stable teaching step, never an in-flight transform or power state. */
export function mimicCheckpointEncode(state:MimicFitState){
 if(!state.active)return null;
 return JSON.stringify({version:1,step:mimicFitSteps[state.index].id,fitted:state.phase==='fitted'});
}
export function mimicCheckpointDecode(value:string|null):MimicFitState|null{
 if(!value)return null;
 try{
  const data=JSON.parse(value),index=mimicFitSteps.findIndex(step=>step.id===data?.step);
  if(data?.version!==1||index<0||typeof data.fitted!=='boolean')return null;
  return{...mimicFitInitial(),active:true,index,phase:data.fitted?'fitted':'ready'};
 }catch{return null;}
}
