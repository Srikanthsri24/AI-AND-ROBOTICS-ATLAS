import type {LockerSample} from './fingerprint-locker-runtime';
export const lockerDemoPhases=['idle','preparing','connecting','deny','lift','authorise','release','open','hold','close','complete'] as const;
export type LockerDemoPhase=typeof lockerDemoPhases[number];
export type LockerDemoState={phase:LockerDemoPhase;elapsed:number};
export type LockerDemoPhysical={usb:boolean;usbBusy:boolean;ready:boolean;waitingForRemoval:boolean;released:boolean;door:number;servo:number};
export const lockerDemoInitial=():LockerDemoState=>({phase:'idle',elapsed:0});
export function lockerDemoStart(s:LockerDemoState):LockerDemoState{return s.phase==='idle'||s.phase==='complete'?{phase:'preparing',elapsed:0}:s;}
export function lockerDemoAdvance(s:LockerDemoState,p:LockerDemoPhysical,ms:number,paused=false):LockerDemoState{
 if(!Number.isFinite(ms)||ms<0||ms>100)throw new RangeError('Use bounded demo frames');if(paused||s.phase==='idle'||s.phase==='complete')return s;
 const elapsed=s.elapsed+ms,next=(phase:LockerDemoPhase):LockerDemoState=>({phase,elapsed:0});
 switch(s.phase){
 case'preparing':if(!p.usb&&!p.usbBusy&&p.door===0&&p.servo===20)return next('connecting');break;
 case'connecting':if(p.usb&&!p.usbBusy&&p.ready&&p.door===0&&p.servo===20)return next('deny');break;
 case'deny':if(p.waitingForRemoval&&elapsed>=900)return next('lift');break;
 case'lift':if(!p.waitingForRemoval&&elapsed>=400)return next('authorise');break;
 case'authorise':if(p.released)return next('release');break;
 case'release':if(p.servo===85)return next('open');break;
 case'open':if(p.door===105)return next('hold');break;
 case'hold':if(elapsed>=1400)return next('close');break;
 case'close':if(p.door===0&&p.servo===20)return next('complete');break;
 }
 return{...s,elapsed};
}
export function lockerDemoInstruction(phase:LockerDemoPhase):{title:string;explain:string;focus:string;sample:LockerSample;door:0|105}{
 const base={focus:'locker-reader-window',sample:'none' as LockerSample,door:0 as 0|105};
 switch(phase){
 case'idle':return{...base,title:'Watch the complete access cycle',explain:'This assembled demonstration already includes a prepared virtual ID 1 and sketch. Play connects the real model USB plugs, powers the independent servo source and runs the same controller as the workshop.'};
 case'preparing':return{...base,focus:'locker-usb-b-grip',title:'Prepare the next cycle',explain:'The previous cycle is closed and locked. Switch off motor power, withdraw the Uno plug first and the computer plug second, then reconnect in the correct order.'};
 case'connecting':return{...base,focus:'locker-usb-b-grip',title:'1 · Connect and start',explain:'The computer plug seats before the Uno plug. USB powers the Uno and reader; a separate 5 V source supplies the servo, with a common ground.'};
 case'deny':return{...base,sample:'unknown',title:'2 · Reject an unknown sample',explain:'The reader cannot match this sample to ID 1. The Uno keeps the actual tab at 20°, behind the door keeper.'};
 case'lift':return{...base,title:'3 · Lift before retrying',explain:'The controller waits for sample removal. Holding a sample on the window cannot trigger repeated attempts.'};
 case'authorise':return{...base,sample:'authorised',title:'4 · Recognise virtual ID 1',explain:'The reader returns ID 1 over the crossed D2/D3 UART connection. The controller asks D9 to move the servo to 85°.'};
 case'release':return{...base,focus:'locker-latch-tab',sample:'authorised',title:'5 · Retract the actual latch',explain:'The servo must physically turn before the door can move. A software acceptance message alone cannot pull the tab clear of the keeper.'};
 case'open':return{...base,focus:'locker-keeper',sample:'authorised',door:105,title:'6 · Pull the released door',explain:'The tab is clear. The door, magnet, keeper and flexible hinges move together; the fixed contact opens as the magnet moves away.'};
 case'hold':return{...base,focus:'locker-object',sample:'authorised',door:105,title:'7 · Keep access open',explain:'The visible blue object is inside the cabinet. The open-door contact keeps the tab retracted instead of locking it across an open doorway.'};
 case'close':return{...base,focus:'locker-contact',title:'8 · Close and relock',explain:'Closing brings the magnet back to the contact. D4 reads LOW and the controller returns the real tab to 20° behind the keeper.'};
 case'complete':return{...base,focus:'locker-latch-tab',title:'Cycle complete · locker secured',explain:'Unknown sample denied, ID 1 accepted, actual latch released, door opened and safely relocked. Replay the cycle or select any actual part to explore its connections.'};
 }
}
