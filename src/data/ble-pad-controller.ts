/** Behavioral loop model of public/project-files/android_ble_gamepad.ino.
 * Inputs are six resolved active-low switch readings. This module does not
 * discover Bluetooth devices, transmit radio packets or establish a real bond.
 * A caller supplies monotonic uint32 millis values, normally on the sketch's
 * 5 ms loop cadence. Notifications are emitted only for the current loop.
 */
export type BlePadKeys=readonly[boolean,boolean,boolean,boolean,boolean,boolean];
export type BlePadReport={at:number;hat:number;buttons:number;reason:'connection-neutral'|'input-change'};
export type BlePadController={raw:boolean[];stable:boolean[];changedAt:number[];connected:boolean;needsNeutral:boolean;lastHat:number;lastButtons:number;reports:BlePadReport[]};
export const blePadPinOrder=[25,26,27,32,33,14]as const;
export function blePadInitial():BlePadController{return{raw:Array(6).fill(false),stable:Array(6).fill(false),changedAt:Array(6).fill(0),connected:false,needsNeutral:true,lastHat:8,lastButtons:0,reports:[]};}
export function blePadHat(x:number,y:number){if(y<0)return x<0?7:x>0?1:0;if(y>0)return x<0?5:x>0?3:4;return x<0?6:x>0?2:8;}
export function blePadLoop(previous:BlePadController,pressed:BlePadKeys,connected:boolean,now:number):BlePadController{
 if(pressed.length!==6||pressed.some(p=>typeof p!=='boolean')||typeof connected!=='boolean'||!Number.isInteger(now)||now<0||now>0xffffffff)throw new RangeError('Expected six resolved switches, a link state and uint32 millis.');
 const s={...previous,raw:[...previous.raw],stable:[...previous.stable],changedAt:[...previous.changedAt],connected,reports:[]as BlePadReport[]};let anyDown=false;
 for(let i=0;i<6;i++){if(s.raw[i]!==pressed[i]){s.raw[i]=pressed[i];s.changedAt[i]=now;}if(((now-s.changedAt[i])>>>0)>=20)s.stable[i]=s.raw[i];anyDown||=s.raw[i]||s.stable[i];}
 if(!connected)return s;
 const publish=(hat:number,buttons:number,reason:BlePadReport['reason'])=>{s.reports.push({at:now,hat,buttons,reason});s.lastHat=hat;s.lastButtons=buttons;};
 if(!previous.connected){s.needsNeutral=true;publish(8,0,'connection-neutral');}
 if(s.needsNeutral){if(anyDown)return s;s.needsNeutral=false;}
 const x=Number(s.stable[3])-Number(s.stable[2]),y=Number(s.stable[1])-Number(s.stable[0]),hat=blePadHat(x,y),buttons=Number(s.stable[4])|(Number(s.stable[5])<<1);
 if(hat!==s.lastHat||buttons!==s.lastButtons)publish(hat,buttons,'input-change');return s;
}
