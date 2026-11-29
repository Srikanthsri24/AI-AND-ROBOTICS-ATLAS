import {CatmullRomCurve3,Vector3} from 'three';
import uno from './uno-r3-board-layout.json';import sensor from './classroom-air-board-layout.json';
import {carMiniHole} from './bluetooth-mini-breadboard';
import type {AirWorkshopInput} from './classroom-air-workshop';
export const airAssemblyCount=25;
export type AirPoint=[number,number,number];
export const airBench={uno:[-50,12,-5],sensor:[47,12,-8],board:[12,4,51],usbOffset:[165,-18,95]} as const;
const add=(a:readonly number[],b:readonly number[]):AirPoint=>a.map((v,i)=>v+b[i]) as AirPoint;
export function airUnoSocket(name:string):AirPoint{const pin=uno.headers.find(p=>p.name===name);if(!pin)throw Error('Unknown Uno socket '+name);return add(airBench.uno,[pin.x-34.29,9.3,26.67-pin.y]);}
export function airBoardSocket(column:number,bank:-1|1,row:number):AirPoint{return add(airBench.board,carMiniHole(column,bank,row).map(v=>v*50));}
export function airSensorPin(name:string):AirPoint{const signal=sensor.signals.find(s=>s.name===name),padName=signal?.contacts.find(c=>c.element==='JP3')?.pad,element=sensor.elements.find(e=>e.name==='JP3')!,pkg=sensor.packages['microbuilder:1X07_ROUND_70'],pad=pkg.pad.find(p=>p.name===padName);if(!pad)throw Error('Unknown sensor header net '+name);return add(airBench.sensor,[element.x+pad.x-17.78,7.11,25.4-element.y-pad.y]);}
export function airFit(step:number,progress:number){if(!Number.isInteger(step)||step<0||step>=airAssemblyCount||!Number.isFinite(progress)||progress<0||progress>airAssemblyCount)throw new RangeError('Invalid air-monitor fitting progress');return Math.max(0,Math.min(1,progress-step));}
const ease=(t:number)=>t*t*(3-2*t);
export const airMechanical=[
 {id:'air-uno-pcb',title:'Seat the Uno on its insulating supports',home:airBench.uno,stock:[-50,12,-36],why:'The supported board keeps its solder side clear of the work surface.',how:'Lift by the board edges, bring it over the four matching supports and lower it level. USB stays disconnected.'},
 {id:'air-pcb',title:'Seat the prepared particle-sensor module',home:airBench.sensor,stock:[62,12,-45],why:'The complete factory module needs space around its air openings and separate access to its carrier-board connections.',how:'Lift the module by its fixed housing and lower the carrier onto its support. The virtual internal inspection is separate from this assembly.'},
 {id:'air-breadboard',title:'Place the 170-contact connection board',home:airBench.board,stock:[30,4,87],why:'Each five-socket bank joins one component node. Opposite banks remain separate across the central gap.',how:'Place the board flat at the front of the bench, where the two LED circuits and their individual current-limiting resistors are visible.'},
 {id:'air-red-resistor',title:'Fit the red indicator’s 220 Ω resistor',home:[1.84,4,51],stock:[-65,1,75],why:'The resistor bridges the two separate banks in column 5 and limits current before it reaches the red LED.',how:'Place one prepared lead in column 5 on the rear bank and the other in column 5 on the front bank. Follow both metal leads down to separate sockets.'},
 {id:'air-red-led',title:'Fit the red LED with the correct polarity',home:[3.11,4,51],stock:[-48,1,75],why:'The anode shares the resistor output bank; the cathode occupies the next column for its separate ground return.',how:'Lower the prepared anode into column 5 and cathode into column 6, both on the front bank. Keep their leads separate.'},
 {id:'air-green-resistor',title:'Fit the green indicator’s 220 Ω resistor',home:[22.16,4,51],stock:[-65,1,98],why:'The second LED needs its own series resistor. Its resistor bridges the two banks in column 13.',how:'Insert the two prepared leads in column 13, one on each side of the centre gap.'},
 {id:'air-green-led',title:'Fit the green LED with the correct polarity',home:[23.43,4,51],stock:[-48,1,98],why:'The green LED anode uses the resistor’s front-bank node. Its cathode uses the separate column 14 return.',how:'Lower the anode into column 13 and the cathode into column 14 on the front bank. The two LEDs are separate circuits.'},
] as const;
export function airMechanicalPose(index:number,progress:number):AirPoint{const part=airMechanical[index];if(!part)throw Error('Unknown air-monitor assembly part');const t=airFit(index,progress),high=60;
 if(t<.25)return[part.stock[0],part.stock[1]+(high-part.stock[1])*ease(t/.25),part.stock[2]];
 if(t<.7){const q=ease((t-.25)/.45);return[part.stock[0]+(part.home[0]-part.stock[0])*q,high,part.stock[2]+(part.home[2]-part.stock[2])*q];}
 return[part.home[0],high+(part.home[1]-high)*ease((t-.7)/.3),part.home[2]];
}
type Lead={id:string;color:string;from:string;to:string;start:AirPoint;end:AirPoint;femaleEnd:boolean;via:readonly[readonly[number,number],readonly[number,number]]};
export const airLeads:readonly Lead[]=[
 {id:'vin',color:'#cd5158',from:'Uno 5V',to:'Sensor VIN',start:airUnoSocket('5V'),end:airSensorPin('VCC'),femaleEnd:true,via:[[-35,26],[30,27]]},
 {id:'sensor-ground',color:'#303742',from:'Uno GND-P1',to:'Sensor GND',start:airUnoSocket('GND-P1'),end:airSensorPin('GND'),femaleEnd:true,via:[[-32,30],[34,31]]},
 {id:'sda',color:'#49a2af',from:'Uno A4 / SDA',to:'Sensor SDA',start:airUnoSocket('A4'),end:airSensorPin('SDA'),femaleEnd:true,via:[[-10,24],[40,25]]},
 {id:'scl',color:'#d3ae48',from:'Uno A5 / SCL',to:'Sensor SCL',start:airUnoSocket('A5'),end:airSensorPin('SCL'),femaleEnd:true,via:[[-6,34],[38,35]]},
 {id:'red-signal',color:'#b86b55',from:'Uno D6',to:'Red resistor input · column 5 rear',start:airUnoSocket('D6'),end:airBoardSocket(4,-1,0),femaleEnd:false,via:[[-92,-43],[-92,29]]},
 {id:'green-signal',color:'#5ca875',from:'Uno D7',to:'Green resistor input · column 13 rear',start:airUnoSocket('D7'),end:airBoardSocket(12,-1,0),femaleEnd:false,via:[[-96,-47],[-96,32]]},
 {id:'red-ground',color:'#40454c',from:'Uno GND-P2',to:'Red cathode return · column 6 front',start:airUnoSocket('GND-P2'),end:airBoardSocket(5,1,0),femaleEnd:false,via:[[-28,34],[-6,42]]},
 {id:'green-ground',color:'#5a5c69',from:'Uno GND-D',to:'Green cathode return · column 14 front',start:airUnoSocket('GND-D'),end:airBoardSocket(13,1,0),femaleEnd:false,via:[[-100,-51],[-100,36]]},
];
export function airLeadEndpoints(index:number,progress:number){const lead=airLeads[index];if(!lead)throw Error('Unknown air-monitor wire');return{start:add(lead.start,[0,12*(1-airFit(7+index*2,progress)),0]),end:add(lead.end,[0,12*(1-airFit(8+index*2,progress)),0])};}
function routed(lead:Lead,start:AirPoint,end:AirPoint,height:number){const from=add(start,[0,4.2,0]),to=add(end,[0,lead.femaleEnd?5.5:4.2,0]);const curve=new CatmullRomCurve3([new Vector3(...from),new Vector3(...add(from,[0,3,0])),...lead.via.map(([x,z])=>new Vector3(x,height,z)),new Vector3(...add(to,[0,3,0])),new Vector3(...to)],false,'centripetal');curve.arcLengthDivisions=160;return curve;}
const cutLengths=airLeads.map((lead,index)=>{const held=airLeadEndpoints(index,0),low=Math.max(held.start[1]+4.2,held.end[1]+(lead.femaleEnd?5.5:4.2))+6;return routed(lead,held.start,held.end,low).getLength()+15;});
export function airLeadCurve(index:number,progress:number){const lead=airLeads[index],ends=airLeadEndpoints(index,progress);let low=Math.max(ends.start[1]+4.2,ends.end[1]+(lead.femaleEnd?5.5:4.2))+3,high=180;const length=cutLengths[index];if(routed(lead,ends.start,ends.end,low).getLength()>length)throw Error('Wire cannot retain its prepared cut length');for(let n=0;n<30;n++){const mid=(low+high)/2;if(routed(lead,ends.start,ends.end,mid).getLength()<length)low=mid;else high=mid;}return{curve:routed(lead,ends.start,ends.end,(low+high)/2),length};}
export function airBenchInput(progress:number,sourceOn:boolean,programLoaded:boolean,roomFrame:number|null):AirWorkshopInput{const complete=(step:number)=>airFit(step,progress)===1,wire=(index:number)=>complete(7+index*2)&&complete(8+index*2),uno=complete(0),board=complete(2);return{usbOn:sourceOn&&uno&&complete(23)&&complete(24),programLoaded,sensorConnected:complete(1)&&[0,1,2,3].every(wire),roomFrame,redCircuit:uno&&board&&complete(3)&&complete(4)&&wire(4)&&wire(6),greenCircuit:uno&&board&&complete(5)&&complete(6)&&wire(5)&&wire(7)};}
export function airSensorPowered(progress:number,sourceOn:boolean){const input=airBenchInput(progress,sourceOn,false,null);return input.usbOn&&airFit(1,progress)===1&&[0,1].every(index=>airFit(7+index*2,progress)===1&&airFit(8+index*2,progress)===1);}
