/** Arduino sketch reference. Times use uint32_t millis() arithmetic. */
export type LightInterlockState={running:boolean;previousLidClosed:boolean;rawPressed:boolean;stablePressed:boolean;eligiblePress:boolean;buttonChangedAt:number;cycleStartedAt:number;led:boolean;lines:string[]};
export function lightInterlockSetup(lidClosed:boolean,pressed=false):LightInterlockState{return{running:false,previousLidClosed:lidClosed,rawPressed:pressed,stablePressed:pressed,eligiblePress:false,buttonChangedAt:0,cycleStartedAt:0,led:false,lines:[lidClosed?'Lid CLOSED':'Lid OPEN']};}
export function lightInterlockLoop(previous:LightInterlockState,now:number,lidClosed:boolean,pressed:boolean):LightInterlockState{
 const s={...previous,lines:[...previous.lines]},elapsed=(start:number)=>((now>>>0)-start)>>>0;now=now>>>0;
 if(!lidClosed){s.led=false;s.eligiblePress=false;}
 if(s.running&&(!lidClosed||elapsed(s.cycleStartedAt)>=8000)){s.led=false;s.running=false;s.lines.push(lidClosed?'Cycle complete':'Cycle interrupted');}
 if(lidClosed!==s.previousLidClosed){s.previousLidClosed=lidClosed;s.lines.push(lidClosed?'Lid CLOSED':'Lid OPEN');}
 if(pressed!==s.rawPressed){s.rawPressed=pressed;s.buttonChangedAt=now;s.eligiblePress=pressed&&lidClosed&&!s.running&&!s.stablePressed;}
 if(s.rawPressed!==s.stablePressed&&elapsed(s.buttonChangedAt)>=35){s.stablePressed=s.rawPressed;if(s.stablePressed){if(s.eligiblePress&&lidClosed&&!s.running){s.cycleStartedAt=now;s.running=true;s.led=true;s.lines.push('Cycle started');}else if(!s.running)s.lines.push('Start blocked. Close lid and press again.');}}
 return s;
}
export function lightInterlockRemaining(s:LightInterlockState,now:number){return s.running?Math.max(0,8000-(((now>>>0)-s.cycleStartedAt)>>>0)):0;}
