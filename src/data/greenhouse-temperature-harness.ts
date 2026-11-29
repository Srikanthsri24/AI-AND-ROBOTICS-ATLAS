import {CurvePath,CubicBezierCurve3,LineCurve3,Vector3} from 'three';
import {greenhouseBench as b} from './greenhouse-bench-layout';
import {greenhouseTmp36Dimensions as tmp} from './greenhouse-sensors';
import {greenhouseRoundedPath,type GreenhousePoint} from './greenhouse-plumbing';
import {greenhouseShieldContact,type GreenhousePart} from './greenhouse-ethernet';
import {carMiniHole} from './bluetooth-mini-breadboard';
import {GreenhouseOffsetSpine,greenhouseSoilWithdrawal} from './greenhouse-soil-harness';

/** Authored prepared classroom pigtail. Individual cold solder joints and sleeves
 * are supplied ready for learners; this is not a manufacturer-bundled accessory. */
export const greenhouseTemperaturePins=[
 {id:'power',pin:1,x:-tmp.pitch,label:'+VS',color:'#cc5267',wire:'temperature-5v'},
 {id:'signal',pin:2,x:0,label:'VOUT',color:'#558cbe',wire:'temperature-signal'},
 {id:'ground',pin:3,x:tmp.pitch,label:'GND',color:'#344354',wire:'temperature-ground'},
] as const;
export type GreenhouseTemperatureChannel=typeof greenhouseTemperaturePins[number]['id'];
export type GreenhouseTemperatureHarnessState=Readonly<Record<GreenhouseTemperatureChannel,number>>;
export const greenhouseTemperatureHarnessInitial:GreenhouseTemperatureHarnessState={ground:0,power:0,signal:0};
export const greenhouseTemperatureLeadLength=800;
export const greenhouseTemperatureJoint={coreRadius:.1275,jacketRadius:.3,coreZ:tmp.leadZ+tmp.leadThickness/2+.1275+.005,coreBottom:171,coreTop:175,solderBottom:172.5,solderTop:174.8,sleeveBottom:169.3,sleeveTop:178.8,sleeveCentreZ:.1925+10} as const;
export const greenhouseTemperatureHarnessSteps=[
 ['Connect temperature ground at C6','Both sources stay OFF. Check the prepared sensor’s flat face: pin 3 is GND. Fit its black jumper into C6, beside the soil ground lead in B6 on the same five-hole clip.'],
 ['Connect temperature supply at C3','Fit the red +VS jumper into C3, on the sensor 5 V clip. This is not the separate pump/fan supply. Each prepared joint has its own insulating sleeve.'],
 ['Connect the temperature output to A1','Fit the blue VOUT jumper into shield A1. Soil uses A0; temperature uses A1. The TMP36 signal changes by 10 mV per degree Celsius above its 0.5 V offset.'],
] as const;
export function greenhouseTemperatureHarnessPose(cursor:number):GreenhouseTemperatureHarnessState{
 if(!Number.isFinite(cursor)||cursor<0||cursor>3)throw new RangeError('Invalid temperature harness progress');
 const phase=(n:number)=>Math.max(0,Math.min(1,cursor-n));return {ground:phase(0),power:phase(1),signal:phase(2)};
}
export const greenhouseTemperatureDestinations=Object.fromEntries(greenhouseTemperaturePins.map(pin=>{
 const hole=carMiniHole(pin.id==='ground'?5:2,-1,2);
 const at:GreenhousePoint=pin.id==='signal'?greenhouseShieldContact('A1').map((v,i)=>v+b.shield[i]) as [number,number,number]:hole.map((v,i)=>v*50+b.breadboard[i]) as [number,number,number];
 return [pin.id,{at,tip:at[1]-(pin.id==='signal'?5.1:6),label:pin.id==='ground'?'C6 · sensor ground clip':pin.id==='power'?'C3 · sensor 5 V clip':'Shield A1'}];
})) as Record<GreenhouseTemperatureChannel,{at:GreenhousePoint;tip:number;label:string}>;

