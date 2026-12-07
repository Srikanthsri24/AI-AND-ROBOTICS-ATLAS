import{horizonControllerInitial,horizonControllerLoop,horizonServoAdvance,type HorizonController}from'./horizon-controller';
import{horizonAssemblyInitial,horizonAssemblyAdvance,horizonNeutralInitial,horizonNeutralAdvance,type HorizonAssembly,type HorizonNeutral}from'./horizon-mechanics';
import{horizonOpticalSample}from'./horizon-optics';
export type HorizonStudyRuntime={assembly:HorizonAssembly;neutral:HorizonNeutral;controller:HorizonController|null;pose:number;clock:number;pressUntil:number};
export type HorizonStudyInputs={usb:boolean;servo:boolean;program:'none'|'centre'|'scan';lamp:number;brightness:number;covered:boolean;paused:boolean;sensorReady?:boolean};
export const horizonStudyInitial=():HorizonStudyRuntime=>({assembly:horizonAssemblyInitial(),neutral:horizonNeutralInitial(),controller:null,pose:17,clock:0,pressUntil:0});
/** The private fixture substitutes only the electrical harness. Runtime timing,
 * motion, optical readings and sampled poses stay separate and observable. */
export function horizonStudyTick(s:HorizonStudyRuntime,ms:number,input:HorizonStudyInputs):HorizonStudyRuntime{
 if(!Number.isFinite(ms)||ms<0||ms>100)throw new RangeError('Bound study frames');if(input.paused)return s;
 const pressUntil=input.usb?s.pressUntil:0;
 const assembly=horizonAssemblyAdvance(s.assembly,ms),clock=!input.usb?0:input.program==='scan'&&!s.controller?ms:s.clock+ms;
 let controller=input.usb&&input.program==='scan'?(s.controller??horizonControllerInitial()):null;
 const target=input.program==='centre'?0:controller?.heading??s.pose;
 const pose=horizonServoAdvance(s.pose,target,ms,input.usb&&input.servo&&input.program!=='none');
 const neutral=horizonNeutralAdvance(s.neutral,ms,input.usb&&input.servo&&input.program==='centre'&&Math.abs(pose)<.001);
 if(controller)controller=horizonControllerLoop(controller,Math.floor(clock)>>>0,clock<pressUntil,()=>input.sensorReady===false?0:horizonOpticalSample(pose,input.lamp,input.brightness,input.covered).count,pose);
 return{...s,assembly,neutral,controller,pose,clock,pressUntil};
}
export const horizonStudyPress=(s:HorizonStudyRuntime):HorizonStudyRuntime=>s.controller?.phase==='IDLE'?{...s,pressUntil:s.clock+250}:s;
