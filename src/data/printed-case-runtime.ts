import {casePlugFit,printedCaseKit} from './printed-case-layout';
export type CaseMotion={part:'lid'|'board'|'plug';target:number};
export type PrintedCaseRuntime={lastMs:number;lid:number;boardLift:number;plugWithdrawal:number;plugWidth:number;plugHeight:number;measured:boolean;gaugePassed:boolean;programLoaded:boolean;clockMs:number;motion:CaseMotion|null;message:string};
export type CaseAction='measure'|'gauge'|'lid-open'|'lid-close'|'board-seat'|'board-lift'|'plug-in'|'plug-out'|'load-blink';
function check(now:number){if(!Number.isFinite(now)||now<0)throw new RangeError('Invalid enclosure workshop clock');}
export function printedCaseInitial(now:number,assembled=false):PrintedCaseRuntime{check(now);return {lastMs:now,lid:assembled?0:1,boardLift:assembled?0:50,plugWithdrawal:12,plugWidth:printedCaseKit.plugWidth,plugHeight:printedCaseKit.plugHeight,measured:assembled,gaugePassed:assembled,programLoaded:false,clockMs:0,motion:null,message:assembled?'Reference kit seated. Check the USB fit before loading Blink.':'Prepared kit: printed parts and four measured support feet. Measure the plug, trial the gauge, then align the board holes.'};}
export const printedCasePowered=(s:PrintedCaseRuntime)=>s.boardLift===0&&s.plugWithdrawal===0&&s.motion?.part!=='plug'&&casePlugFit(s.plugWidth,s.plugHeight).recommended;
export const printedCaseBlink=(s:PrintedCaseRuntime)=>printedCasePowered(s)&&s.programLoaded&&Math.floor(s.clockMs/1000)%2===0;
function normalize(s:PrintedCaseRuntime){return printedCasePowered(s)&&s.programLoaded?s:{...s,clockMs:0};}
const rate={lid:1/2000,board:.025,plug:.024};
const position=(s:PrintedCaseRuntime,part:CaseMotion['part'])=>part==='lid'?s.lid:part==='board'?s.boardLift:s.plugWithdrawal;
function move(s:PrintedCaseRuntime,part:CaseMotion['part'],value:number){return part==='lid'?{...s,lid:value}:part==='board'?{...s,boardLift:value}:{...s,plugWithdrawal:value};}
/** Event clock independent of the renderer. Finish contact motion before starting Blink time. */
export function printedCaseAdvance(previous:PrintedCaseRuntime,now:number):PrintedCaseRuntime{
 check(now);const end=Math.max(now,previous.lastMs);let ms=end-previous.lastMs,s=normalize(previous);
 while(ms>1e-9){
  const motion=s.motion,current=motion?position(s,motion.part):0,wait=motion?Math.abs(motion.target-current)/rate[motion.part]:ms,dt=Math.min(ms,wait);
  if(printedCasePowered(s)&&s.programLoaded)s={...s,clockMs:s.clockMs+dt};
  if(motion){const complete=dt>=wait-1e-9,value=complete?motion.target:Math.round((current+Math.sign(motion.target-current)*rate[motion.part]*dt)*1e9)/1e9;s=move(s,motion.part,value);if(complete)s={...s,motion:null};}
  s=normalize(s);ms-=dt;
 }
 return {...s,lastMs:end};
}
export function printedCaseCommand(previous:PrintedCaseRuntime,action:CaseAction,now:number){
 let s=printedCaseAdvance(previous,now);const reject=(message:string)=>({...s,message});
 if(s.motion)return reject('Wait for the current fitting motion to finish.');
 if(action==='measure')return {...s,measured:true,message:`Measured reference shoulder: ${s.plugWidth} × ${s.plugHeight} mm. The notch is 18 mm wide.`};
 if(action==='gauge'){if(!s.measured)return reject('Measure the disconnected plug before trialling the gauge.');if(s.plugWithdrawal!==12)return reject('Withdraw the USB plug before the disconnected gauge trial.');const fit=casePlugFit(s.plugWidth,s.plugHeight);return {...s,gaugePassed:fit.recommended,message:fit.recommended?'Gauge passes: at least 1 mm side clearance. Check your real print before assembling.':fit.physicalClear?'The shoulder fits nominally but has less than the recommended printed clearance. Use a smaller plug or revise and reprint the notch.':'The shoulder is blocked by the reference notch. Revise the CAD or choose a compatible plug; do not force it.'};}
 if(action==='load-blink'){if(!printedCasePowered(s))return reject('Seat a correctly fitting USB data plug before loading Blink in this model.');return {...s,programLoaded:true,clockMs:0,message:'Model sketch loaded. L is HIGH for one second, then LOW for one second. On real hardware, upload the downloaded Arduino C++ sketch in Arduino IDE.'};}
 let part:CaseMotion['part'],target:number,message:string;
 if(action==='lid-open'){part='lid';target=1;message='Lift the locating tabs clear, move the lid aside, then lower it onto its tabs.';}
 else if(action==='lid-close'){if(s.boardLift!==0)return reject('Seat the board before closing the lid.');part='lid';target=0;message='Lift the staged lid, align its tabs, then lower it onto the case walls.';}
 else if(action==='board-seat'||action==='board-lift'){
  if(s.lid!==1)return reject('Remove the lid completely before handling the board.');if(s.plugWithdrawal!==12)return reject('Withdraw USB before handling the board.');
  if(action==='board-seat'&&(!s.measured||!s.gaugePassed))return reject('Complete the measurement and a passing gauge trial before seating the board.');
  part='board';target=action==='board-seat'?0:50;message=target===0?'Align all four real mounting holes and lower the board onto the measured support seats.':'Release the reference snap posts and lift the board straight clear of the case.';
 }else if(action==='plug-in'||action==='plug-out'){
  part='plug';target=12;message='Withdraw the USB housing along the socket axis. Power stops as withdrawal begins.';
  if(action==='plug-in'){
   if(s.boardLift!==0)return reject('Seat the board before trying the case USB connection.');if(!s.measured)return reject('Measure the molded plug shoulder first.');const fit=casePlugFit(s.plugWidth,s.plugHeight);
   if(fit.recommended&&!s.gaugePassed)return reject('Verify the disconnected plug with a passing gauge trial first.');
   target=fit.recommended?0:printedCaseKit.socketFaceX+printedCaseKit.gripFrontFromSocket+(fit.physicalClear ? .5 : 0);
   message=fit.recommended?'Insert along the USB socket axis; power begins only at the seated stop.':fit.physicalClear?'Stopping before the wall: nominal fit has insufficient printed clearance.':'The wide shoulder stops against the case front wall. It cannot reach the powered seated stop.';
  }
 }else throw new RangeError('Unknown enclosure action');
 if(position(s,part)===target)return reject('This part is already at the requested stop.');
 return normalize({...s,motion:{part,target},message});
}
export function printedCaseDimensions(previous:PrintedCaseRuntime,width:number,height:number,now:number){
 const s=printedCaseAdvance(previous,now);if(![width,height].every(n=>Number.isFinite(n)&&n>0&&n<=40))throw new RangeError('Invalid measured plug dimensions');
 if(s.motion||s.plugWithdrawal!==12)return {...s,message:'Fully withdraw USB and wait for motion to stop before changing the reference plug.'};
 return {...s,plugWidth:width,plugHeight:height,measured:false,gaugePassed:false,message:'Reference plug changed. Measure it and repeat the gauge trial.'};
}
export function printedCaseResume(s:PrintedCaseRuntime,now:number){check(now);if(now<s.lastMs)throw new RangeError('Resume clock moved backwards');return {...s,lastMs:now};}
