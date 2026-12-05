import {parkingLeads,parkingHarnessInitial,parkingPortContact,type ParkingLeadMotion} from './self-parking-wiring';
export const parkingFitContacts=parkingLeads.flatMap(lead=>lead.ends.flatMap((port,end)=>port.kind==='solder'?[]:[{id:lead.id+(end?'-to':'-from'),lead,port,end:end as 0|1}]));
export type ParkingFitPractice={active:boolean;contact:number;withdrawal:number;target:0|6};
export const parkingFitStorageKey='atlas-parking-wiring-practice-v1';
export function parkingFitInitial():ParkingFitPractice{return{active:false,contact:0,withdrawal:0,target:0};}
export function parkingFitRestore(raw:string|null):ParkingFitPractice{
  try{const saved=JSON.parse(raw??'null'),contact=parkingFitContacts.findIndex(p=>p.id===saved?.id);if(saved?.version!==1||typeof saved.active!=='boolean'||contact<0||![0,6].includes(saved.withdrawal)||(!saved.active&&saved.withdrawal!==0))return parkingFitInitial();return{active:saved.active,contact,withdrawal:saved.withdrawal,target:saved.withdrawal};}catch{return parkingFitInitial();}
}
export function parkingFitSave(state:ParkingFitPractice){
  if(state.withdrawal!==state.target)throw new RangeError('Only settled connector checkpoints can be saved');
  return JSON.stringify({version:1,active:state.active,id:parkingFitContacts[state.contact].id,withdrawal:state.withdrawal});
}
export function parkingFitSeated(state:ParkingFitPractice){return state.withdrawal===0&&state.target===0;}
export function parkingFitContactClosed(state:ParkingFitPractice){return parkingPortContact(parkingFitContacts[state.contact].port,state.withdrawal);}
const prepared=parkingHarnessInitial();
export function parkingFitMotions(state:ParkingFitPractice):Readonly<Record<string,ParkingLeadMotion>>{
  const {lead,end}=parkingFitContacts[state.contact];return{...prepared,[lead.id]:{from:end?0:state.withdrawal,to:end?state.withdrawal:0}};
}
export function parkingFitAdvance(state:ParkingFitPractice,mm:number):ParkingFitPractice{
  if(!Number.isFinite(mm)||mm<0)throw new RangeError('Invalid fitting travel');
  if(!state.active||state.withdrawal===state.target)return state;
  const distance=Math.min(Math.abs(state.target-state.withdrawal),mm),withdrawal=Math.round((state.withdrawal+Math.sign(state.target-state.withdrawal)*distance)*1000)/1000;
  return{...state,withdrawal};
}
