import {lockerShellInitial,lockerShellSteps,type LockerShellState} from './fingerprint-locker-assembly';
export type LockerWorkshopChapter='assembly'|'program'|'trials';
export type LockerWorkshopSession={version:1;layout:string;completed:number;chapter:LockerWorkshopChapter;enrolled:boolean;programmed:boolean};
export const lockerWorkshopSessionKey='atlas:fingerprint-locker:workshop:v1';
const layout=lockerShellSteps.map(s=>s.id).join('|');
export function lockerWorkshopSave(completed:number,chapter:LockerWorkshopChapter,enrolled=false,programmed=false):LockerWorkshopSession{
 const safe=Number.isInteger(completed)&&completed>=0&&completed<=lockerShellSteps.length?completed:0;
 return{version:1,layout,completed:safe,chapter:safe===lockerShellSteps.length?chapter:'assembly',enrolled:safe===lockerShellSteps.length&&enrolled,programmed:safe===lockerShellSteps.length&&programmed};
}
/** Save only a completed boundary: restoring never resumes motion or power. */
export function lockerWorkshopRestore(value:unknown):LockerWorkshopSession{
 if(!value||typeof value!=='object')return lockerWorkshopSave(0,'assembly');
 const s=value as Partial<LockerWorkshopSession>;
 if(s.version!==1||s.layout!==layout||!Number.isInteger(s.completed)||(s.completed as number)<0||(s.completed as number)>lockerShellSteps.length)return lockerWorkshopSave(0,'assembly');
 return lockerWorkshopSave(s.completed!,s.chapter==='program'||s.chapter==='trials'?s.chapter:'assembly',s.enrolled===true,s.programmed===true);
}
export function lockerWorkshopAssembly(session:LockerWorkshopSession):LockerShellState{return{...lockerShellInitial(),completed:session.completed};}