export function greenhouseTemperatureSource(channel:GreenhouseTemperatureChannel){const pin=greenhouseTemperaturePins.find(p=>p.id===channel);if(!pin)throw new RangeError('Unknown temperature conductor');const z=b.temperature[2]+greenhouseTemperatureJoint.coreZ,spine=greenhouseRoundedPath([[215,171,z],[215,155,z],[180,155,z],[180,155,-40],[80,155,-40],[50,150,-40],[0,150,-40]]);return new GreenhouseOffsetSpine(spine,pin.x);}
export function greenhouseTemperatureLead(channel:GreenhouseTemperatureChannel,phase:number){
 const pin=greenhouseTemperaturePins.find(p=>p.id===channel);if(!pin)throw new RangeError('Unknown temperature conductor');
 const z=b.temperature[2]+greenhouseTemperatureJoint.coreZ;
 const spine=greenhouseRoundedPath([[215,171,z],[215,155,z],[180,155,z],[180,155,-40],[50,155,-40],[50,150,-40],[0,150,-40]]);
 const offset=new GreenhouseOffsetSpine(spine,pin.x),start=offset.getPoint(1),destination=greenhouseTemperatureDestinations[channel],end=new Vector3(destination.at[0],destination.tip+14+greenhouseSoilWithdrawal(phase),destination.at[2]),lane=channel==='power'?-100:channel==='signal'?-150:-165;
 const branch=(height:number)=>{const path=new CurvePath<Vector3>(),middle=new Vector3(-110,150+height,lane),top=end.clone().add(new Vector3(0,8,0)),approach=top.clone().add(new Vector3(channel==='signal'?12:-40,30,channel==='signal'?0:15));path.add(new CubicBezierCurve3(start,start.clone().add(new Vector3(-40,0,0)),middle.clone().add(new Vector3(40,0,0)),middle));path.add(new CubicBezierCurve3(middle,middle.clone().add(new Vector3(-40,0,0)),approach.clone().add(new Vector3(0,50,0)),approach));path.add(new CubicBezierCurve3(approach,approach.clone().add(new Vector3(0,-12,0)),top.clone().add(new Vector3(0,12,0)),top));path.add(new LineCurve3(top,end));return path;};
 const prefix=offset.getLength();let lo=1,hi=300;
 if(prefix+branch(lo).getLength()>greenhouseTemperatureLeadLength||prefix+branch(hi).getLength()<greenhouseTemperatureLeadLength)throw new RangeError('Temperature harness cannot reach without stretching: '+channel+' range '+(prefix+branch(lo).getLength())+'..'+(prefix+branch(hi).getLength()));
 for(let i=0;i<34;i++){const middle=(lo+hi)/2;if(prefix+branch(middle).getLength()<greenhouseTemperatureLeadLength)lo=middle;else hi=middle;}
 const result=new CurvePath<Vector3>();result.add(offset);result.add(branch((lo+hi)/2));return result;
}
export function greenhouseTemperatureHarnessContacts(state:GreenhouseTemperatureHarnessState){return greenhouseTemperaturePins.map(p=>({channel:p.id,wire:p.wire,overlap:Math.max(0,(p.id==='signal'?6.3:3)-greenhouseSoilWithdrawal(state[p.id])),seated:state[p.id]===1}));}
export function greenhouseTemperatureHarnessConnectedWires(state:GreenhouseTemperatureHarnessState){return new Set(greenhouseTemperatureHarnessContacts(state).filter(c=>c.overlap>0).map(c=>c.wire));}
export const greenhouseTemperatureHarnessParts:readonly GreenhousePart[]=[
 {id:'greenhouse-temperature-grommet',label:'Temperature cable wall entry',description:'The prepared temperature cable uses its own rubber-lined upper opening, separate from the soil-probe cable and lower water hose. The three insulated conductors remain separate through this opening.'},
 ...greenhouseTemperaturePins.flatMap(p=>[
  {id:'greenhouse-temperature-joint-'+p.id,label:'Prepared pin '+p.pin+' joint · '+p.label,description:'This cold, prepared joint joins the TMP36 '+p.label+' leg to its own copper conductor. The learner does not solder it in this workshop. The cutaway hides insulation for inspection; restore it before using the circuit.'},
  {id:'greenhouse-temperature-sleeve-'+p.id,label:p.label+' · individual insulating sleeve',description:'Insulates only the pin '+p.pin+' joint. Three separate sleeves prevent the close-spaced sensor legs from touching. The solid outer sleeve is not a three-position jumper plug.'},
  {id:'greenhouse-temperature-lead-'+p.id,label:p.label+' · insulated 80 cm lead',description:'Runs from TMP36 pin '+p.pin+' through the dedicated wall entry to '+greenhouseTemperatureDestinations[p.id].label+'. This is a prepared classroom pigtail, not a claim about a supplied retail cable.'},
  {id:'greenhouse-temperature-end-'+p.id,label:p.label+' → '+greenhouseTemperatureDestinations[p.id].label,description:'With sources OFF, insert this separate metal pin into '+greenhouseTemperatureDestinations[p.id].label+'. Its plastic grip stays above the contact. Partial metal contact and full seating are separate states.'},
 ]),
];
