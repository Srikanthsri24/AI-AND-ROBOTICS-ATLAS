import {Vector3,Quaternion,CubicBezierCurve3} from 'three';
import {trackerShtPads,trackerShtPoint,trackerShtParts} from './solar-tracker-sht31';
import {trackerUnoSocket} from './solar-tracker-uno';
import {trackerDividerOrigin,trackerDividerHole,trackerDividerRail} from './solar-tracker-divider';
import {trackerLogicWires,trackerLogicContact,trackerLogicPorts,type TrackerLogicMotion} from './solar-tracker-logic-wiring';
export const trackerWeatherAt:[number,number,number]=[170,8.8,50];
export const trackerWeatherRotation=Math.PI;
export const trackerWeatherGroundSlot=21;
export function trackerWeatherWorld(local:readonly[number,number,number]){return new Vector3(...local).applyAxisAngle(new Vector3(0,1,0),trackerWeatherRotation).add(new Vector3(...trackerWeatherAt));}
export const trackerWeatherMounts=trackerShtPads.filter(p=>p.element!=='JP1').map(p=>trackerWeatherWorld(trackerShtPoint(p.x,p.y,0)).toArray());
export const trackerWeatherWires=[
 {key:'VIN',pad:'1',source:'D1',sourceLabel:'Breadboard D1',kind:'board' as const,length:200,color:'#d2635b'},
 {key:'GND',pad:'2',source:'return rail 22',sourceLabel:'GND rail · hole 22',kind:'rail' as const,length:100,color:'#374151'},
 {key:'SDA',pad:'4',source:'A4',sourceLabel:'Uno A4',kind:'uno' as const,length:150,color:'#70b8af'},
 {key:'SCL',pad:'3',source:'A5',sourceLabel:'Uno A5',kind:'uno' as const,length:150,color:'#d9bd6d'},
];
export type TrackerWeatherMotion={source:number;weather:number};
export function trackerWeatherPorts(key:string,m:TrackerWeatherMotion={source:0,weather:0}){const wire=trackerWeatherWires.find(w=>w.key===key);if(!wire||[m.source,m.weather].some(n=>!Number.isFinite(n)||n<0||n>6))throw new RangeError('Unknown weather lead or insertion pose');const pad=trackerShtPads.find(p=>p.element==='JP1'&&p.pad===wire.pad)!;let source:Vector3;if(wire.kind==='uno'){const u=trackerUnoSocket(wire.source);source=new Vector3(u[0],u[1]+5+m.source,u[2]);}else{const b=wire.kind==='rail'?trackerDividerRail(trackerWeatherGroundSlot):trackerDividerHole(wire.source);source=new Vector3(b[0]+trackerDividerOrigin[0],15+m.source,b[2]+trackerDividerOrigin[2]);}return{wire,source,weather:trackerWeatherWorld(trackerShtPoint(pad.x,pad.y,9.3+m.weather)),weatherQuaternion:new Quaternion().setFromAxisAngle(new Vector3(0,1,0),Math.PI)};}
export function trackerWeatherCurve(key:string,m:TrackerWeatherMotion={source:0,weather:0}){const p=trackerWeatherPorts(key,m),make=(h:number)=>{const c=new CubicBezierCurve3(p.source,p.source.clone().add(new Vector3(0,h,0)),p.weather.clone().add(new Vector3(0,h,0)),p.weather);c.arcLengthDivisions=512;return c;};if(p.source.distanceTo(p.weather)>p.wire.length)throw new RangeError('Prepared weather lead cannot reach');let low=0,high=200;for(let i=0;i<28;i++){const h=(low+high)/2;if(make(h).getLength()<p.wire.length)low=h;else high=h;}return make((low+high)/2);}
export function trackerWeatherContact(key:string,m:TrackerWeatherMotion){const p=trackerWeatherPorts(key,m);return m.source<(p.wire.kind==='uno'?1.7:2.5)-1e-9&&m.weather<3.7-1e-9;}
export function trackerWeatherCircuit(motions:Record<string,TrackerWeatherMotion>,logic:Record<string,TrackerLogicMotion>,usbPowered:boolean){const links=Object.fromEntries(trackerWeatherWires.map(w=>[w.key,trackerWeatherContact(w.key,motions[w.key])])),logicLinks=Object.fromEntries(trackerLogicWires.map(w=>{trackerLogicPorts(w.key,logic[w.key]);return[w.key,trackerLogicContact(logic[w.key])];})),powered=usbPowered&&logicLinks['5V']&&logicLinks.GND&&links.VIN&&links.GND,busConnected=links.SDA&&links.SCL;return{links,powered,busConnected,address:0x44,readyForProbe:powered&&busConnected};}
export const trackerWeatherFittingParts=[
 {id:'tracker-weather-supports',name:'Two insulating weather-board posts',why:'Two bored posts support the fixed SHT31 at its upper source-layout mounting holes. The lower holes stay open, keeping the header and the thermally isolated sensing island clear.'},
 {id:'tracker-weather-bolts',name:'Two M2 weather-board screws',why:'The two shafts pass through the real plated mounting holes and insulating support bores. Their heads retain the fixed board; no bar or tape covers the sensing filter or thermal slot.'},
 ...trackerWeatherWires.flatMap(w=>[{id:'tracker-weather-wire-'+w.key,name:w.key+' · '+w.length+' mm weather lead',why:`This separate fixed-length lead joins ${w.sourceLabel} to SHT31 ${w.key}. The fixed weather board measures air conditions independently of the moving light head; its wire does not steer a servo.`},{id:'tracker-weather-wire-'+w.key+'-source',name:w.key+' source plug · '+w.source,why:`The male tip enters ${w.sourceLabel} and its actual spring contact. ${w.key==='VIN'?'The D1 strip receives USB-fed sensor 5 V through the separate E1 controller feed.':w.key==='GND'?'This rail reaches Uno ground through the separate controller ground lead.':'This Uno contact carries one I²C bus signal, not a servo command.'}`},{id:'tracker-weather-wire-'+w.key+'-weather',name:'SHT31 '+w.key+' receptacle',why:`This hollow female receptacle seats over the actual square ${w.key} header pin. Its spring leaves need real pin overlap; withdrawing either end opens this lead. ADDR, RESET and ALERT remain externally unconnected.`}]),
];

const headerInstructions:Record<string,string>={
 'tracker-sht-header-1':'VIN receives its lead from Breadboard D1. This numbered strip already receives USB-fed sensor 5 V through the separate E1 controller feed. Keep external servo positive off this sensor supply.',
 'tracker-sht-header-2':'GND receives its return lead from hole 22 of the front ground rail. That rail reaches Uno GND through the separate controller return. Supply, ground and both bus leads must be connected for a successful probe.',
 'tracker-sht-header-3':'SCL receives the clock lead from Uno A5. This build leaves the duplicated Uno SCL socket unused. The clock coordinates weather transactions; it does not steer either servo.',
 'tracker-sht-header-4':'SDA receives the data lead from Uno A4. This build leaves the duplicated Uno SDA socket unused. Temperature and humidity share this bidirectional bus independently of light tracking.',
};
export const trackerWeatherParts=[...trackerWeatherFittingParts,...trackerShtParts.map(p=>({...p,why:headerInstructions[p.id]??p.why}))];
