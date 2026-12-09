import{blePadMechanicalSteps,blePadPreparationSteps,blePadClosureSteps}from'./ble-pad-assembly';
import{blePadWiringSteps}from'./ble-pad-wiring-assembly';
export const blePadProgressKey='atlas:directory-78:workshop:v1';
export type BlePadPhase='mechanical'|'wiring'|'closure'|'program';
export type BlePadProgress={version:1;kit:'six-mini-sleeve-v1';phase:BlePadPhase;index:number;wireIndex:number;closureIndex:number;poses:Record<string,number>;ends:Record<string,number>;usb:{micro:number;host:number};pausedActor:string|null;selected:string;overview:boolean};
const record=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const bounded=(v:unknown,max:number):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=max;
const index=(v:unknown,max:number):v is number=>bounded(v,max)&&Number.isInteger(v);
/** Saved values restore an authored pose, never electrical power, firmware,
 * host connection, pressed buttons, running motion or completion counters.
 * All admission still comes from the subsequently rendered source parts. */
export function blePadParseProgress(raw:string|null):BlePadProgress|null{if(!raw||raw.length>16000)return null;let v:unknown;try{v=JSON.parse(raw);}catch{return null;}if(!record(v)||v.version!==1||v.kit!=='six-mini-sleeve-v1'||!['mechanical','wiring','closure','program'].includes(v.phase as string)||!index(v.index,18)||!index(v.wireIndex,23)||!index(v.closureIndex,10)||!record(v.poses)||!record(v.ends)||!record(v.usb)||!bounded(v.usb.micro,12)||!bounded(v.usb.host,12)||typeof v.selected!=='string'||v.selected.length>160||typeof v.overview!=='boolean'||!(v.pausedActor===null||typeof v.pausedActor==='string'))return null;
 const poses:Record<string,number>={},ends:Record<string,number>={};if(Object.keys(v.poses).length!==blePadMechanicalSteps.length||Object.keys(v.ends).length!==blePadWiringSteps.length)return null;
 for(const s of blePadMechanicalSteps){const lift=v.poses[s.id];if(!bounded(lift,s.lift))return null;poses[s.id]=lift;}
 for(const s of blePadWiringSteps){const lift=v.ends[s.node];if(!bounded(lift,8))return null;ends[s.node]=lift;}
 const phase=v.phase as BlePadPhase,baseReady=blePadPreparationSteps.every(s=>poses[s.id]===0),wireReady=blePadWiringSteps.every(s=>ends[s.node]===0),closed=blePadClosureSteps.every(s=>poses[s.id]===0);
 if(phase!=='mechanical'&&!baseReady||['closure','program'].includes(phase)&&!wireReady||phase==='program'&&!closed)return null;
 const actor=phase==='mechanical'?blePadPreparationSteps[v.index].id:phase==='wiring'?blePadWiringSteps[v.wireIndex].node:phase==='closure'?blePadClosureSteps[v.closureIndex].id:null;
 if(v.pausedActor!==null){if(phase==='program'?!['usb-micro','usb-host'].includes(v.pausedActor as string):v.pausedActor!==actor)return null;const lift=v.pausedActor==='usb-micro'?v.usb.micro:v.pausedActor==='usb-host'?v.usb.host:phase==='wiring'?ends[v.pausedActor as string]:poses[v.pausedActor as string];if(!(lift>0))return null;}
 return{version:1,kit:'six-mini-sleeve-v1',phase,index:v.index,wireIndex:v.wireIndex,closureIndex:v.closureIndex,poses,ends,usb:{micro:v.usb.micro,host:v.usb.host},pausedActor:v.pausedActor as string|null,selected:v.selected,overview:v.overview};}
export function blePadReadProgress(storage:Pick<Storage,'getItem'>):BlePadProgress|null{try{return blePadParseProgress(storage.getItem(blePadProgressKey));}catch{return null;}}
export function blePadWriteProgress(storage:Pick<Storage,'setItem'>,progress:BlePadProgress):boolean{const raw=JSON.stringify(progress),validated=blePadParseProgress(raw);if(!validated)return false;try{storage.setItem(blePadProgressKey,JSON.stringify(validated));return true;}catch{return false;}}
