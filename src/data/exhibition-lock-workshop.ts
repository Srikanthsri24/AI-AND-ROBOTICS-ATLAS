import {exhibitCode,keypadKeys,relockDelay} from './exhibition-lock';
export type ExhibitLogic={clockMs:number;digits:string;rawKey:string;stableKey:string;keyAt:number;released:boolean;rejected:boolean;closed:boolean;candidate:boolean;doorAt:number;closedAt:number;angle:35|78;rows:readonly string[];reportCount:number};
export const exhibitLogicInitial=():ExhibitLogic=>({clockMs:0,digits:'',rawKey:'',stableKey:'',keyAt:0,released:true,rejected:false,closed:false,candidate:false,doorAt:0,closedAt:0,angle:35,rows:[],reportCount:0});
const elapsed=(now:number,before:number)=>(now-before)>>>0;
const report=(s:ExhibitLogic,row:string)=>({...s,rows:[...s.rows,row].slice(-6),reportCount:s.reportCount+1});
export function exhibitScan(keys:readonly string[]){if(keys.some(k=>!keypadKeys.includes(k)))throw new RangeError('Unknown matrix key');return keys.length===0?'':keys.length===1?keys[0]:'!';}
/** One Arduino loop at an absolute uint32 millis() timestamp. */
export function exhibitLogicLoop(previous:ExhibitLogic,nowMs:number,key:string,reedLow:boolean):ExhibitLogic{
 if(!Number.isInteger(nowMs)||nowMs<0||nowMs>0xffffffff||!['','!',...keypadKeys].includes(key))throw new RangeError('Invalid exhibition loop input');
 let s={...previous,clockMs:nowMs};
 if(reedLow!==s.candidate){s.candidate=reedLow;s.doorAt=nowMs;}
 if(!reedLow)s.closed=false;else if(s.candidate&&!s.closed&&elapsed(nowMs,s.doorAt)>=35){s.closed=true;s.closedAt=nowMs;}
 if(key!==s.rawKey){s.rawKey=key;s.keyAt=nowMs;}
 if(key!==s.stableKey&&elapsed(nowMs,s.keyAt)>=25){s.stableKey=key;if(key&&key!=='!'){
  if(key==='*'){s.digits='';s.rejected=false;}
  else if(key==='#'){if(!s.released){if(s.digits.length===4&&s.digits===exhibitCode){s.released=true;s.rejected=false;s.closedAt=nowMs;s.angle=35;s=report(s,'Accepted');}else{s.rejected=true;s=report(s,'Rejected');}}s.digits='';}
  else if(s.digits.length<5)s.digits+=key;
 }}
 if(s.released&&s.closed&&elapsed(nowMs,s.closedAt)>=relockDelay){s.released=false;s.rejected=false;s.digits='';s.angle=78;s=report(s,'Relocked');}
 return s;
}
export const exhibitMechanism={shaft:[127,83,28.7] as const,hornRadius:12,linkLength:26,boltTipOffset:15,strikeRight:95.5,clearance:.5};
/** Authored tabletop crank/connecting-rod/slider geometry in mm. */
export function exhibitBoltPose(angle:number){if(!Number.isFinite(angle)||angle<35||angle>78)throw new RangeError('Invalid bolt angle');const a=angle*Math.PI/180,[x,y,z]=exhibitMechanism.shaft,r=exhibitMechanism.hornRadius,pin=[x+r*Math.cos(a),y+r*Math.sin(a),z+8] as const,sliderX=pin[0]-Math.sqrt(exhibitMechanism.linkLength**2-(pin[1]-y)**2),tipX=sliderX-exhibitMechanism.boltTipOffset;return{angle:a,pin,slider:[sliderX,y,z+8] as const,tipX,clear:tipX>exhibitMechanism.strikeRight+exhibitMechanism.clearance};}
export type ExhibitWorkshopInput={usbOn:boolean;programLoaded:boolean;keyCircuit:boolean;reedCircuit:boolean;servoPower:boolean;servoSignal:boolean;commonGround:boolean;redCircuit:boolean;greenCircuit:boolean;keys:readonly string[];requestedDoorAngle:number;linkageConnected?:boolean;calibrationAngle?:35|78;controlMode?:'calibration'|'exhibit'};
export type ExhibitWorkshop={logic:ExhibitLogic;live:boolean;controlMode:'calibration'|'exhibit';fractionMs:number;servoAngle:number;boltAngle:number;linkageConnected:boolean;doorAngle:number};
export const exhibitWorkshopInitial=():ExhibitWorkshop=>({logic:exhibitLogicInitial(),live:false,controlMode:'exhibit',fractionMs:0,servoAngle:35,boltAngle:35,linkageConnected:true,doorAngle:0});
/** 1 ms physical/logic stepping preserves debounce and contact/bolt ordering under
 * arbitrary browser frame partitions. USB cutoff does not teleport the mechanism. */
