import{gsmFits,gsmAssemblyInitial,gsmAssemblyStart,gsmAssemblyTick,type GsmAssembly}from'./gsm-energy-workshop';
import{gsmExperiments,type GsmEvidence}from'./gsm-energy-learning';import{energyReading}from'./gsm-energy';
export const gsmCheckpointKey='atlas-gsm-energy-workshop-v1';
export type GsmChapter='assembly'|'program'|'trials';
export type GsmSaved={assembly:GsmAssembly;chapter:GsmChapter;preparation:boolean[];programmed:boolean;load:0|220|440;selected:string;rows:GsmEvidence[]};
export const gsmSavedInitial=():GsmSaved=>({assembly:gsmAssemblyInitial(),chapter:'assembly',preparation:[false,false,false],programmed:false,load:220,selected:'',rows:[]});
export const gsmCheckpointEncode=(s:GsmSaved)=>JSON.stringify({version:1,...s});
export function gsmCheckpointDecode(raw:string):GsmSaved|null{try{
 if(raw.length>12000)return null;const s=JSON.parse(raw);if(s.version!==1||!['assembly','program','trials'].includes(s.chapter)||![0,220,440].includes(s.load)||typeof s.programmed!=='boolean'||typeof s.selected!=='string'||s.selected.length>100||!Array.isArray(s.preparation)||s.preparation.length!==3||s.preparation.some((v:unknown)=>typeof v!=='boolean')||!Array.isArray(s.rows)||s.rows.length>gsmExperiments.length)return null;
 const a=s.assembly;if(!a||!Number.isInteger(a.done)||a.done<0||a.done>gsmFits.length||typeof a.active!=='boolean'||!Number.isFinite(a.progress)||a.progress<0||a.progress>=1||(!a.active&&a.progress!==0)||(a.done===gsmFits.length&&a.active))return null;
 if(a.done<gsmFits.length&&(s.chapter!=='assembly'||s.programmed||s.preparation.some(Boolean)||s.rows.length||s.load!==220)||s.programmed&&!s.preparation.every(Boolean)||s.chapter==='trials'&&!s.programmed||s.rows.length&&!s.programmed)return null;
 for(let i=0;i<s.rows.length;i++){const r=s.rows[i],e=gsmExperiments[i],p=energyReading(e.load);if(!r||r.id!==e.id||r.load!==e.load||r.outcome!==(i<3?'measured':i===3?'accepted':'declined')||!['volts','milliamps','watts','seconds','deltaWh'].every(k=>Number.isFinite(r[k]))||Math.abs(r.volts-p.volts)>1e-8||Math.abs(r.milliamps-p.milliamps)>1e-8||Math.abs(r.watts-p.watts)>1e-8||r.seconds<0||r.deltaWh<0||r.snapshotWh!==null&&(!Number.isFinite(r.snapshotWh)||r.snapshotWh<0))return null;if(i===1||i===2){if(r.seconds<60||Math.abs(r.deltaWh-r.watts*r.seconds/3600)>r.watts*.6/3600)return null;}if(i===3&&r.snapshotWh===null||i!==3&&r.snapshotWh!==null||i===4&&r.deltaWh<=0)return null;}
 // Rebuild fitted milestones through the same guarded operations, never assign done blindly.
 let assembly=gsmAssemblyInitial();for(let i=0;i<a.done;i++){assembly=gsmAssemblyStart(assembly);while(assembly.active)assembly=gsmAssemblyTick(assembly,100);}if(a.active){assembly=gsmAssemblyStart(assembly);let left=a.progress*1600;while(left>1e-8){const dt=Math.min(left,100);assembly=gsmAssemblyTick(assembly,dt);left-=dt;}}
 return{assembly,chapter:s.chapter,preparation:s.preparation,programmed:s.programmed,load:s.load,selected:s.selected,rows:s.rows};
 }catch{return null;}}
