import {homeFirmwareCommand,type HomeOutputs,type HomeReply,type HomeRtsWindows} from './bluetooth-home-firmware';
export const homeFits=['house','uno','radio','breadboard','room-led','porch-led','phone'] as const;
export type HomeFit=typeof homeFits[number];
export const homeWires=['vin','ground','txo','rxi','cts','rts','room-feed','room-link','room-return','porch-feed','porch-link','porch-return','ground-bus'] as const;
export type HomeWire=typeof homeWires[number];
export type HomeAction={kind:'fit';id:HomeFit;elapsed:number}|{kind:'wire';id:HomeWire;elapsed:number}|{kind:'command';byte:number;result:HomeReply;elapsed:number;delivered:boolean};
export interface HomeTrial {byte:number;outputs:HomeOutputs;received:string;complete:boolean;cancelled:boolean;elapsedUs:number}
export interface HomeWorkshop {
 fitted:HomeFit[];wired:HomeWire[];power:boolean;uart:boolean;linked:boolean;
 outputs:HomeOutputs;phone:HomeOutputs|null;phoneCurrent:boolean;
 action:HomeAction|null;paused:boolean;trials:HomeTrial[];notice:string;
}
export const homeInitial=():HomeWorkshop=>({fitted:[],wired:[],power:false,uart:true,linked:false,outputs:{room:false,porch:false},phone:null,phoneCurrent:false,action:null,paused:false,trials:[],notice:'Place the two-zone card house, Uno, BLE breakout, breadboard, lamps and phone. This is a low-voltage LED model.'});
export const homeReady=(s:HomeWorkshop)=>homeFits.every(id=>s.fitted.includes(id))&&homeWires.every(id=>s.wired.includes(id));
export const homeActionDuration=(a:HomeAction)=>a.kind==='command'?3000:a.kind==='fit'?1600:1400;
export const homeActionProgress=(s:HomeWorkshop)=>s.action?Math.min(1,s.action.elapsed/homeActionDuration(s.action)):0;
export function homeFit(s:HomeWorkshop,id:HomeFit):HomeWorkshop {
 if(!homeFits.includes(id))throw new RangeError('Unknown home fixture');
 if(s.action||s.power||s.fitted.includes(id))return s;
 if((id==='room-led'||id==='porch-led')&&(!s.fitted.includes('house')||!s.fitted.includes('breadboard')))return{...s,notice:'Place the house and breadboard before fitting its LED and resistor circuit.'};
 return{...s,action:{kind:'fit',id,elapsed:0},paused:false,notice:'Positioning '+id+'. Placement is recorded only after it seats.'};
}
export function homeWire(s:HomeWorkshop,id:HomeWire):HomeWorkshop {
 if(!homeWires.includes(id))throw new RangeError('Unknown home lead');
 if(s.action||s.power||s.wired.includes(id))return s;
 if(!homeFits.every(f=>s.fitted.includes(f)))return{...s,notice:'Arrange all seven fixtures before seating the labelled jumpers with USB power disconnected.'};
 return{...s,action:{kind:'wire',id,elapsed:0},paused:false,notice:'Seat both ends of '+id+'. Follow the labelled source and destination.'};
}
export function homeStop(s:HomeWorkshop):HomeWorkshop {
 if(!s.action)return s;
 const a=s.action;
 return{...s,action:null,paused:false,trials:a.kind==='command'&&a.delivered?s.trials.map((t,i)=>i===s.trials.length-1?{...t,cancelled:true}:t):s.trials,notice:a.kind==='command'&&a.delivered?'Animation stopped after command delivery. Physical lamp changes remain; no full reply was received. Read status after reconnecting.':'Action stopped before completion; unfinished placement or undelivered command was not recorded.'};
}
export function homePower(s:HomeWorkshop,on:boolean):HomeWorkshop {
 if(on){if(s.action||!homeReady(s))return{...s,notice:'Finish the fixtures and all thirteen leads before plugging in USB power.'};if(s.power)return s;return{...s,power:true,outputs:{room:false,porch:false},phone:null,phoneCurrent:false,notice:'USB connected. Uno booted with both outputs LOW. Connect the phone in UART/Data mode.'};}
 const stopped=homeStop(s);return{...stopped,power:false,linked:false,outputs:{room:false,porch:false},phone:null,phoneCurrent:false,notice:'USB disconnected. Lamps are off. The next USB connection reboots both outputs LOW.'};
}
export function homeLink(s:HomeWorkshop,on:boolean):HomeWorkshop {
 if(on){if(s.action||!s.power||!s.uart||!homeReady(s))return{...s,notice:'Power the fully wired model and select UART/Data before connecting the phone.'};return{...s,linked:true,phone:null,phoneCurrent:false,notice:'BLE UART connected. Read status to discover the Uno’s retained lamp states.'};}
 const stopped=homeStop(s);return{...stopped,linked:false,phone:null,phoneCurrent:false,notice:'Phone disconnected. USB still powers the Uno; its lamp outputs retain their state.'};
}
export function homeMode(s:HomeWorkshop,uart:boolean):HomeWorkshop {
 if(s.action)return s;return{...s,uart,linked:false,phone:null,phoneCurrent:false,notice:uart?'UART/Data mode selected. Reconnect the phone.':'CMD mode selected. This workshop does not execute AT commands; lamp commands require UART/Data.'};
}
export function homeSend(s:HomeWorkshop,byte:number,high:HomeRtsWindows=[]):HomeWorkshop {
 if(s.action||!s.power||!s.linked||!s.uart||!homeReady(s))return{...s,notice:'Finish assembly, power the model and connect BLE UART before sending one byte.'};
 const result=homeFirmwareCommand(s.outputs,byte,high);
 return{...s,action:{kind:'command',byte,result,elapsed:0,delivered:false},paused:false,notice:'Following the command from phone through TXO to Uno D2, then the output and return-reply paths. Animation is slowed for learning.'};
}
export const homePause=(s:HomeWorkshop):HomeWorkshop=>s.action?{...s,paused:!s.paused}:s;
export function homeAdvance(s:HomeWorkshop,ms:number):HomeWorkshop {
 if(!Number.isFinite(ms)||ms<0)throw new RangeError('Invalid animation interval');
 if(!s.action||s.paused)return s;
 const action={...s.action,elapsed:Math.min(homeActionDuration(s.action),s.action.elapsed+ms)};
 let next:HomeWorkshop={...s,action};
 if(action.kind==='command'&&!action.delivered&&action.elapsed>=900){
  action.delivered=true;
  next={...next,outputs:{...action.result.outputs},phoneCurrent:action.result.ignored||action.result.intended==='ERR\n'?s.phoneCurrent:false,trials:[...s.trials,{byte:action.byte,outputs:{...action.result.outputs},received:'',complete:false,cancelled:false,elapsedUs:action.result.elapsedUs}].slice(-20),notice:action.result.ignored?'CR/LF ignored by the Uno. No reply is sent.':'Uno received the byte. The actual lamp outputs have changed before any reply is acknowledged.'};
 }
 if(action.elapsed<homeActionDuration(action))return next;
 if(action.kind==='fit')return{...next,action:null,fitted:[...s.fitted,action.id],notice:'Seated '+action.id+'. Inspect its actual parts and connections.'};
 if(action.kind==='wire')return{...next,action:null,wired:[...s.wired,action.id],notice:'Connected '+action.id+'. USB remains disconnected during wiring.'};
 const result=action.result,flags=/^R([01]) P([01])\n$/.exec(result.received),phone=flags?{room:flags[1]==='1',porch:flags[2]==='1'}:next.phone;
 return{...next,action:null,phone,phoneCurrent:flags?true:result.ignored?next.phoneCurrent:result.complete&&result.received==='ERR\n'?next.phoneCurrent:false,trials:next.trials.map((t,i)=>i===next.trials.length-1?{...t,received:result.received,complete:result.complete}:t),notice:flags?'Phone received a full newline-terminated status. Compare its flags with the two physical LEDs.':result.ignored?'Line ending ignored: no lamp change and no reply.':result.complete?'Unknown byte: ERR received. Physical lamps were unchanged.':'Reply blocked or truncated by RTS. Lamps may already have changed; restore RTS and read status.'};
}
export function homeLift(s:HomeWorkshop,id:HomeFit){const p=s.fitted.includes(id)?1:s.action?.kind==='fit'&&s.action.id===id?homeActionProgress(s):0;return 65*(1-p*p*(3-2*p));}
export function homeWireSeat(s:HomeWorkshop,id:HomeWire){return s.wired.includes(id)?1:s.action?.kind==='wire'&&s.action.id===id?homeActionProgress(s):0;}
export const homeReport=(s:HomeWorkshop)=>JSON.parse(JSON.stringify({format:'atlas-bluetooth-home-v1',scope:'Low-voltage LED house; slowed animation; nominal UART timing, not a physical BLE/AVR emulator.',fitted:s.fitted,wired:s.wired,power:s.power,uart:s.uart,linked:s.linked,outputs:s.outputs,phone:s.phone,phoneCurrent:s.phoneCurrent,trials:s.trials}));
/** Slowed teaching overlay, not electrical current or cycle-accurate UART.
 * A missing reply must never produce a fake data pulse on RXI. */
export function homeSignals(s:HomeWorkshop){
 const a=s.action,p=homeActionProgress(s),replyPhase=a?.kind==='command'&&p>=.55;
 if(a?.kind!=='command')return{incoming:false,room:false,porch:false,reply:false,ctsHigh:false,rtsHigh:false};
 const command=String.fromCharCode(a.byte),outputs=p>=.3&&p<.55,fraction=(p-.55)/.45,hasReply=a.result.intended.length>0,sentFraction=hasReply?a.result.received.length/a.result.intended.length:0;
 return{incoming:p<.3,room:outputs&&['1','0','S'].includes(command),porch:outputs&&['P','p','S'].includes(command),reply:replyPhase&&hasReply&&fraction<sentFraction,ctsHigh:replyPhase&&hasReply,rtsHigh:replyPhase&&hasReply&&!a.result.complete&&fraction>=sentFraction};
}