export function exhibitWorkshopAdvance(previous:ExhibitWorkshop,input:ExhibitWorkshopInput,ms:number):ExhibitWorkshop{
 if(!Number.isFinite(ms)||ms<0||ms>60000||!Number.isFinite(input.requestedDoorAngle)||input.requestedDoorAngle<0||input.requestedDoorAngle>75)throw new RangeError('Invalid workshop interval or door request');
 if(input.calibrationAngle!==undefined&&![35,78].includes(input.calibrationAngle))throw new RangeError('Calibration uses only the checked 35 and 78 degree endpoints');
 const key=exhibitScan(input.keys),live=input.usbOn&&input.programLoaded,controlMode=input.controlMode??'exhibit',calibrating=controlMode==='calibration';
 let s={...previous,live,controlMode,logic:live?(previous.live&&previous.controlMode===controlMode?previous.logic:exhibitLogicInitial()):exhibitLogicInitial()};
 const total=previous.fractionMs+ms,ticks=Math.floor(total+1e-9);s.fractionMs=Math.max(0,Math.round((total-ticks)*1e9)/1e9);
 const step=(advance:boolean)=>{
  // Removing the connecting rod must not magically retract the physical bolt.
  // Refit is accepted only with the shaft and parked bolt aligned; otherwise
  // the loose linkage remains uncoupled rather than snapping the bolt into place.
  const requestedLink=input.linkageConnected!==false;
  s.linkageConnected=requestedLink&&(s.linkageConnected||Math.abs(s.servoAngle-s.boltAngle)<=.2);
  const pose=exhibitBoltPose(s.boltAngle),requested=input.requestedDoorAngle,canOpen=pose.clear;
  if(advance){const target=requested>s.doorAngle&&!canOpen?s.doorAngle:requested,delta=target-s.doorAngle;s.doorAngle+=Math.sign(delta)*Math.min(Math.abs(delta),.06);}
  if(live&&!calibrating)s.logic=exhibitLogicLoop(s.logic,(s.logic.clockMs+Number(advance))>>>0,input.keyCircuit?key:'',input.reedCircuit&&s.doorAngle<=.8);
  if(advance&&live&&input.servoPower&&input.servoSignal&&input.commonGround&&(!calibrating||!requestedLink)){const target=!requestedLink&&input.calibrationAngle!==undefined?input.calibrationAngle:s.logic.angle,delta=target-s.servoAngle;s.servoAngle+=Math.sign(delta)*Math.min(Math.abs(delta),.15);if(s.linkageConnected)s.boltAngle=s.servoAngle;}
 };
 if(!previous.live&&live)step(false);for(let n=0;n<ticks;n++)step(true);return s;
}
export function exhibitWorkshopIndicators(s:ExhibitWorkshop,input:ExhibitWorkshopInput){if(input.controlMode==='calibration')return{red:false,green:false};return{red:s.live&&input.usbOn&&input.redCircuit&&s.logic.rejected&&!s.logic.released,green:s.live&&input.usbOn&&input.greenCircuit&&s.logic.released};}
