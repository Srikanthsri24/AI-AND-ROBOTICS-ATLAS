import type {GreenhouseLesson,GreenhouseLessonInput} from './greenhouse-lesson';
export type GreenhouseHandlingAction={kind:'roof';clip:0|1}|{kind:'soil'|'pane'|'roof-panel'}|{kind:'carry';part:'receiver'|'probe'};
export type GreenhouseHeldPart={action:GreenhouseHandlingAction;message:string;part:string};
const partial=(v:number)=>v>0&&v<1;
/** A paused carrying pose remains a held part, not a new supporting surface.
 * The cup/plant route has resting arrangements only at 0, 6 and 12. */
export function greenhouseHeldPart(s:GreenhouseLesson,i:GreenhouseLessonInput):GreenhouseHeldPart|null{
 if(s.roofPanel.fit!==1)return{action:{kind:'roof-panel'},message:'Lower the held roof panel onto its rails before handling another part.',part:'greenhouse-panel-roof'};
 for(const clip of[0,1] as const)if(partial(s.roof.fit[clip]))return{action:{kind:'roof',clip},message:'Finish withdrawing or inserting the '+(clip===0?'left':'right')+' roof clip before handling another part.',part:clip===0?'greenhouse-roof-retainer-left':'greenhouse-roof-retainer-right'};
 if(partial(i.fittings.soil.plug))return{action:{kind:'soil'},message:'Finish the keyed soil-cable movement before handling another part.',part:'greenhouse-soil-plug'};
 if(partial(i.serviceOpening))return{action:{kind:'pane'},message:'Finish the service-pane movement before handling another part.',part:'greenhouse-door-left'};
 if(s.receiver.probeCursor===0&&s.probeTransit!==0)return{action:{kind:'carry',part:'probe'},message:'Return the held probe to its rest or finish the probe carrying route before handling another part.',part:'greenhouse-soil-pcb'};
 if(s.receiver.probeCursor!==0&&s.receiver.probeCursor!==7)return{action:{kind:'carry',part:'probe'},message:'Resume the held probe movement or reverse it to a resting endpoint before handling another part.',part:'greenhouse-soil-pcb'};
 if(![0,6,12].includes(s.receiver.receiverCursor))return{action:{kind:'carry',part:'receiver'},message:'Resume the held cup or plant movement until it rests on its pad or tray before handling another part.',part:s.receiver.receiverCursor<6?'greenhouse-catch-cup':'greenhouse-plant-pot'};
 return null;
}
export function greenhouseSameHandling(a:GreenhouseHandlingAction,b:GreenhouseHandlingAction){return a.kind===b.kind&&(a.kind!=='roof'||b.kind==='roof'&&a.clip===b.clip)&&(a.kind!=='carry'||b.kind==='carry'&&a.part===b.part);}
export function greenhouseHandlingReason(s:GreenhouseLesson,i:GreenhouseLessonInput,requested:GreenhouseHandlingAction,active:GreenhouseHandlingAction|null=null){
 if(active)return 'Pause or finish the current physical movement before starting another.';
 const held=greenhouseHeldPart(s,i);return held&&!greenhouseSameHandling(held.action,requested)?held.message:null;
}
