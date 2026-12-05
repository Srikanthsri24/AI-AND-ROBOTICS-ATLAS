import {interlockAssemblySteps,type InterlockAssemblyState} from './light-interlock-assembly';
import {interlockConnectionSteps,interlockConnectionPose,type InterlockConnectionState} from './light-interlock-connections';
import type {InterlockContactId} from './light-interlock-contact-thread';
export type InterlockBuildState={step:number;progress:number;playing:boolean};
export type InterlockBuildStep={id:string;title:string;what:string;why:string;check:string;parts:readonly string[];duration:number;chapter:'mechanical'|'thread'|'layout'|'terminals'};
const contacts=['contact-signal','contact-ground'] as const;
const transport=(chapter:'thread'|'layout',id:InterlockContactId):InterlockBuildStep=>({
  id:chapter+'-'+id,chapter,title:(chapter==='thread'?'Thread the ':'Lay out the ')+(id==='contact-signal'?'signal lead':'contact return'),
  what:chapter==='thread'?'Keep the factory contact joint attached. Feed the prepared plug outward through its own 4 mm front opening.':'Follow the plug along the outside service route as the stored interior coil unwinds. Keep the plug disconnected from its terminal.',
  why:chapter==='thread'?'The finished plug must pass through the prepared opening before its cable is arranged on the bench. Its 2.3 mm square housing clears the actual passage.':'The incoming span clears the coil edge and the plug travels around the box. Cable length stays fixed; the cable does not cut through the enclosure.',
  check:chapter==='thread'?'The plug is outside the wall. Its factory joint remains fixed and no terminal is connected.':'The coil has relaxed into the rim route. The plug is 12 mm above its target contact, ready for the later seating action.',
  parts:['interlock-wire-'+id+'-to','interlock-wire-'+id,'interlock-wire-'+id+'-from'],duration:chapter==='thread'?3000:5000,
});
export const interlockBuildSteps:readonly InterlockBuildStep[]=[
  ...interlockAssemblySteps.map(s=>({...s,chapter:'mechanical' as const})),
  ...contacts.map(id=>transport('thread',id)),...contacts.map(id=>transport('layout',id)),
  ...interlockConnectionSteps.map(s=>({...s,chapter:'terminals' as const,parts:[s.part,...('wire'in s.action?['interlock-wire-'+s.action.wire]:[])]})),
];
export const interlockBuildInitial=():InterlockBuildState=>({step:0,progress:0,playing:false});
function valid(s:InterlockBuildState){if(!Number.isInteger(s.step)||s.step<0||s.step>=interlockBuildSteps.length||!Number.isFinite(s.progress)||s.progress<0||s.progress>1)throw new RangeError('Invalid interlock build checkpoint');}
export function interlockBuildAdvance(s:InterlockBuildState,ms:number){valid(s);if(!Number.isFinite(ms)||ms<0||ms>100)throw new RangeError('Use bounded build frames');if(!s.playing)return s;const progress=Math.min(1,s.progress+ms/interlockBuildSteps[s.step].duration);return{...s,progress,playing:progress<1};}
export function interlockBuildNext(s:InterlockBuildState){valid(s);return!s.playing&&s.progress===1&&s.step<interlockBuildSteps.length-1?{step:s.step+1,progress:0,playing:false}:s;}
export function interlockBuildPrevious(s:InterlockBuildState){valid(s);return!s.playing&&s.step>0?{step:s.step-1,progress:1,playing:false}:s;}
export function interlockBuildPose(s:InterlockBuildState){
  valid(s);const mechanicalCount=interlockAssemblySteps.length,wireStep=s.step-mechanicalCount,chapter=interlockBuildSteps[s.step].chapter;
  const mechanical:InterlockAssemblyState={step:Math.min(mechanicalCount-1,s.step),progress:wireStep<0?s.progress:1,playing:false};
  const terminals:InterlockConnectionState={step:Math.max(0,wireStep-4),progress:wireStep<4?0:s.progress,playing:false};
  const transport:Record<InterlockContactId,{progress:number;playing:boolean}>={
    'contact-signal':{progress:wireStep<0?0:wireStep===0||wireStep===2?s.progress:1,playing:false},
    'contact-ground':{progress:wireStep<1||wireStep===2?0:wireStep===1||wireStep===3?s.progress:1,playing:false},
  };
  return{chapter,mechanical,transport,terminals,connections:interlockConnectionPose(terminals)};
}
