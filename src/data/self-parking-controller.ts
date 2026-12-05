/** Mirrors automatic_self_parking.ino; sensor timing and chassis physics live outside this controller. */
export const parkingControl={curbCm:18,clearCm:16,minGapMs:2100,searchLimitMs:9000,firstArcMs:1150,secondArcMs:1150,centerMs:600,gapConfirmMs:220,debounceMs:35,pingPeriodMs:60,echoTimeoutUs:13000} as const;
export type ParkingPhase='IDLE'|'SCAN'|'ARC_IN'|'ARC_OUT'|'CENTER';
export type ParkingController={phase:ParkingPhase;range:[number,number,number];sawCurb:boolean;gapOpen:boolean;waitingAtEdge:boolean;rawPressed:boolean;stablePressed:boolean;scanAt:number;gapAt:number;candidateAt:number;phaseAt:number;lastPing:number;buttonChangedAt:number;nextSensor:number;left:number;right:number;standby:boolean;sampled:number|null;clock:number;line:string;lines:string[]};
export type ParkingInput={now:number;pressed:boolean;echoUs:readonly[number,number,number];pingElapsedMs?:number};
const age=(now:number,then:number)=>(now-then)>>>0;
export function parkingControllerSetup(pressed=false):ParkingController{const line='Place at the start beside the first block.';return{phase:'IDLE',range:[-1,-1,-1],sawCurb:false,gapOpen:false,waitingAtEdge:false,rawPressed:pressed,stablePressed:pressed,scanAt:0,gapAt:0,candidateAt:0,phaseAt:0,lastPing:0,buttonChangedAt:0,nextSensor:0,left:0,right:0,standby:false,sampled:null,clock:0,line,lines:[line]};}
export function parkingControllerLoop(previous:ParkingController,input:ParkingInput):ParkingController{
 const latency=input.pingElapsedMs??0;
 if(!Number.isInteger(input.now)||input.now<0||input.now>0xffffffff||typeof input.pressed!=='boolean'||input.echoUs.length!==3||input.echoUs.some(n=>!Number.isInteger(n)||n<0||n>parkingControl.echoTimeoutUs)||!Number.isInteger(latency)||latency<0||latency>1000)throw new RangeError('Invalid parking clock, button or sonar sample');
 const s:ParkingController={...previous,range:[...previous.range],sampled:null,clock:input.now,line:'',lines:[...previous.lines]};let now=input.now;
 const report=(line:string)=>{s.line+=s.line?'\n'+line:line;s.lines.push(line);s.lines=s.lines.slice(-12);};
 const stop=(line:string)=>{s.standby=false;s.phase='IDLE';report(line);return s;};
 const enter=(phase:ParkingPhase,line:string)=>{s.phase=phase;s.phaseAt=now;report(line);};
 const drive=(left:number,right:number)=>{s.left=left;s.right=right;s.standby=true;return s;};
 if(input.pressed!==s.rawPressed){s.rawPressed=input.pressed;s.buttonChangedAt=now;}
 let freshPress=false;
 if(s.rawPressed!==s.stablePressed&&age(now,s.buttonChangedAt)>=parkingControl.debounceMs){s.stablePressed=s.rawPressed;freshPress=s.stablePressed;}
 if(freshPress&&s.phase!=='IDLE')return stop('Stopped by button');
 let newSide=false;
 if(age(now,s.lastPing)>=parkingControl.pingPeriodMs){s.lastPing=now;const sensor=s.nextSensor,echo=input.echoUs[sensor];s.range[sensor]=echo?Math.floor(echo/58):-1;s.sampled=sensor;newSide=sensor===0;s.nextSensor=(sensor+1)%3;now=(now+latency)>>>0;s.clock=now;}
 if(s.phase==='IDLE'){
  if(!freshPress)return s;
  s.sawCurb=false;s.gapOpen=false;s.waitingAtEdge=false;s.scanAt=now;enter('SCAN','Scanning curb');
 }
 if(s.phase==='SCAN'){
  if(s.range[1]<parkingControl.clearCm)return stop('Stopped: front too close or echo missing');
  if(age(now,s.scanAt)>=parkingControl.searchLimitMs)return stop('No usable gap');
  if(newSide){const curb=s.range[0]>=0&&s.range[0]<=parkingControl.curbCm;
   if(curb&&s.gapOpen){const widthMs=age(now,s.gapAt);s.gapOpen=false;s.waitingAtEdge=false;if(widthMs>=parkingControl.minGapMs)enter('ARC_IN','Gap accepted: reverse first arc');else return stop('Gap rejected: too short');}
   else if(curb){s.sawCurb=true;s.waitingAtEdge=false;}
   else if(s.sawCurb&&!s.gapOpen){if(!s.waitingAtEdge){s.waitingAtEdge=true;s.candidateAt=now;}if(age(now,s.candidateAt)>=parkingControl.gapConfirmMs){s.gapOpen=true;s.gapAt=s.candidateAt;}}
  }
  if(s.phase==='SCAN')return drive(90,90);
 }
 if(s.range[2]<parkingControl.clearCm)return stop('Stopped: rear too close or echo missing');
 if(s.phase==='ARC_IN'&&age(now,s.phaseAt)>=parkingControl.firstArcMs)enter('ARC_OUT','Countersteer');
 if(s.phase==='ARC_OUT'&&age(now,s.phaseAt)>=parkingControl.secondArcMs)enter('CENTER','Center in bay');
 if(s.phase==='CENTER'&&age(now,s.phaseAt)>=parkingControl.centerMs)return stop('Parked');
 return s.phase==='ARC_IN'?drive(-112,-78):s.phase==='ARC_OUT'?drive(-78,-112):drive(-84,-84);
}
/** STBY is the gate: stop() leaves the previous PWM/direction registers intact. */
export function parkingControllerPins(s:ParkingController){return{D3:Math.abs(s.left),D5:Math.abs(s.right),D4:s.left>0,D7:s.left<0,D8:s.right>0,D11:s.right<0,D12:s.standby};}
