import {interlockBuildInitial,interlockBuildSteps,type InterlockBuildState} from './light-interlock-build';
import {interlockRuntimeOutput,type InterlockRuntime,type InterlockPhysical} from './light-interlock-runtime';
export type InterlockObservation={id:number;seconds:number;angle:number;lidLow:boolean;startLow:boolean;command:boolean;lit:boolean;running:boolean;message:string};
export type InterlockSaved={version:1;chapter:0|1;build:InterlockBuildState;programmed:boolean;observations:InterlockObservation[]};
export const interlockSavedInitial=():InterlockSaved=>({version:1,chapter:0,build:interlockBuildInitial(),programmed:false,observations:[]});
export function interlockBuildDone(s:InterlockBuildState){return s.step===interlockBuildSteps.length-1&&s.progress===1&&!s.playing;}
export function interlockObservation(s:InterlockRuntime,p:InterlockPhysical&{angle:number},id:number):InterlockObservation|null{
 if(!p.usb||p.usbBusy||!s.programmed||s.uploading||!s.controller||!Number.isInteger(id)||id<1)return null;
 const o=interlockRuntimeOutput(s,p);return{id,seconds:Math.round(s.elapsed)/1000,angle:Math.round(p.angle*10)/10,lidLow:p.lidLow,startLow:p.startLow,command:o.command,lit:o.lit,running:o.running,message:s.controller.lines.at(-1)??'No serial event'};
}
export function interlockSave(s:InterlockSaved){const build={...s.build,playing:false},done=interlockBuildDone(build);return JSON.stringify({version:1,chapter:done?s.chapter:0,build,programmed:done&&s.programmed,observations:done?s.observations.slice(-20):[]});}
export function interlockRestore(text:string|null):InterlockSaved{
 const initial=interlockSavedInitial();if(!text)return initial;
 try{const s=JSON.parse(text),b=s.build;
  if(s.version!==1||![0,1].includes(s.chapter)||!b||!Number.isInteger(b.step)||b.step<0||b.step>=interlockBuildSteps.length||!Number.isFinite(b.progress)||b.progress<0||b.progress>1||b.playing!==false||typeof s.programmed!=='boolean'||!Array.isArray(s.observations)||s.observations.length>20)return initial;
  if(!interlockBuildDone(b)&&(s.chapter!==0||s.programmed||s.observations.length))return initial;
  let previous=0;for(const r of s.observations){if(!Number.isInteger(r.id)||r.id<=previous||!Number.isFinite(r.seconds)||r.seconds<0||r.seconds>4294967.296||!Number.isFinite(r.angle)||r.angle<0||r.angle>105||['lidLow','startLow','command','lit','running'].some(k=>typeof r[k]!=='boolean')||typeof r.message!=='string'||r.message.length>150||r.lit&&!r.command)return initial;previous=r.id;}
  return s;
 }catch{return initial;}
}
export function interlockObservationsCsv(rows:readonly InterlockObservation[]){return['Trial,Seconds,Lid angle,D2 LOW,D3 LOW,LED command,Visible LED,Cycle running,Last serial event',...rows.map(r=>[r.id,r.seconds,r.angle,r.lidLow,r.startLow,r.command,r.lit,r.running,'"'+r.message.replaceAll('"','""')+'"'].join(','))].join('\n');}
