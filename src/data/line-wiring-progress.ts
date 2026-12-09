import{lineHarnessAssemblyInitial,lineHarnessSteps}from'./line-harness-assembly';
import{lineResumeStage}from'./line-stage-progress';
export function lineResumeWiring(completed:number){const state={...lineHarnessAssemblyInitial(),...lineResumeStage(completed,lineHarnessSteps.length)};for(const step of lineHarnessSteps.slice(0,completed))state.fit[step.wire][step.end]=0;return state;}
