export type LineStage='mechanics'|'electronics'|'power'|'wiring';
export type LineStageState={current:number;completed:number;progress:number;playing:boolean};
type Store=Pick<Storage,'getItem'|'setItem'>;
export const lineStageKey=(stage:LineStage)=>'atlas:directory-77:assembly:v1:'+stage;
function browserStore():Store|null{try{return typeof window==='undefined'?null:window.localStorage;}catch{return null;}}
function validCount(completed:number,total:number){return Number.isInteger(total)&&total>0&&total<=500&&Number.isInteger(completed)&&completed>=0&&completed<=total;}
export function lineResumeStage(completed:number,total:number):LineStageState{if(!validCount(completed,total))throw new RangeError('Invalid assembly checkpoint');return{current:Math.min(completed,total-1),completed,progress:completed===total?1:0,playing:false};}
export function lineLoadStage(stage:LineStage,total:number,store:Store|null=browserStore()){try{const raw=store?.getItem(lineStageKey(stage));if(!raw||raw.length>1024)return 0;const v=JSON.parse(raw);return v?.version===1&&v.total===total&&validCount(v.completed,total)?v.completed:0;}catch{return 0;}}
export function lineSaveStage(stage:LineStage,total:number,completed:number,store:Store|null=browserStore()){if(!store||!validCount(completed,total))return false;try{store.setItem(lineStageKey(stage),JSON.stringify({version:1,total,completed}));return true;}catch{return false;}}
