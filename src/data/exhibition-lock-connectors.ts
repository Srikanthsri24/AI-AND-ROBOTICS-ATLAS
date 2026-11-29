import {exhibitJumpers} from './exhibition-lock-electronics';
export type ExhibitConnectors={travel:Readonly<Record<string,number>>;targets:Readonly<Record<string,0|12>>;moving:string|null;message:string};
export const exhibitConnectorsInitial=(seated=true):ExhibitConnectors=>({travel:Object.fromEntries(exhibitJumpers.map(w=>[w.id,seated?0:12])),targets:Object.fromEntries(exhibitJumpers.map(w=>[w.id,seated?0:12])),moving:null,message:''});
export const exhibitConnected=(s:ExhibitConnectors)=>new Set(exhibitJumpers.filter(w=>s.travel[w.id]===0&&s.targets[w.id]===0).map(w=>w.id));
export function exhibitConnectorCommand(s:ExhibitConnectors,id:string,seated:boolean,c:{usbOn:boolean;servoPower:boolean;fittingSettled:boolean}):ExhibitConnectors{
 if(!exhibitJumpers.some(w=>w.id===id))throw new RangeError('Unknown exhibition jumper');
 const reject=(message:string)=>({...s,message});
 if(c.usbOn||c.servoPower)return reject('Turn both sources off before handling a connector.');
 if(!c.fittingSettled||s.moving)return reject('Wait for the current fitting to finish before handling another connector.');
 const target=seated?0:12;
 return {...s,targets:{...s.targets,[id]:target},moving:s.travel[id]===target?null:id,message:seated?'The connector seats fully before this electrical path connects.':'The connector withdraws along its actual socket axis.'};
}
export function exhibitConnectorsAdvance(s:ExhibitConnectors,ms:number):ExhibitConnectors{
 if(!Number.isFinite(ms)||ms<0||ms>60000)throw new RangeError('Invalid connector interval');
 if(!s.moving)return s;
 const id=s.moving,target=s.targets[id],old=s.travel[id],value=Math.round((old+Math.sign(target-old)*Math.min(Math.abs(target-old),12*ms/1000))*1e9)/1e9;
 return {...s,travel:{...s.travel,[id]:value},moving:value===target?null:id};
}
