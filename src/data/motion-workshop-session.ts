export const motionWorkshopChapters=[
 {id:'frame',title:'Rolling frame',count:26},
 {id:'pad-build',title:'Build the handheld pad',count:17},
 {id:'core-build',title:'Build the lift and jaws',count:36},
 {id:'routing',title:'Route cords and returns',count:13},
 {id:'source-prep',title:'Prepare the power sources',count:7},
 {id:'mounting',title:'Mount the hardware',count:20},
 {id:'motors',title:'Motor output leads',count:4},
 {id:'wheel-power',title:'Wheel power',count:2},
 {id:'driver',title:'Driver commands',count:11},
 {id:'sonar',title:'Sonar wiring',count:4},
 {id:'pad',title:'Handheld pad tether',count:6},
 {id:'servos',title:'Servo power and signals',count:7},
 {id:'retention',title:'Support the tether wires',count:12},
 {id:'demo',title:'Calibrate and run',count:0},
] as const;
export type MotionChapterId=typeof motionWorkshopChapters[number]['id'];
export type MotionProgress={current:number;completed:number;progress:number;playing:boolean;clockMs?:number};
export type MotionCheckpoint={schema:1;revision?:number;count:number;state:MotionProgress;selected:string;updatedAt:number};
export type MotionStorage=Pick<Storage,'getItem'|'setItem'|'removeItem'>;
export const motionSessionPrefix='atlas:motion-pick:workshop-v1:';
export const motionProgressEvent='atlas:motion-pick:progress';
export function motionChapter(id:string){return motionWorkshopChapters.find(c=>c.id===id);}
export function motionValidProgress(value:unknown,count:number):value is MotionProgress{
 if(!value||typeof value!=='object'||!Number.isInteger(count)||count<1)return false;
 const s=value as MotionProgress;
 return Number.isInteger(s.current)&&s.current>=0&&s.current<count&&Number.isInteger(s.completed)&&[s.current,s.current+1].includes(s.completed)&&Number.isFinite(s.progress)&&s.progress>=0&&s.progress<=1&&typeof s.playing==='boolean'&&(s.completed===s.current+1?s.progress===1:s.progress<1)&&(s.clockMs===undefined||Number.isFinite(s.clockMs)&&s.clockMs>=0&&s.clockMs<1e12);
}
export function readMotionCheckpoint(storage:MotionStorage,id:string):MotionCheckpoint|null{
 const chapter=motionChapter(id);if(!chapter?.count)return null;
 try{const raw=storage.getItem(motionSessionPrefix+id);if(!raw)return null;const p=JSON.parse(raw);if(id==='wheel-power'&&p?.revision!==undefined&&![1,2].includes(p.revision))return null;if(p.schema!==1||p.count!==chapter.count||!motionValidProgress(p.state,chapter.count)||typeof p.selected!=='string'||p.selected.length>180||!Number.isFinite(p.updatedAt))return null;return{schema:1,revision:id==='wheel-power'?2:1,count:chapter.count,state:{current:p.state.current,completed:p.state.completed,progress:id==='wheel-power'&&p.revision!==2&&p.state.progress<1?.45+.55*p.state.progress:p.state.progress,playing:false,...(p.state.clockMs===undefined?{}:{clockMs:p.state.clockMs})},selected:p.selected,updatedAt:p.updatedAt};}catch{return null;}
}
export function saveMotionCheckpoint(storage:MotionStorage,id:string,state:MotionProgress,selected:string,now=Date.now()){
 const chapter=motionChapter(id);if(!chapter?.count||!motionValidProgress(state,chapter.count)||typeof selected!=='string'||selected.length>180||!Number.isFinite(now)||now<0)return false;
 try{const record:MotionCheckpoint={schema:1,revision:id==='wheel-power'?2:1,count:chapter.count,state:{current:state.current,completed:state.completed,progress:state.progress,playing:false,...(state.clockMs===undefined?{}:{clockMs:state.clockMs})},selected,updatedAt:now};
  storage.setItem(motionSessionPrefix+id,JSON.stringify(record));
  if(state.completed<chapter.count){const at=motionWorkshopChapters.findIndex(c=>c.id===id);for(const later of motionWorkshopChapters.slice(at+1))if(storage.getItem(motionSessionPrefix+later.id)!==null)storage.removeItem(motionSessionPrefix+later.id);}
  return true;
 }catch{return false;}
}
export function motionFirstIncomplete(storage:MotionStorage){return motionWorkshopChapters.findIndex(c=>c.count>0&&readMotionCheckpoint(storage,c.id)?.state.completed!==c.count);}
export function motionCanOpen(storage:MotionStorage,id:string){const at=motionWorkshopChapters.findIndex(c=>c.id===id);return at>=0&&motionWorkshopChapters.slice(0,at).every(c=>c.count===0||readMotionCheckpoint(storage,c.id)?.state.completed===c.count);}
export function motionResumeChapter(storage:MotionStorage):MotionChapterId{const at=motionFirstIncomplete(storage);return motionWorkshopChapters[at<0?motionWorkshopChapters.length-1:at].id;}
export function clearMotionSession(storage:MotionStorage){try{for(const c of motionWorkshopChapters)storage.removeItem(motionSessionPrefix+c.id);return true;}catch{return false;}}
