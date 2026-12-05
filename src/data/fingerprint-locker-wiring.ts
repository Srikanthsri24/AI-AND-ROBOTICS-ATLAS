import {Vector3} from 'three';
import {lockerUnoPoint,lockerBreadHole} from './fingerprint-locker-electronics';
import type {LockerPoint as P} from './fingerprint-locker-mechanics';
export type LockerWireId='logic-feed'|'ground-feed'|'common-reference'|'supply-positive'|'supply-return'|'reader-vcc'|'reader-ground'|'reader-tx'|'reader-rx'|'servo-vcc'|'servo-ground'|'servo-signal'|'contact-signal'|'contact-ground';
export type LockerPort={label:string;node:string;at:P;axis:P;kind:'male'|'female';overlap:number};
export type LockerWire={id:LockerWireId;label:string;color:string;from:LockerPort;to:LockerPort;why:string};
export type LockerWireMotion={from:number;to:number};
export type LockerWireMotions=Partial<Record<LockerWireId,LockerWireMotion>>;
export const lockerSupply={at:[285,0,100] as P,width:65,depth:55,height:36};
const bread=(col:number,bank:-1|1,row:number):LockerPort=>({label:`${col+1}${(bank<0?'ABCDE':'FGHIJ')[row]} distribution plug`,node:`strip:${col+1}:${bank}`,at:lockerBreadHole(col,bank,row,15),axis:[0,1,0],kind:'male',overlap:1});
const uno=(name:string):LockerPort=>({label:'Uno '+name+' plug',node:'uno:'+name,at:lockerUnoPoint(name,14.3),axis:[0,1,0],kind:'male',overlap:1.7});
const reader=(i:number,node:string):LockerPort=>({label:'Reader '+node+' extension pin',node:'reader:'+node,at:[150+i*2.54,1.27,112],axis:[0,0,1],kind:'male',overlap:1});
const servo=(i:number,node:string):LockerPort=>({label:'Servo '+node+' extension pin',node:'servo:'+node,at:[150+(i-1)*2.54,1.27,60],axis:[0,0,1],kind:'male',overlap:1});
const contact=(i:number):LockerPort=>({label:'Contact '+(i?'ground':'D4')+' extension socket',node:'contact:'+i,at:[137+i*2.54,1.27,97],axis:[0,0,1],kind:'female',overlap:4});
const supply=(i:number):LockerPort=>({label:'External '+(i?'return':'5 V')+' output plug',node:i?'supply:GND':'supply:5V',at:[285+(i?1.27:-1.27),12,132.5],axis:[0,0,1],kind:'male',overlap:2.5});
export const lockerWires:readonly LockerWire[]=[
 {id:'logic-feed',label:'Uno 5 V → scanner strip 1A',color:'#bd6575',from:uno('5V'),to:bread(0,-1,0),why:'1A shares the five-contact strip with the future reader feed at 1B. This USB-derived positive stays separate from the external servo positive.'},
 {id:'ground-feed',label:'Uno GND → logic return 5A',color:'#4d5765',from:uno('GND-P1'),to:bread(4,-1,0),why:'5A–5E form the logic reference strip for the reader, reed contact and common-reference link.'},
 {id:'common-reference',label:'Logic ground 5E → servo return 5J',color:'#796a8a',from:bread(4,-1,4),to:bread(4,1,4),why:'Joins the independent source return to the Uno reference, so D9 has a defined voltage at the servo. It does not connect the two positive supplies.'},
 {id:'supply-positive',label:'Independent 5 V → servo strip 1F',color:'#b85d6a',from:supply(0),to:bread(0,1,0),why:'The prepared isolated regulated 5 V output powers only the servo positive strip. Uno 5 V and VIN remain outside this motor supply path.'},
 {id:'supply-return',label:'Independent return → servo strip 5G',color:'#52545c',from:supply(1),to:bread(4,1,1),why:'Returns servo current to its own source. The separate 5J–5E reference link connects the signal grounds without putting servo current through the Uno 5 V feed.'},
 {id:'reader-vcc',label:'Reader 5 V → logic strip 1B',color:'#c76a78',from:reader(0,'VCC'),to:bread(0,-1,1),why:'The prepared older-reader adapter receives USB-derived logic 5 V through 1A–1B, not the servo supply strip.'},
 {id:'reader-ground',label:'Reader GND → logic strip 5B',color:'#4a535f',from:reader(1,'GND'),to:bread(4,-1,1),why:'Joins the reader return to Uno GND through 5B–5A, completing its power and UART reference.'},
 {id:'reader-tx',label:'Reader TX → Uno D2 RX',color:'#69a38e',from:reader(2,'TX'),to:uno('D2'),why:'Crosses the reader transmitter to SoftwareSerial receive on D2, at the sketch’s 57600 baud.'},
 {id:'reader-rx',label:'Reader RX ← Uno D3 TX',color:'#c3a25d',from:reader(3,'RX'),to:uno('D3'),why:'Crosses Uno D3 transmit to the prepared reader RX adapter; this is separate from USB diagnostics on D0/D1.'},
 {id:'servo-ground',label:'Servo brown → return strip 5F',color:'#70554e',from:servo(0,'GND'),to:bread(4,1,0),why:'Returns motor current through 5F–5G to the independent source. The common-reference link is separately required for D9 control.'},
 {id:'servo-vcc',label:'Servo red → independent strip 1G',color:'#c56572',from:servo(1,'VCC'),to:bread(0,1,1),why:'Receives independent regulated 5 V through 1G–1F. This red wire is not connected to Uno USB-derived 5 V.'},
 {id:'servo-signal',label:'Servo signal ← Uno D9',color:'#cba050',from:servo(2,'SIG'),to:uno('D9'),why:'Carries the positional command for the latch. Motor power and a common reference must also be present for controlled movement.'},
 {id:'contact-signal',label:'Door-contact signal → Uno D4',color:'#719b9b',from:contact(0),to:uno('D4'),why:'D4 INPUT_PULLUP reads LOW only when the physical magnet closes the reed and its return connection reaches Uno GND.'},
 {id:'contact-ground',label:'Door-contact return → logic strip 5C',color:'#8c8492',from:contact(1),to:bread(4,-1,2),why:'Completes the polarity-free reed switch return through 5C–5A to Uno GND. An absent return leaves D4 HIGH.'},
];
export const lockerDistributionWireIds:readonly LockerWireId[]=['logic-feed','ground-feed','common-reference','supply-positive','supply-return'];
export function lockerPortAt(port:LockerPort,travel=0){if(!Number.isFinite(travel)||travel<0||travel>12)throw new RangeError('Use 0–12 mm contact travel');return new Vector3(...port.at).addScaledVector(new Vector3(...port.axis),travel);}
export function lockerPortConducts(port:LockerPort,travel=0){lockerPortAt(port,travel);return travel<port.overlap-1e-9;}
export function lockerWireParts(ids:readonly LockerWireId[]){return lockerWires.filter(w=>ids.includes(w.id)).flatMap(w=>[{id:'locker-wire-'+w.id,label:w.label,does:'An insulated removable conductor joins the two named electrical nodes, with a fixed authored service length.',connects:w.why},...(['from','to'] as const).map(end=>({id:`locker-wire-${w.id}-${end}`,label:w[end].label,does:w[end].kind==='male'?'A metal male pin seats in the actual socket or distribution-board spring contact.':'A hollow receptacle and spring leaves seat over the factory contact pin.',connects:w.why}))]);}
export function lockerCircuit(options:{usb:boolean;supply:boolean;doorClosed:boolean;present?:readonly LockerWireId[];motions?:LockerWireMotions}){
 const edges=lockerWires.filter(w=>(options.present??lockerWires.map(w=>w.id)).includes(w.id)&&(['from','to'] as const).every(end=>lockerPortConducts(w[end],options.motions?.[w.id]?.[end]??0))).map(w=>[w.from.node,w.to.node]);if(options.doorClosed)edges.push(['contact:0','contact:1']);
 const net=(start:string)=>{const set=new Set([start]);for(let changed=true;changed;){changed=false;for(const[a,b] of edges){if(set.has(a)&&!set.has(b)){set.add(b);changed=true;}if(set.has(b)&&!set.has(a)){set.add(a);changed=true;}}}return set;},logic=net('uno:5V'),ground=net('uno:GND-P1'),positive=net('supply:5V'),negative=net('supply:GND'),isolated=!logic.has('supply:5V'),readerPowered=options.usb&&logic.has('reader:VCC')&&ground.has('reader:GND'),servoPowered=options.supply&&positive.has('servo:VCC')&&negative.has('servo:GND'),commonReference=ground.has('supply:GND');
 return{isolated,logicStripPowered:options.usb&&logic.has('strip:1:-1')&&ground.has('strip:5:-1'),servoStripPowered:options.supply&&positive.has('strip:1:1')&&negative.has('strip:5:1'),commonReference,readerPowered,readerReady:readerPowered&&net('uno:D2').has('reader:TX')&&net('uno:D3').has('reader:RX'),servoPowered,servoControllable:options.usb&&servoPowered&&commonReference&&net('uno:D9').has('servo:SIG'),doorLow:options.usb&&ground.has('uno:D4')};
}
