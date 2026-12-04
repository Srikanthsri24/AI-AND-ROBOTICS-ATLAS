import uno from './uno-r3-board-layout.json';
import {solarInaHeader,solarInaPads,solarInaPoint,solarInaClamp} from './solar-meter-board';
import {solarBench,solarLoadHole,type SolarPoint as Point} from './solar-meter-workbench';
import type {SolarLoad} from './solar-meter';
export type SolarWireId='panel-positive'|'panel-return'|'load-feed'|'load-return'|'logic-vcc'|'logic-reference'|'sensor-reference'|'sda'|'scl';
export type SolarWirePort={id:string;node:string;kind:'male'|'female'|'bare'|'fixed';at:Point;axis:Point};
export type SolarWire={id:SolarWireId;label:string;color:string;from:SolarWirePort;to:SolarWirePort;why:string};
function unoPort(name:string):SolarWirePort{const p=uno.headers.find(p=>p.name===name);if(!p)throw new RangeError('Unknown Uno contact '+name);return{id:'solar-uno-socket-'+name,node:'uno:'+name,kind:'male',at:[solarBench.uno[0]+p.x-34.29,solarBench.uno[1]+14.3,solarBench.uno[2]+26.67-p.y],axis:[0,1,0]};}
function inaPort(net:string):SolarWirePort{const p=solarInaHeader(net);return{id:'solar-ina-header-'+net,node:'ina:'+net,kind:'female',at:[solarBench.ina[0]+p[0],solarBench.ina[1]+p[1]+3.2,solarBench.ina[2]+p[2]],axis:[0,1,0]};}
function bread(column:number,row:number):SolarWirePort{return{id:`solar-bread-${column+1}${'ABCDE'[row]}`,node:'strip:'+(column+1),kind:'male',at:solarLoadHole(column,row,-1,15),axis:[0,1,0]};}
function terminal(positive:boolean):SolarWirePort{const pad=solarInaPads.find(p=>p.element==='J1'&&p.pad===(positive?'2':'1'))!,p=solarInaPoint(pad.x,pad.y);return{id:'solar-ina-terminal-'+(positive?'VIN+':'VIN-'),node:'ina:'+(positive?'VIN+':'VIN-'),kind:'bare',at:[solarBench.ina[0]+p[0],solarBench.ina[1]+p[1]+solarInaClamp.coreHeight,solarBench.ina[2]+p[2]-5],axis:[0,0,-1]};}
const adapter=(positive:boolean):SolarWirePort=>({id:'solar-adapter-'+(positive?'positive':'return'),node:'adapter:'+(positive?'+':'-'),kind:'fixed',at:[solarBench.adapter[0]+24,solarBench.adapter[1]+(positive?1.1:-1.1),solarBench.adapter[2]],axis:[0,0,0]});
/** Position of the lifted return contact between real 11A and 15A holes.
 * Intermediate positions are disconnected, not fictional fractional holes. */
export function solarLoadReturnPort(contact:number):SolarWirePort{if(!Number.isFinite(contact)||contact<0||contact>1)throw new RangeError('Use 0–1 return contact travel');const a=bread(10,0),b=bread(14,0);if(contact===0)return a;if(contact===1)return b;return{...a,id:'solar-load-return-free',node:'disconnected:load-return',at:a.at.map((n,i)=>n+(b.at[i]-n)*contact) as unknown as Point};}
/** Nine individually wired conductors. Breadboard columns here are electrical
 * five-contact strips; physical hole IDs remain distinct for each plug. */
