/** Physical fitting state shared by lesson controls and the rendered mechanism.
 * Distances are millimetres; sources may run only after all fitting motion stops. */
export type ExhibitFitting={rodLift:number;screwTravel:number;rodOut:boolean;screwsOut:boolean;message:string};
export type ExhibitFittingAction='remove-rod'|'fit-rod'|'inspect-screws'|'seat-screws';
export type ExhibitFittingContext={usbOn:boolean;servoPower:boolean;servoAngle:number;boltAngle:number};
export const exhibitFittingInitial=():ExhibitFitting=>({rodLift:0,screwTravel:0,rodOut:false,screwsOut:false,message:''});
export const exhibitFittingSettled=(s:ExhibitFitting)=>s.rodLift===(s.rodOut?35:0)&&s.screwTravel===(s.screwsOut?30:0);
export const exhibitFittingPowerAllowed=(s:ExhibitFitting)=>exhibitFittingSettled(s)&&!s.screwsOut&&s.screwTravel===0;
export const exhibitLinkFitted=(s:ExhibitFitting)=>!s.rodOut&&s.rodLift===0;
export function exhibitFittingCommand(s:ExhibitFitting,action:ExhibitFittingAction,c:ExhibitFittingContext):ExhibitFitting{
 const reject=(message:string)=>({...s,message});
 if(c.usbOn||c.servoPower)return reject('Turn USB logic and the separate servo supply off before fitting parts.');
 if(!exhibitFittingSettled(s))return reject('Wait for the moving part to finish seating or withdrawing.');
 if(action==='remove-rod'||action==='fit-rod'){
  if(s.screwsOut||s.screwTravel!==0)return reject('Seat both mounting screws before handling the connecting rod.');
  if(action==='fit-rod'&&(!Number.isFinite(c.servoAngle)||!Number.isFinite(c.boltAngle)||Math.abs(c.servoAngle-c.boltAngle)>.2))return reject('Refit blocked: align the shaft with the parked bolt angle first.');
  return {...s,rodOut:action==='remove-rod',message:action==='remove-rod'?'The rod lifts clear; the physical bolt stays parked.':'The aligned rod returns onto its two pins.'};
 }
 if(!s.rodOut||s.rodLift!==35)return reject('Remove the connecting rod fully before inspecting the mounting screws.');
 return {...s,screwsOut:action==='inspect-screws',message:action==='inspect-screws'?'The screws rotate and withdraw. The bracket continues to support the case.':'The screws return through their aligned bores. Wait until both are seated.'};
}
export function exhibitFittingAdvance(s:ExhibitFitting,ms:number):ExhibitFitting{
 if(!Number.isFinite(ms)||ms<0||ms>60000)throw new RangeError('Invalid fitting interval');
 const move=(value:number,target:number,speed:number)=>Math.round((value+Math.sign(target-value)*Math.min(Math.abs(target-value),speed*ms/1000))*1e9)/1e9;
 return {...s,rodLift:move(s.rodLift,s.rodOut?35:0,50),screwTravel:move(s.screwTravel,s.screwsOut?30:0,35)};
}
