import type{SolarLoad}from'./solar-meter';
import{solarWiringPose,solarWiringSteps,type SolarWiringPose}from'./solar-meter-wiring-build';
export type SolarLoadTransfer={load:SolarLoad;target:SolarLoad;contact:number;sourceContact:number;targetContact:number;withdrawal:number;phase:'idle'|'lift'|'move'|'seat';elapsed:number;paused:boolean};
export const solarTransferDurations={lift:900,move:1000,seat:900} as const;
export function solarTransferInitial(load:SolarLoad=440):SolarLoadTransfer{const contact=load===660?1:0;return{load,target:load,contact,sourceContact:contact,targetContact:contact,withdrawal:load===0?12:0,phase:'idle',elapsed:0,paused:false};}
/** Callers derive safe from the actual shade, USB and terminal states. */
export function solarTransferStart(s:SolarLoadTransfer,target:SolarLoad,safe:boolean):SolarLoadTransfer{if(![0,440,660].includes(target))throw new RangeError('Choose 440 Ω, 660 Ω or open return');if(!safe||s.phase!=='idle'||target===s.load)return s;const targetContact=target===0?s.contact:target===660?1:0;return{...s,target,sourceContact:s.contact,targetContact,phase:s.withdrawal===12?(s.contact===targetContact?'seat':'move'):'lift',elapsed:0,paused:false};}
export function solarTransferAdvance(s:SolarLoadTransfer,ms:number,safe:boolean):SolarLoadTransfer{
 if(!Number.isFinite(ms)||ms<0||ms>100)throw new RangeError('Use 0–100 ms load-transfer frames');if(!safe||s.paused||s.phase==='idle')return s;let next={...s},remaining=ms;
 while(next.phase!=='idle'&&remaining>0){const duration=solarTransferDurations[next.phase],consume=Math.min(remaining,duration-next.elapsed);next.elapsed=Math.min(duration,next.elapsed+consume);remaining-=consume;const p=next.elapsed/duration;
 if(next.phase==='lift')next.withdrawal=12*p;else if(next.phase==='move')next.contact=next.sourceContact+(next.targetContact-next.sourceContact)*p;else next.withdrawal=12*(1-p);
 if(next.elapsed>=duration-1e-8){if(next.phase==='lift'){next.withdrawal=12;if(next.target===0){next.phase='idle';next.load=0;}else next.phase=next.contact===next.targetContact?'seat':'move';}else if(next.phase==='move'){next.contact=next.targetContact;next.phase='seat';}else{next.withdrawal=0;next.contact=next.targetContact;next.load=next.target;next.phase='idle';}next.elapsed=0;}
 }
 return next;
}
export function solarTransferPose(s:SolarLoadTransfer):SolarWiringPose{const p=solarWiringPose({step:solarWiringSteps.length-1,progress:1,playing:false});return{...p,returnContact:s.contact,motions:{...p.motions,'load-return':{from:s.withdrawal,to:0}}};}
