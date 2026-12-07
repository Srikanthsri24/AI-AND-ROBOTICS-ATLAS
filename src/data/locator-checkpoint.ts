import{locatorEvidenceValid,locatorExperiments,type LocatorEvidence}from'./locator-learning';
import{locatorAssemblyInitial,locatorFits,locatorStart,locatorTick,type LocatorAssembly}from'./locator-workshop';
import{locatorUsbFree}from'./locator-usb';
import type{LocatorRig}from'./locator-rig';
export type LocatorPreparation=[boolean,boolean,boolean];
export type LocatorCheckpoint={assembly:LocatorAssembly;chapter:'assembly'|'program';preparation:LocatorPreparation;rows:LocatorEvidence[]};
export const locatorCheckpointKey='atlas-location-tracker-workshop-v1';
export const locatorCheckpointInitial=():LocatorCheckpoint=>({assembly:locatorAssemblyInitial(),chapter:'assembly',preparation:[false,false,false],rows:[]});
export const locatorAssemblyComplete=(a:LocatorAssembly)=>a.done===locatorFits.length&&!a.active;
export const locatorCanReturn=(s:LocatorRig,usbWanted:boolean,batteryWanted:boolean)=>!usbWanted&&!batteryWanted&&locatorUsbFree(s.usb)&&s.battery===0;
export const locatorCanLoad=(s:LocatorRig,p:LocatorPreparation,recipient:string)=>locatorAssemblyComplete(s.assembly)&&s.usb.hostWithdrawal===0&&s.usb.unoWithdrawal===0&&s.battery===0&&p.every(Boolean)&&/^\+[1-9]\d{7,14}$/.test(recipient);
export function locatorCheckpointEncode(s:LocatorCheckpoint){return JSON.stringify({version:2,...s});}
export function locatorCheckpointDecode(raw:string):LocatorCheckpoint|null{try{
 if(raw.length>8000)return null;const s=JSON.parse(raw),a=s.assembly,rows=s.version===1?[]:s.rows;
 if(![1,2].includes(s.version)||!Array.isArray(rows)||rows.length>locatorExperiments.length||rows.some((r:LocatorEvidence,j:number)=>!locatorEvidenceValid(r,j))||!['assembly','program'].includes(s.chapter)||!Array.isArray(s.preparation)||s.preparation.length!==3||s.preparation.some((v:unknown)=>typeof v!=='boolean')||!a||!Number.isInteger(a.done)||a.done<0||a.done>locatorFits.length||typeof a.active!=='boolean'||!Number.isFinite(a.progress)||a.progress<0||a.progress>=1||!a.active&&a.progress!==0||a.active&&a.done===locatorFits.length)return null;
 if(!locatorAssemblyComplete(a)&&(s.chapter!=='assembly'||s.preparation.some(Boolean)||rows.length))return null;
 // Restore an assembly pose only. Supplies, sketch sessions and phone messages
 // are never serialized, and every fit is rebuilt through the normal operations.
 let assembly=locatorAssemblyInitial();for(let i=0;i<a.done;i++){assembly=locatorStart(assembly);while(assembly.active)assembly=locatorTick(assembly,100);}if(a.active){assembly=locatorStart(assembly);let left=a.progress*1600;while(left>1e-8){const dt=Math.min(100,left);assembly=locatorTick(assembly,dt);left-=dt;}}
 return{assembly,chapter:s.chapter,preparation:[...s.preparation]as LocatorPreparation,rows};
 }catch{return null;}}
