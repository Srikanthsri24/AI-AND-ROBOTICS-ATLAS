import{balanceSupportStaging}from'./balance-fitting-support';
import{balanceFrameAssembly}from'./balance-robot-frame';
import{balanceDriveAssembly}from'./balance-robot-drive';
import{balanceElectronicsAssembly}from'./balance-robot-electronics';
import{balancePowerAssembly}from'./balance-robot-power';
import{balanceDistributionAssembly}from'./balance-distribution';
import{balanceMotorLinks}from'./balance-motor-leads';
import{balanceWheelSupplyLinks}from'./balance-wheel-supply';
import{balanceLogicLinks}from'./balance-logic-leads';
import{balanceI2cLinks}from'./balance-i2c-leads';
import{balanceControlLinks}from'./balance-control-leads';
import{balanceRigAssembly}from'./balance-support-rig';
import{balanceOperatingInitial,type BalanceOperatingEvidence}from'./balance-operating-session';
export type BalanceFittingKind='frame'|'drive'|'electronics'|'power'|'usb'|'motors'|'wheelSupply'|'distribution'|'logic'|'bus'|'control'|'staging'|'support';
export type BalanceFittingStep={kind:BalanceFittingKind;index:number;id:string;label:string;why:string};
const assembly=(kind:BalanceFittingKind,rows:readonly{id:string;label:string;why:string}[]):BalanceFittingStep[]=>rows.map((r,index)=>({...r,kind,index}));
const leads=(kind:BalanceFittingKind,rows:readonly{id:string;why:string;from:{label:string};to:{label:string}}[])=>rows.map((r,index)=>({kind,index,id:r.id,label:r.from.label+' → '+r.to.label,why:r.why}));
/** Each lesson uses the existing physical insertion controller's local index.
 * Sources stay OFF throughout this route. There is no prepared/all-ready entry. */
export const balanceFittingSteps:readonly BalanceFittingStep[]=[
 ...assembly('frame',balanceFrameAssembly),...assembly('drive',balanceDriveAssembly),...assembly('electronics',balanceElectronicsAssembly),...assembly('power',balancePowerAssembly),
 {kind:'usb',index:0,id:'uno',label:'Seat the Uno USB-B plug',why:'Hold the moulded grip and seat the keyed USB-B plug with both source outputs OFF. The source-end plug remains withdrawn.'},
 {kind:'usb',index:1,id:'source',label:'Seat the logic-source USB-A plug',why:'Keep USB output OFF while seating the second plug. Both physical plugs must be retained before logic power can be available.'},
 ...balanceMotorLinks.map((l,index)=>({kind:'motors'as const,index,id:l.id,label:l.pin+' → '+l.label,why:'Feed this prepared lead through its own base bore, carry the plug above earlier routes and seat it on '+l.pin+'. Keep its fixed motor joint and service loop clear.'})),
 ...balanceWheelSupplyLinks.map((l,index)=>({kind:'wheelSupply'as const,index,id:l.id,label:'Wheel source '+l.id+' → '+l.pin,why:'Keep the source OFF. Seat this separate motor-current lead on '+l.pin+'; do not route wheel current through the logic tie.'})),
 ...assembly('distribution',balanceDistributionAssembly),...leads('logic',balanceLogicLinks),...leads('bus',balanceI2cLinks),...leads('control',balanceControlLinks),...assembly('staging',balanceSupportStaging),...assembly('support',balanceRigAssembly),
];
export type BalanceFittingState={cursor:number;progress:number;playing:boolean;completed:readonly string[];notice:string};
const key=(s:BalanceFittingStep)=>s.kind+':'+s.id;
export const balanceFittingInitial=():BalanceFittingState=>({cursor:0,progress:0,playing:false,completed:[],notice:''});
export function balanceFittingSeek(s:BalanceFittingState,progress:number):BalanceFittingState{if(!Number.isFinite(progress)||progress<0||progress>1)throw new RangeError('Fitting progress must be 0–1');return{...s,progress,playing:false,completed:s.completed.filter(id=>id!==key(balanceFittingSteps[s.cursor])),notice:''};}
export function balanceFittingPlay(s:BalanceFittingState,playing:boolean):BalanceFittingState{return{...balanceFittingSeek(s,playing&&s.progress===1?0:s.progress),playing};}
export function balanceFittingAdvance(s:BalanceFittingState,ms:number):BalanceFittingState{if(!Number.isFinite(ms)||ms<0)throw new RangeError('Invalid fitting interval');if(!s.playing)return s;const progress=Math.min(1,s.progress+ms/6000);return{...s,progress,playing:progress<1};}
export function balanceFittingNext(s:BalanceFittingState):BalanceFittingState{if(s.progress!==1)return{...s,notice:'Finish this placement before continuing.'};const id=key(balanceFittingSteps[s.cursor]),completed=s.completed.includes(id)?s.completed:[...s.completed,id];return s.cursor===balanceFittingSteps.length-1?{...s,completed,playing:false,notice:'Fitting complete. Both sources remain OFF.'}:{cursor:s.cursor+1,progress:0,playing:false,completed,notice:''};}
export function balanceFittingPrevious(s:BalanceFittingState):BalanceFittingState{if(s.cursor===0)return s;const cursor=s.cursor-1,prior=new Set(balanceFittingSteps.slice(0,cursor).map(key));return{cursor,progress:1,playing:false,completed:s.completed.filter(id=>prior.has(id)),notice:'This placement and every later checkpoint must be completed again.'};}
export function balanceFittingReady(s:BalanceFittingState){return s.cursor===balanceFittingSteps.length-1&&s.progress===1&&balanceFittingSteps.every(step=>s.completed.includes(key(step)));}
/** Evidence is derived only from completed local fitting records. The operating
 * constructor independently rechecks all required IDs and seating positions. */
export function balanceFittingEvidence(s:BalanceFittingState):BalanceOperatingEvidence{if(!balanceFittingReady(s))throw new Error('Complete every balancing placement before operating');const ids=(kind:BalanceFittingKind)=>balanceFittingSteps.filter(step=>step.kind===kind&&s.completed.includes(key(step))).map(step=>step.id);return{assembly:{frame:ids('frame'),drive:ids('drive'),electronics:ids('electronics'),power:ids('power'),distribution:ids('distribution')},motors:Object.fromEntries(ids('motors').map(id=>[id,1])),logic:ids('logic'),bus:ids('bus'),control:ids('control'),usb:[0,0],wheelSupply:[1,1],support:{step:balanceRigAssembly.length-1,progress:1}};}
export const balanceFittingBeginOperating=(s:BalanceFittingState)=>balanceOperatingInitial(balanceFittingEvidence(s));