export function solarMeterWires(load:SolarLoad=440):SolarWire[]{if(![0,440,660].includes(load))throw new RangeError('Choose 440 Ω, 660 Ω or open load');return[
 {id:'panel-positive',label:'Adapter positive → INA219 VIN+',color:'#c85559',from:adapter(true),to:terminal(true),why:'Feeds solar positive into the measuring shunt. It stays separate from Uno 5 V.'},
 {id:'panel-return',label:'Adapter negative → 17B',color:'#3c424d',from:adapter(false),to:bread(16,1),why:'Completes the solar return and establishes the panel-negative reference strip.'},
 {id:'load-feed',label:'INA219 VIN− → 3E',color:'#bd8850',from:terminal(false),to:bread(2,4),why:'Carries the measured output into R1. The adjacent strip is not electrically connected.'},
 {id:'load-return',label:load===660?'15A → 17D · 660 Ω':load===440?'11A → 17D · 440 Ω':'Return lead lifted · open load',color:'#566170',from:bread(load===660?14:10,0),to:bread(16,3),why:load===0?'The 11A plug is withdrawn. The open path delivers no load current even when the panel has voltage.':load===660?'Returns after R3, so all three 220 Ω resistors carry the same series current.':'Returns after R2. R3 has no completed return path and does not carry load current.'},
 {id:'logic-vcc',label:'Uno 5 V → sensor logic VIN/VCC',color:'#bf5c73',from:unoPort('5V'),to:inaPort('VCC'),why:'Supplies the sensor logic from USB-derived 5 V, not from the raw solar positive.'},
 {id:'logic-reference',label:'Uno GND → 17A',color:'#4e5262',from:unoPort('GND-P1'),to:bread(16,0),why:'Gives the Uno and solar return a common voltage reference.'},
 {id:'sensor-reference',label:'INA219 GND → 17E',color:'#6a6269',from:inaPort('GND'),to:bread(16,4),why:'References the sensor logic and bus-voltage measurement to panel negative.'},
 {id:'sda',label:'Uno A4 → INA219 SDA',color:'#5593bc',from:unoPort('A4'),to:inaPort('SDA'),why:'Carries the I²C requests and measured register values.'},
 {id:'scl',label:'Uno A5 → INA219 SCL',color:'#9b8b52',from:unoPort('A5'),to:inaPort('SCL'),why:'Carries the I²C clock pulses. SDA and SCL are different contacts.'},
];}
export function solarMeterNet(start:string,options:{load:SolarLoad;mated:boolean;loose?:readonly SolarWireId[]}){const links=solarMeterWires(options.load).filter(w=>!options.loose?.includes(w.id)&&!(w.id==='load-return'&&options.load===0)).map(w=>({a:w.from.node,b:w.to.node}));if(options.mated)links.push({a:'panel:+',b:'adapter:+'},{a:'panel:-',b:'adapter:-'});const seen=new Set([start]);let changed=true;while(changed){changed=false;for(const p of links){if(seen.has(p.a)&&!seen.has(p.b)){seen.add(p.b);changed=true;}if(seen.has(p.b)&&!seen.has(p.a)){seen.add(p.a);changed=true;}}}return seen;}
export function solarMeterWiringStatus(options:{load:SolarLoad;mated:boolean;usb:boolean;loose?:readonly SolarWireId[];resistors?:readonly[boolean,boolean,boolean]}){
 const net=(s:string)=>solarMeterNet(s,options),ground=net('panel:-'),logicGround=net('uno:GND-P1'),resistors=options.resistors??[true,true,true];
 const returned=options.load!==0&&net(options.load===660?'strip:15':'strip:11').has('strip:17'),chain=resistors[0]&&resistors[1]&&(options.load!==660||resistors[2]);
 const loop=net('panel:+').has('ina:VIN+')&&ground.has('strip:17')&&net('ina:VIN-').has('strip:3')&&returned&&chain;
 const sensorReachable=options.usb&&net('uno:5V').has('ina:VCC')&&logicGround.has('ina:GND')&&net('uno:A4').has('ina:SDA')&&net('uno:A5').has('ina:SCL');
 return{loadResistance:loop?options.load:null,sensorReachable,measurementReferenced:ground.has('ina:GND'),positiveSuppliesIsolated:!net('uno:5V').has('panel:+')};
}
