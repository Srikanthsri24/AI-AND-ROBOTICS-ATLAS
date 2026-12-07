import{Vector3,CubicBezierCurve3,CatmullRomCurve3,CurvePath,type Curve}from'three';
import uno from'./uno-r3-board-layout.json';
import{carMiniHole}from'./bluetooth-mini-breadboard';
import{horizonYawPoint,type HorizonPoint as P}from'./horizon-optics';

/** Authored teaching layout in millimetres. Uno contacts retain the R3 source
 * layout; the 170-contact board retains its two independent five-hole banks. */
export const horizonCircuitLayout={uno:[105,7,-65]as P,bread:[105,0,15]as P,supply:[-115,0,-25]as P};
export function horizonUnoSocket(name:string):P{const h=uno.headers.find(h=>h.name===name);if(!h)throw new RangeError('Unknown Uno socket '+name);const a=horizonCircuitLayout.uno;return[a[0]+h.x-34.29,a[1]+9.3,a[2]+26.67-h.y];}
export const horizonUnoMounts=uno.holes.map(h=>[105+Number(h.x)-34.29,6.2,-65+26.67-Number(h.y)]as P);
export function horizonBreadHole(column:number,bank:-1|1,row:number):P{const p=carMiniHole(column,bank,row);return[p[0]*50+105,p[1]*50,p[2]*50+15];}
export const horizonSupplyInputs={D9:[-134,25,-35]as P,REF:[-125,25,-35]as P};
export const horizonServoPole=(lane:number):P=>[-115+lane*2.54,26.25,-17];
export type HorizonWire={id:string;label:string;from:P;to:P;color:string;length:number;connection:string};
export const horizonJumpers:HorizonWire[]=[
 {id:'sensor-5v',label:'USB sensor supply',from:horizonUnoSocket('5V'),to:horizonBreadHole(1,-1,1),color:'#c7555b',length:150,connection:'Uno 5V → B2. The same five-contact strip feeds the first photoresistor lead at A2. This rail is separate from servo positive.'},
 {id:'sensor-a0',label:'A0 measurement',from:horizonUnoSocket('A0'),to:horizonBreadHole(7,-1,1),color:'#588cbd',length:150,connection:'Uno A0 → B8. A8 holds the sensor output and E8 holds the 10kΩ resistor, on this same five-contact strip.'},
 {id:'divider-ground',label:'Divider ground return',from:horizonUnoSocket('GND-P1'),to:horizonBreadHole(7,1,1),color:'#384455',length:150,connection:'Uno GND → G8. F8 is the resistor return; H8 continues ground to the Scan switch. The centre trench isolates this strip from A0 above it.'},
 {id:'scan-input',label:'Scan input D2',from:horizonUnoSocket('D2'),to:horizonBreadHole(12,-1,1),color:'#a276c5',length:150,connection:'Uno D2 → B13, tied to the upper button contact. INPUT_PULLUP keeps D2 high until the button bridges to ground.'},
 {id:'scan-ground',label:'Scan button return',from:horizonBreadHole(7,1,2),to:horizonBreadHole(12,1,1),color:'#4d586c',length:60,connection:'H8 → G13. Pressing the switch joins its two independent contact pairs and pulls D2 low.'},
 {id:'servo-command',label:'Servo command D9',from:horizonUnoSocket('D9'),to:horizonSupplyInputs.D9,color:'#a778d1',length:300,connection:'Uno D9 → source D9 input → orange servo pole. This lead carries a position command, not motor current.'},
 {id:'servo-reference',label:'Shared signal reference',from:horizonUnoSocket('GND-P2'),to:horizonSupplyInputs.REF,color:'#41505d',length:300,connection:'Uno GND beside VIN → source REF → brown servo return. The two positive supplies remain separate.'},
];
const components=[
 {id:'horizon-uno-supports',title:'Place four insulating Uno supports',why:'Their bores align with the actual R3 mounting holes and lift the solder side 6.2mm above the worktop.'},
 {id:'horizon-uno-board',title:'Seat the Arduino Uno R3',why:'Place the unpowered board on all four supports. Leave the USB socket and labelled female headers accessible.'},
 {id:'horizon-uno-screws',title:'Retain the Uno on its supports',why:'Four separate nylon fixings pass through the board holes; the heads seat on the PCB top.'},
 {id:'horizon-mini-board',title:'Place the 170-contact breadboard',why:'Each numbered column has two independent five-hole strips. The centre trench separates the upper and lower strips.'},
 {id:'horizon-divider',title:'Fit 10kΩ between E8 and F8',why:'The formed resistor crosses the centre trench. Its upper lead meets the sensor / A0 junction; its lower lead returns to ground.'},
 {id:'horizon-scan-switch',title:'Seat the four-leg Scan switch',why:'The prepared switch straddles the trench at columns13 and15. Each contact pair is internally tied; pressing bridges the two pairs.'},
 {id:'horizon-servo-source',title:'Place the separate regulated 5V source',why:'The prepared closed adapter has one three-pole servo output and separate D9 / REF inputs. Keep output OFF.'},
 {id:'horizon-servo-plug',title:'Seat the intact three-pole servo plug',why:'Align brown return, red 5V and orange signal. Seat all three cavities together; the servo case and this lead remain stationary.'},
 {id:'horizon-sensor-positive',title:'Seat the prepared red sensor lead in A2',why:'This extension is already soldered and individually insulated at the sensor before mounting. Seat only its free breadboard pin here.'},
 {id:'horizon-sensor-signal',title:'Seat the prepared blue sensor lead in A8',why:'The service loop flexes as the head turns. A8 shares its strip with A0 at B8 and the resistor at E8.'},
]as const;
export const horizonElectricalFits=[...components,...horizonJumpers.flatMap(w=>(['from','to']as const).map(end=>({id:'horizon-wire-'+w.id+'-'+end,title:`Seat ${w.label.toLowerCase()} · ${end==='from'?'first':'second'} end`,why:w.connection})))];
export type HorizonElectricalAssembly={done:number;active:boolean;progress:number};
export const horizonElectricalInitial=():HorizonElectricalAssembly=>({done:0,active:false,progress:0});
export function horizonElectricalStart(s:HorizonElectricalAssembly,powered=false){return!powered&&!s.active&&s.done<horizonElectricalFits.length?{...s,active:true,progress:0}:s;}
export function horizonElectricalTick(s:HorizonElectricalAssembly,ms:number,paused=false){if(!Number.isFinite(ms)||ms<0||ms>100)throw new RangeError('Bound electrical fitting frames');if(paused||!s.active)return s;const progress=Math.min(1,s.progress+ms/1400);return progress===1?{...s,done:s.done+1,active:false,progress:0}:{...s,progress};}
export const horizonElectricalUndo=(s:HorizonElectricalAssembly,powered=false)=>!powered&&!s.active&&s.done?{...s,done:s.done-1,progress:0}:s;
export function horizonElectricalFit(s:HorizonElectricalAssembly,id:string){const i=horizonElectricalFits.findIndex(f=>f.id===id);if(i<0)throw new RangeError('Unknown electrical fit '+id);return i<s.done?1:i===s.done&&s.active?s.progress:0;}
export function horizonElectricalPrepared(){return{done:horizonElectricalFits.length,active:false,progress:0};}
export type HorizonCircuitPose={assembly:HorizonElectricalAssembly;withdrawn?:string;withdrawal?:number};
const ease=(t:number)=>t*t*(3-2*t);
export function horizonWithdrawal(p:HorizonCircuitPose,id:string){const value=p.withdrawn===id?(p.withdrawal??25):25*(1-ease(horizonElectricalFit(p.assembly,id)));if(!Number.isFinite(value)||value<0||value>25)throw new RangeError('Connector withdrawal0…25mm');return value;}
const v=(p:P)=>new Vector3(...p);
export function horizonJumperEnds(w:HorizonWire,p:HorizonCircuitPose){return(['from','to']as const).map(end=>v(w[end]).add(new Vector3(0,5+horizonWithdrawal(p,'horizon-wire-'+w.id+'-'+end),0)))as[Vector3,Vector3];}
function lengthFit(make:(height:number)=>Curve<Vector3>,length:number,low=0,high=500){if(make(low).getLength()>length||make(high).getLength()<length)throw new RangeError('Prepared lead cannot reach its fixed illustrated length');for(let i=0;i<28;i++){const m=(low+high)/2;if(make(m).getLength()<length)low=m;else high=m;}return make((low+high)/2);}
export function horizonJumperCurve(w:HorizonWire,p:HorizonCircuitPose){const[a,b]=horizonJumperEnds(w,p);return lengthFit(h=>{const c=new CubicBezierCurve3(a,a.clone().add(new Vector3(0,h,0)),b.clone().add(new Vector3(0,h,0)),b);c.arcLengthDivisions=200;return c;},w.length);}
export const horizonSensorLeads=[{id:'horizon-sensor-positive',lane:-1,color:'#c7555b',column:1,label:'Red sensor supply lead',connection:'First sensor leg → A2. B2 carries USB-fed Uno 5V onto this strip.'},{id:'horizon-sensor-signal',lane:1,color:'#598cbe',column:7,label:'Blue sensor output lead',connection:'Second sensor leg → A8. B8 goes to A0 and E8 goes through10kΩ to ground.'}]as const;
export function horizonSensorRoute(lead:typeof horizonSensorLeads[number],heading:number,p:HorizonCircuitPose){const world=(a:P)=>v(horizonYawPoint(a,heading)),z=13.5+lead.lane,start=world([lead.lane*1.2,66.5,17]),end=v(horizonBreadHole(lead.column,-1,0)).add(new Vector3(0,5+horizonWithdrawal(p,lead.id),0)),out=world([40,66.5,z]),prefix=new CubicBezierCurve3(start,world([lead.lane*1.2,66.5,14]),world([20,66.5,z]),out);prefix.arcLengthDivisions=160;const remaining=220-prefix.getLength(),service=lengthFit(h=>{const c=new CubicBezierCurve3(out,world([70,66.5,z]),new Vector3(end.x,h,end.z),end);c.arcLengthDivisions=240;return c;},remaining,100,500),curve=new CurvePath<Vector3>();curve.add(prefix);curve.add(service);return{curve,start,end,length:220};}
export function horizonServoPlug(p:HorizonCircuitPose):P{return[-115,30.5+horizonWithdrawal(p,'horizon-servo-plug'),-17];}
export function horizonServoLead(lane:-1|0|1,p:HorizonCircuitPose){const q=horizonServoPlug(p),end=new Vector3(q[0]+lane*2.54,q[1],q[2]),start=new Vector3(19,14,lane*.95);return lengthFit(h=>{const c=new CatmullRomCurve3([start,new Vector3(35,14,lane*.95),new Vector3(55,14,-50+lane*.95),new Vector3(-65,8,-65+lane*.95),new Vector3(end.x,45+h,-60+lane*.95),end.clone().add(new Vector3(0,12,0)),end],false,'centripetal');c.arcLengthDivisions=300;return c;},360,0,200);}
/** Readiness is conservative: every relevant connector must finish seating.
 * An open ADC input is explicitly invalid, rather than a fabricated light count. */
export function horizonCircuit(p:HorizonCircuitPose,usb:boolean,supply:boolean){const fitted=(id:string)=>horizonElectricalFit(p.assembly,id)===1&&horizonWithdrawal(p,id)===0,wire=(id:string)=>(['from','to']as const).every(e=>fitted('horizon-wire-'+id+'-'+e)),logic=usb&&fitted('horizon-uno-board'),sensorReady=logic&&fitted('horizon-mini-board')&&fitted('horizon-divider')&&fitted('horizon-sensor-positive')&&fitted('horizon-sensor-signal')&&wire('sensor-5v')&&wire('sensor-a0')&&wire('divider-ground'),buttonReady=logic&&fitted('horizon-scan-switch')&&wire('scan-input')&&wire('scan-ground')&&wire('divider-ground'),servoReady=logic&&supply&&fitted('horizon-servo-source')&&fitted('horizon-servo-plug')&&wire('servo-command')&&wire('servo-reference');return{logic,sensorReady,buttonReady,servoReady,positiveRailsJoined:false as const};}
