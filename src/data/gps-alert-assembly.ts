import {gpsWires} from './gps-alert-bench';
export const gpsAssemblySteps=[
 {id:'gps-button',part:'gps-button-cap',label:'Seat the TEST ALERT switch',instruction:'With USB disconnected, align the four switch legs with breadboard holes E4, E6, F4 and F6 across the centre gap. Lower the body straight down.',why:'The two legs on each side are common. The opposite banks join only while pressed; placing both jumpers on one bank would permanently ground D2.'},
 {id:'gps-resistor',part:'gps-resistor',label:'Seat the 220 Ω resistor',instruction:'Fit the formed resistor into column 12, bridging the negative and front banks. Keep its body raised so its bands remain visible.',why:'This puts a resistor in series between D6 and the LED anode rather than shorting two points in the same five-hole strip.'},
 {id:'gps-led',part:'gps-alert-led-lens',label:'Seat the red alert LED',instruction:'Place the anode in breadboard H12 and the cathode in H13. These are separate conductive columns in the front bank.',why:'The anode shares the resistor output strip; the cathode has its own ground return. The two legs must not share one conductive strip.'},
 ...gpsWires.map(w=>({id:w.id,part:w.id,label:'Fit '+w.label,instruction:w.connection+' The controller end is prepared; lower the loose receiver-side contact into its labelled destination.',why:w.description})),
];
export const gpsAssemblyWithdrawal=(id:string)=>id.startsWith('gps-wire-')?12:24;
export type GpsAssembly={travel:Record<string,number>;moving:string|null;target:number;message:string};
export function gpsAssemblyInitial(assembled=false):GpsAssembly{return {travel:Object.fromEntries(gpsAssemblySteps.map(s=>[s.id,assembled?0:gpsAssemblyWithdrawal(s.id)])),moving:null,target:0,message:assembled?'Circuit assembled. Inspect it before connecting USB.':'Prepared kit: Uno, GPS and breadboard mounted; controller ends of the loom fitted. Fit the three loose components, then eight loose wire ends.'};}
export function gpsAssemblySeated(a:GpsAssembly,id:string){if(!(id in a.travel))throw new RangeError('Unknown GPS assembly part '+id);return a.travel[id]===0;}
export const gpsAssemblyComplete=(a:GpsAssembly)=>gpsAssemblySteps.every(s=>gpsAssemblySeated(a,s.id));
export const gpsAssemblyPowerAllowed=(a:GpsAssembly)=>a.moving===null&&['gps-button','gps-resistor','gps-led'].every(id=>gpsAssemblySeated(a,id));
export function gpsAssemblyCommand(a:GpsAssembly,id:string,seated:boolean,usbOn:boolean):GpsAssembly{
 if(!(id in a.travel))throw new RangeError('Unknown GPS assembly part '+id);
 if(usbOn)return {...a,message:'Disconnect USB before handling components or wire ends.'};
 if(a.moving)return {...a,message:'Wait for the current part to stop moving.'};
 const index=gpsAssemblySteps.findIndex(s=>s.id===id);
 if(seated&&gpsAssemblySteps.slice(0,index).some(s=>!gpsAssemblySeated(a,s.id)))return {...a,message:'Fit the earlier assembly steps before this part.'};
 if(!seated&&index<3&&gpsWires.some(w=>gpsAssemblySeated(a,w.id)))return {...a,message:'Withdraw every loose wire end before lifting a breadboard component.'};
 const target=seated?0:gpsAssemblyWithdrawal(id);
 if(a.travel[id]===target)return {...a,message:seated?'This part is already seated.':'This part is already withdrawn.'};
 return {...a,moving:id,target,message:(seated?'Seating ':'Withdrawing ')+gpsAssemblySteps[index].label.replace(/^Fit /,'')+'…'};
}
/** Authored 24 mm/s teaching motion. Electrical contact begins only at the seated stop. */
export function gpsAssemblyAdvance(a:GpsAssembly,ms:number):GpsAssembly{
 if(!Number.isFinite(ms)||ms<0)throw new RangeError('Invalid GPS fitting interval');
 if(!a.moving)return a;const id=a.moving,current=a.travel[id],delta=ms*.024;
 const next=Math.abs(a.target-current)<=delta+1e-9?a.target:Math.round((current+Math.sign(a.target-current)*delta)*1e9)/1e9;
 return {...a,travel:{...a.travel,[id]:next},moving:next===a.target?null:id,message:next===a.target?(next===0?'Seated: ':'Withdrawn: ')+gpsAssemblySteps.find(s=>s.id===id)!.label:a.message};
}
