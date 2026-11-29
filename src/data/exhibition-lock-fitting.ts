/** Physical fitting state shared by lesson controls and the rendered mechanism.
 * Distances are millimetres; sources may run only after all fitting motion stops. */
export type ExhibitFitting={rodLift:number;screwTravel:number;rodOut:boolean;screwsOut:boolean;retainerTravel:number;retainersOut:boolean;hornLift:number;hornOut:boolean;hornAngle:number;hornTargetAngle:number;hornScrewTravel:number;hornScrewOut:boolean;message:string};
export type ExhibitFittingAction='remove-rod'|'fit-rod'|'inspect-screws'|'seat-screws'|'release-retainers'|'seat-retainers'|'release-horn-screw'|'seat-horn-screw'|'remove-horn'|'fit-horn';
export type ExhibitFittingContext={usbOn:boolean;servoPower:boolean;servoAngle:number;boltAngle:number};
export const exhibitFittingInitial=():ExhibitFitting=>({rodLift:0,screwTravel:0,rodOut:false,screwsOut:false,retainerTravel:0,retainersOut:false,hornLift:0,hornOut:false,hornAngle:35,hornTargetAngle:35,hornScrewTravel:0,hornScrewOut:false,message:''});
export const exhibitFittingSettled=(s:ExhibitFitting)=>s.rodLift===(s.rodOut?35:0)&&s.screwTravel===(s.screwsOut?30:0)&&s.retainerTravel===(s.retainersOut?24:0)&&s.hornLift===(s.hornOut?30:0)&&s.hornScrewTravel===(s.hornScrewOut?22:0)&&s.hornAngle===s.hornTargetAngle;
export const exhibitFittingPowerAllowed=(s:ExhibitFitting)=>exhibitFittingSettled(s)&&!s.screwsOut&&s.screwTravel===0&&(s.hornOut||(!s.hornScrewOut&&s.hornScrewTravel===0))&&(s.rodOut||(!s.retainersOut&&s.retainerTravel===0));
export const exhibitLinkFitted=(s:ExhibitFitting)=>!s.hornOut&&s.hornLift===0&&!s.hornScrewOut&&s.hornScrewTravel===0&&!s.rodOut&&s.rodLift===0&&!s.retainersOut&&s.retainerTravel===0;
export function exhibitFittingCommand(s:ExhibitFitting,action:ExhibitFittingAction,c:ExhibitFittingContext):ExhibitFitting{
 const reject=(message:string)=>({...s,message});
 if(c.usbOn||c.servoPower)return reject('Turn USB logic and the separate servo supply off before fitting parts.');
 if(!exhibitFittingSettled(s))return reject('Wait for the moving part to finish seating or withdrawing.');
 if(['release-horn-screw','seat-horn-screw','remove-horn','fit-horn'].includes(action)){
  if(!s.rodOut||s.rodLift!==35)return reject('Remove the connecting rod fully before handling the servo horn.');
  if(s.screwsOut||s.screwTravel!==0)return reject('Seat both mounting screws before handling the servo horn.');
  if(action==='release-horn-screw'||action==='seat-horn-screw'){
   if(s.hornOut||s.hornLift!==0)return reject('Seat the horn before handling its centre screw.');
   return {...s,hornScrewOut:action==='release-horn-screw',message:action==='release-horn-screw'?'The centre screw rotates and withdraws from the output shaft.':'The centre screw seats to retain the horn.'};
  }
  if(!s.hornScrewOut||s.hornScrewTravel!==22)return reject('Withdraw the centre screw before lifting or fitting the horn.');
  if(action==='remove-horn'){if(!Number.isFinite(c.servoAngle)||c.servoAngle<35||c.servoAngle>78)return reject('The shaft angle must be within its checked travel before lifting the horn.');const parked=Math.round(c.servoAngle*1e9)/1e9;return {...s,hornOut:true,hornAngle:parked,hornTargetAngle:parked,message:'The horn lifts from the shaft. Check shaft travel without the rod or horn.'};}
  if(!Number.isFinite(c.servoAngle)||Math.abs(c.servoAngle-35)>.2)return reject('Return the bare shaft to the 35 degree retracted reference before fitting the horn.');
  return {...s,hornOut:false,hornTargetAngle:35,message:'The parked horn turns to the 35 degree reference, then seats on the shaft.'};
 }
 if(action==='release-retainers'||action==='seat-retainers'){
  if(s.rodOut||s.rodLift!==0)return reject('Seat the rod on both pivot pins before handling its retainers.');
  return {...s,retainersOut:action==='release-retainers',message:action==='release-retainers'?'The pivot clips and thrust washers withdraw before the rod lifts.':'Both pivot retainers return to keep the rod on its pins.'};
 }
 if(action==='remove-rod'||action==='fit-rod'){
  if(!s.retainersOut||s.retainerTravel!==24)return reject('Release both pivot retainers fully before lifting or refitting the rod.');
  if(s.screwsOut||s.screwTravel!==0)return reject('Seat both mounting screws before handling the connecting rod.');
  if(action==='fit-rod'&&(s.hornOut||s.hornLift!==0||s.hornScrewOut||s.hornScrewTravel!==0))return reject('Fit the horn and seat its centre screw before refitting the rod.');
  if(action==='fit-rod'&&(!Number.isFinite(c.servoAngle)||!Number.isFinite(c.boltAngle)||Math.abs(c.servoAngle-c.boltAngle)>.2))return reject('Refit blocked: align the shaft with the parked bolt angle first.');
  return {...s,rodOut:action==='remove-rod',message:action==='remove-rod'?'The rod lifts clear; the physical bolt stays parked.':'The aligned rod returns onto its two pins.'};
 }
 if(!s.rodOut||s.rodLift!==35)return reject('Remove the connecting rod fully before inspecting the mounting screws.');
 return {...s,screwsOut:action==='inspect-screws',message:action==='inspect-screws'?'The screws rotate and withdraw. The bracket continues to support the case.':'The screws return through their aligned bores. Wait until both are seated.'};
}
export function exhibitFittingAdvance(s:ExhibitFitting,ms:number):ExhibitFitting{
 if(!Number.isFinite(ms)||ms<0||ms>60000)throw new RangeError('Invalid fitting interval');
 const move=(value:number,target:number,speed:number)=>Math.round((value+Math.sign(target-value)*Math.min(Math.abs(target-value),speed*ms/1000))*1e9)/1e9;
 const turnMs=s.hornOut?0:Math.abs(s.hornAngle-s.hornTargetAngle)/180*1000;
 return {...s,hornAngle:move(s.hornAngle,s.hornTargetAngle,180),hornLift:move(s.hornLift,s.hornOut?30:0,50*(ms===0?0:Math.max(0,ms-turnMs)/ms)),hornScrewTravel:move(s.hornScrewTravel,s.hornScrewOut?22:0,40),rodLift:move(s.rodLift,s.rodOut?35:0,50),screwTravel:move(s.screwTravel,s.screwsOut?30:0,35),retainerTravel:move(s.retainerTravel,s.retainersOut?24:0,40)};
}
/** Spring clip first leaves its pin radially; only then may the washer withdraw.
 * The slider clip faces the opposite way so both move away from the rod span. */
export function exhibitRetainerPose(travel:number,end:'horn'|'slider'){
 if(!Number.isFinite(travel)||travel<0||travel>24)throw new RangeError('Invalid pivot retainer travel');
 const depth=Math.max(0,travel-4)*1.2;
 return {washerZ:depth,clipX:Math.min(4,travel)*(end==='horn'?-1:1),clipZ:.7+depth,clipRotation:end==='horn'?0:Math.PI};
}
/** First clear the shaft axially, then park removed hardware beside it so it
 * cannot hide the bare output shaft during the student's calibration check. */
export function exhibitHornParking(lift:number){return {x:Math.max(0,lift-6)*1.2,y:Math.max(0,lift-6)*.6,z:lift};}
export function exhibitHornScrewParking(travel:number){return {x:-Math.max(0,travel-8)*1.5,y:-Math.max(0,travel-8)*.6,z:travel};}
