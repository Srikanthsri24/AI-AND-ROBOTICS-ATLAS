import exhibit from'./toshali-exhibit.json';
import{classifyPhrase,explainPhrase,type PhraseResult}from'./toshali-matcher.mjs';
export const toshaliFits=['terminal','keyboard','pattachitra','chandua','tarakasi']as const;
export type ToshaliFit=typeof toshaliFits[number];
export type ToshaliTrial={id:number;phrase:string;result:PhraseResult;rating:'Helpful'|'Needs improvement'|null};
export type ToshaliMotion={kind:'mount';id:ToshaliFit;startUs:number;durationUs:number}|{kind:'connect';startUs:number;durationUs:number}|{kind:'classify';phrase:string;preview:PhraseResult;startUs:number;durationUs:number};
export type ToshaliBench={clockUs:number;fitted:ToshaliFit[];connected:boolean;motion:ToshaliMotion|null;paused:boolean;trials:ToshaliTrial[];sequence:number;seen:string[];notice:string};
export const toshaliInitial=():ToshaliBench=>({clockUs:0,fitted:[],connected:false,motion:null,paused:false,trials:[],sequence:0,seen:[],notice:'Arrange the prepared visitor computer, keyboard and three reference displays. These are authored exhibit fixtures, not a reconstruction of an official installation.'});
export const toshaliProgress=(s:ToshaliBench)=>s.motion?Math.max(0,Math.min(1,(s.clockUs-s.motion.startUs)/s.motion.durationUs)):0;
export const toshaliReady=(s:ToshaliBench)=>toshaliFits.every(id=>s.fitted.includes(id))&&s.connected;
export function toshaliMount(s:ToshaliBench,id:ToshaliFit):ToshaliBench{
 if(!toshaliFits.includes(id))throw new RangeError('Unknown exhibit fixture');if(s.motion)return{...s,notice:'Finish or stop the current action first.'};if(s.fitted.includes(id))return s;
 return{...s,paused:false,motion:{kind:'mount',id,startUs:s.clockUs,durationUs:2000000},notice:'Positioning the prepared '+id+' fixture. Its real surface labels follow the moving assembly.'};
}
export function toshaliConnect(s:ToshaliBench):ToshaliBench{
 if(s.motion)return{...s,notice:'Finish or stop the current action first.'};if(s.connected)return s;if(!s.fitted.includes('terminal')||!s.fitted.includes('keyboard'))return{...s,notice:'Place the terminal and keyboard before seating its prepared USB lead.'};
 return{...s,paused:false,motion:{kind:'connect',startUs:s.clockUs,durationUs:1800000},notice:'Seat the prepared keyboard connector. This is a local exhibit reference, not access to a real USB device.'};
}
export function toshaliClassify(s:ToshaliBench,phrase:string):ToshaliBench{
 if(s.motion)return{...s,notice:'Finish or stop the current action first.'};if(!toshaliReady(s))return{...s,notice:'For this workshop, arrange all three reference displays and connect the keyboard before trying the visitor flow.'};
 const value=phrase.trim();if(!value)return{...s,notice:'Enter a craft phrase first.'};if(value.length>120)return{...s,notice:'Use a short phrase of at most 120 characters.'};
 return{...s,paused:false,motion:{kind:'classify',phrase:value,preview:classifyPhrase(value,exhibit.crafts),startUs:s.clockUs,durationUs:3600000},notice:'Normalize the words, compare each craft’s strongest example, then check the cutoff and lead. The slowed animation illustrates this local rule; it is not model training.'};
}
export const toshaliPause=(s:ToshaliBench):ToshaliBench=>s.motion?{...s,paused:!s.paused}:s;
export const toshaliCancel=(s:ToshaliBench):ToshaliBench=>s.motion?{...s,motion:null,paused:false,notice:'Action stopped. No unfinished placement, connection or visitor result was recorded.'}:s;
export function toshaliAdvance(s:ToshaliBench,ms:number):ToshaliBench{
 if(!Number.isFinite(ms)||ms<0)throw new RangeError('Invalid animation interval');if(!s.motion||s.paused)return s;const clockUs=s.clockUs+ms*1000,op=s.motion;
 if(clockUs+1e-6<op.startUs+op.durationUs)return{...s,clockUs};const next={...s,clockUs,motion:null,paused:false};
 if(op.kind==='mount')return{...next,fitted:[...s.fitted,op.id],notice:'Placed '+op.id+'. Inspect the actual fixture and its connection explanation.'};
 if(op.kind==='connect')return{...next,connected:true,notice:'Prepared keyboard lead seated. Arrange any remaining reference displays, then submit a phrase.'};
 const trial:ToshaliTrial={id:s.sequence+1,phrase:op.phrase,result:op.preview,rating:null},key=op.preview.craftId??op.preview.reason;
 return{...next,sequence:trial.id,trials:[...s.trials,trial].slice(-20),seen:s.seen.includes(key)?s.seen:[...s.seen,key],notice:op.preview.reason==='match'?'Matched '+exhibit.crafts.find(c=>c.id===op.preview.craftId)!.title+'. Scores are word overlap, not probabilities.':op.preview.reason==='ambiguous'?'Two crafts are too close. Ask the visitor for one craft name.':'No example reaches the cutoff. Ask for a craft phrase from this exhibit.'};
}
export function toshaliRate(s:ToshaliBench,rating:'Helpful'|'Needs improvement'):ToshaliBench{
 if(!['Helpful','Needs improvement'].includes(rating))throw new RangeError('Unknown feedback');if(s.motion)return{...s,notice:'Finish the current visitor request before rating it.'};const current=s.trials.at(-1);if(!current||current.rating)return s;
 return{...s,trials:s.trials.map(t=>t.id===current.id?{...t,rating}:t),notice:'Feedback saved for request '+current.id+'. It does not train or modify the matcher.'};
}
export function toshaliReport(s:ToshaliBench){return JSON.parse(JSON.stringify({format:'atlas-toshali-visitor-session-v1',scope:'Local word-overlap teaching exhibit. Scores are not probabilities; feedback does not train a model. Authored fixture, not an official venue reconstruction.',fitted:s.fitted,connected:s.connected,seen:s.seen,trials:s.trials.map(t=>({...t,explanation:explainPhrase(t.phrase,exhibit.crafts)}))}));}
export function toshaliLift(s:ToshaliBench,id:ToshaliFit){const t=s.fitted.includes(id)?1:s.motion?.kind==='mount'&&s.motion.id===id?toshaliProgress(s):0;return 90*(1-t*t*(3-2*t));}
