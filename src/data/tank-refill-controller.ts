/** Loop-level reference for the shipped tank_refill.ino. Wet inputs are LOW.
 * Pump is the D9 command; separate supply and water motion belong to the scene. */
export type TankFault='clear'|'level-conflict'|'timeout';
export interface TankRefillController {fault:TankFault;demand:boolean;pumping:boolean;stable:boolean;candidate:number;changedAt:number;started:number;lastPrint:number;serial:string|null}
export const tankRefillControllerInitial=():TankRefillController=>({fault:'clear',demand:false,pumping:false,stable:false,candidate:255,changedAt:0,started:0,lastPrint:0,serial:null});
const clock=(n:number)=>{if(!Number.isInteger(n)||n<0||n>0xffffffff)throw new RangeError('Tank clock must be uint32 milliseconds');return n>>>0;};
const elapsed=(a:number,b:number)=>(a-b)>>>0;
export function tankRefillControllerLoop(previous:TankRefillController,now:number,bits:number,received=''):TankRefillController{
 now=clock(now);if(!Number.isInteger(bits)||bits<0||bits>7)throw new RangeError('Tank input mask must contain three wet bits');
 const lowWet=!!(bits&1),highWet=!!(bits&2),supplyWet=!!(bits&4),conflict=highWet&&!lowWet;
 const s:TankRefillController={...previous,serial:null};
 if(bits!==s.candidate){s.candidate=bits;s.changedAt=now;s.stable=false;}else if(elapsed(now,s.changedAt)>=200)s.stable=true;
 if(s.stable){if(conflict)s.fault='level-conflict';else if(highWet)s.demand=false;else if(!lowWet)s.demand=true;}
 // Reset qualification uses the previous pump state, before this loop's stop.
 for(const byte of received)if((byte==='R'||byte==='r')&&s.stable&&!conflict&&supplyWet&&!s.pumping)s.fault='clear';
 let shouldPump=s.demand&&!highWet&&supplyWet&&!conflict&&s.fault==='clear'&&(s.pumping||s.stable);
 if(shouldPump&&!s.pumping)s.started=now;
 if(shouldPump&&elapsed(now,s.started)>=45000){s.fault='timeout';shouldPump=false;}
 s.pumping=shouldPump;
 if(elapsed(now,s.lastPrint)>=350){s.lastPrint=now;s.serial=`LOW WET=${Number(lowWet)} HIGH WET=${Number(highWet)} SUPPLY WET=${Number(supplyWet)} PUMP=${Number(s.pumping)}`+(s.fault==='level-conflict'?' | SENSOR CONFLICT':s.fault==='timeout'?' | TIMEOUT':!supplyWet?' | SUPPLY LOW':'')+'\r\n';}
 return s;
}
