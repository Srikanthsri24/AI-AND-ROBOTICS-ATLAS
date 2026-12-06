import {parkingLeads,type ParkingLead,type ParkingLeadMotion} from './self-parking-wiring';
import {parkingFitContacts} from './self-parking-fit-practice';
export type ParkingLoomStep={id:string;lead:ParkingLead;leadIndex:number;end:0|1;kind:'plug'|'prepared';contact:number};
export const parkingLoomSteps=parkingLeads.flatMap<ParkingLoomStep>((lead,leadIndex)=>{
 const ends=lead.ends.flatMap((port,end)=>port.kind==='solder'?[]:[{id:lead.id+(end?'-to':'-from'),lead,leadIndex,end:end as 0|1,kind:'plug' as const,contact:parkingFitContacts.findIndex(c=>c.id===lead.id+(end?'-to':'-from'))}]);
 return ends.length?ends:[{id:lead.id,lead,leadIndex,end:0 as 0|1,kind:'prepared' as const,contact:-1}];
});
export type ParkingLoomBuild={active:boolean;phase:'prepared'|'building'|'complete';index:number;withdrawal:number;target:0|6};
export const parkingLoomStorageKey='atlas-parking-harness-build-v1';
export function parkingLoomInitial():ParkingLoomBuild{return{active:false,phase:'prepared',index:0,withdrawal:6,target:6};}
export function parkingLoomBegin(s:ParkingLoomBuild):ParkingLoomBuild{return s.phase==='building'?{...s,active:true}:{...parkingLoomInitial(),active:true,phase:'building'};}
export function parkingLoomSettled(s:ParkingLoomBuild){return s.withdrawal===s.target;}
export function parkingLoomAdvance(s:ParkingLoomBuild,mm:number):ParkingLoomBuild{if(!Number.isFinite(mm)||mm<0||mm>1)throw new RangeError('Use bounded plug fitting travel');if(!s.active||parkingLoomSettled(s))return s;if(parkingLoomSteps[s.index].kind==='prepared')throw new Error('Prepared solder joints do not move');const n=s.withdrawal+Math.sign(s.target-s.withdrawal)*Math.min(mm,Math.abs(s.target-s.withdrawal)),withdrawal=Math.round(n*1000)/1000;return{...s,withdrawal,phase:s.index===parkingLoomSteps.length-1&&withdrawal===0?'complete':'building'};}
export function parkingLoomNext(s:ParkingLoomBuild):ParkingLoomBuild{if(!s.active||!parkingLoomSettled(s)||s.withdrawal!==0||s.index===parkingLoomSteps.length-1)throw new Error('Complete this connection first');return{...s,index:s.index+1,withdrawal:6,target:6,phase:'building'};}
export function parkingLoomPrepared(s:ParkingLoomBuild):ParkingLoomBuild{if(!s.active||parkingLoomSteps[s.index].kind!=='prepared')throw new Error('This is not a prepared solder pair');return{...s,withdrawal:0,target:0,phase:s.index===parkingLoomSteps.length-1?'complete':'building'};}
export function parkingLoomFinish(s:ParkingLoomBuild):ParkingLoomBuild{if(s.index!==parkingLoomSteps.length-1||!parkingLoomSettled(s)||s.withdrawal!==0)throw new Error('Finish every harness connection first');return{...s,active:false,phase:'complete'};}
export function parkingLoomMotions(s:ParkingLoomBuild):Readonly<Record<string,ParkingLeadMotion>>{
 if(s.phase==='prepared')return Object.fromEntries(parkingLeads.map(w=>[w.id,{from:0,to:0}]));const step=parkingLoomSteps[s.index];
 return Object.fromEntries(parkingLeads.map((lead,i)=>{const held:number[]=lead.ends.map(p=>p.kind==='solder'?0:6);if(i<step.leadIndex)return[lead.id,{from:0,to:0}];if(i===step.leadIndex&&step.kind==='plug'){if(step.end===0)held[0]=s.withdrawal;else{held[0]=0;held[1]=s.withdrawal;}}return[lead.id,{from:held[0],to:held[1]}];}));
}
export function parkingLoomVisible(s:ParkingLoomBuild){return parkingLeads.filter((_,i)=>s.phase==='prepared'||i<=parkingLoomSteps[s.index].leadIndex).map(w=>w.id);}
export function parkingLoomCanInspect(id:string,s:ParkingLoomBuild){if(s.active&&id.startsWith('parking-usb'))return false;if(!id.startsWith('parking-wire-')||s.phase==='prepared')return true;return parkingLoomVisible(s).some(lead=>id===lead||id===lead+'-from'||id===lead+'-to');}
export function parkingLoomSave(s:ParkingLoomBuild){if(!parkingLoomSettled(s))throw new Error('Save only settled harness checkpoints');return JSON.stringify({version:1,step:parkingLoomSteps[s.index].id,active:s.active,phase:s.phase,withdrawal:s.withdrawal});}
export function parkingLoomRestore(raw:string|null):ParkingLoomBuild{try{const o=JSON.parse(raw??'null'),index=parkingLoomSteps.findIndex(t=>t.id===o?.step);if(o?.version!==1||index<0||typeof o.active!=='boolean'||!['prepared','building','complete'].includes(o.phase)||![0,6].includes(o.withdrawal))return parkingLoomInitial();if(o.phase==='prepared')return parkingLoomInitial();if(o.phase==='building'&&!o.active)return parkingLoomInitial();if(o.phase==='complete'&&(index!==parkingLoomSteps.length-1||o.withdrawal!==0))return parkingLoomInitial();return{active:o.active,phase:o.phase,index,withdrawal:o.withdrawal,target:o.withdrawal};}catch{return parkingLoomInitial();}}
