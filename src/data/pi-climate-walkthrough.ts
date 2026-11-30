import{piLessonInitial,piLessonAdvance,piLessonCommand,piLessonTasks,piLessonEnvironment,piLessonCpu,piLessonButton,type PiClimateLesson,type PiLessonAction}from'./pi-climate-lesson';
import{piWorkshopGuide}from'./pi-climate-guide';
type Event={at:number;title:string;text:string;step:number;action?:PiLessonAction;temperature?:number;cpu?:number;button?:boolean;fault?:'none'|'crc'};
const duration=(id:string)=>id==='card'?1400:id==='cooler:paper'?1500:id==='cooler:lower'?2200:id==='cooler:clip'?1200:id==='cooler:connect'?1400:id.startsWith('wire:')?2400:id==='power-on'?1200:id==='start'?0:1400;
let cursor=0;const events:Event[]=piLessonTasks.map((task,step)=>{const at=cursor;cursor+=duration(task.id)+400;return{at,step,action:task.id,title:task.title,text:piWorkshopGuide[step].instruction}});
const bench=cursor;events.push(
 {at:bench+1000,step:18,title:'Warm room: the threshold LED lights',text:'The room reference rises to 34 °C. A fresh valid sample drives GPIO27 through the 220 Ω resistor.',temperature:34},
 {at:bench+2100,step:18,title:'Press once to save one new sample',text:'Watch the actual switch cap move. The accepted press queues one next-result CSV capture.',button:true},
 {at:bench+2400,step:18,title:'Release the switch',text:'The spring returns the cap. Holding a switch does not repeatedly save readings.',button:false},
 {at:bench+3200,step:18,title:'A different temperature controls the fan',text:'CPU reference 65 °C requests the firmware fan band. It is independent of the SHT31 room reading.',cpu:65},
 {at:bench+4800,step:18,title:'Cool room: the LED turns off',text:'At 18 °C the threshold LED turns off after a fresh conversion. CPU cooling still runs.',temperature:18},
 {at:bench+6000,step:18,title:'Reject a damaged sensor frame',text:'A reference CRC fault makes the reading unavailable and keeps GPIO27 low. Stale data cannot be captured.',fault:'crc'},
 {at:bench+6500,step:18,title:'A faulty capture is skipped',text:'The next result fails validation, so the requested capture adds no CSV row.',button:true},
 {at:bench+6800,step:18,title:'Release after the fault check',text:'The switch returns; the existing valid CSV row remains stored.',button:false},
 {at:bench+7800,step:18,title:'Valid sensor data returns',text:'Removing the reference fault restores fresh room readings. The saved valid sample is retained.',fault:'none'}
);
export const piWalkthroughEvents:readonly Event[]=events;
export const piWalkthroughDuration=bench+9400;
export type PiWalkthrough={elapsed:number;lesson:PiClimateLesson;index:number;done:boolean};
export const piWalkthroughInitial=():PiWalkthrough=>({elapsed:0,lesson:piLessonInitial(),index:0,done:false});
export function piWalkthroughAdvance(previous:PiWalkthrough,ms:number):PiWalkthrough{if(!Number.isFinite(ms)||ms<0)throw new RangeError('Invalid walkthrough interval');const end=Math.min(piWalkthroughDuration,previous.elapsed+ms);let s=previous.lesson,index=previous.index,at=previous.elapsed;while(index<events.length&&events[index].at<=end){const e=events[index++];s=piLessonAdvance(s,e.at-at);at=e.at;if(e.action)s=piLessonCommand(s,e.action);if(e.temperature!==undefined)s=piLessonEnvironment(s,{temperature:e.temperature});if(e.cpu!==undefined)s=piLessonCpu(s,e.cpu);if(e.button!==undefined)s=piLessonButton(s,e.button);if(e.fault)s=piLessonEnvironment(s,{fault:e.fault});}s=piLessonAdvance(s,end-at);return{elapsed:end,lesson:s,index,done:end===piWalkthroughDuration};}
export const piWalkthroughCaption=(s:PiWalkthrough)=>events[Math.max(0,s.index-1)];
