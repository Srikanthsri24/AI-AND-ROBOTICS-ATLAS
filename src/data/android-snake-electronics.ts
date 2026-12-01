import {snakePowerClampJacket} from './android-snake-power';
export {snakeBusPositions} from './android-snake-power';
import uno from './uno-r3-board-layout.json';
import {bluetoothHeaderPoint,bluetoothBoardScale,bluetoothBoardLayouts} from './bluetooth-board-geometry';
import {snakeHarnessBenchEnd} from './android-snake-harness';
export type SnakeElectricalPoint=readonly[number,number,number];
export const snakeElectronicsPlacement={uno:[-65,12,-110],radio:[-65,12,-170]} as const;
export function snakeUnoContact(name:string):SnakeElectricalPoint{
 const pin=uno.headers.find(p=>p.name===name);if(!pin)throw new RangeError('Unknown Uno contact '+name);
 const at=snakeElectronicsPlacement.uno;return [at[0]+pin.x-34.29,at[1]+9.3,at[2]+26.67-pin.y];
}
export function snakeRadioContact(name:string):SnakeElectricalPoint{
 const point=bluetoothHeaderPoint('bluefruit',name),at=snakeElectronicsPlacement.radio;
 return [at[0]+point[0]/bluetoothBoardScale,at[1]+point[1]/bluetoothBoardScale,at[2]+point[2]/bluetoothBoardScale];
}
export const snakeSignalPins=['D5','D6','D9'] as const;
export const snakeElectricalConnections=[
 {id:'radio-vin',from:'uno:5V',to:'radio:VIN',net:'logic-5v'},
 {id:'radio-ground',from:'uno:GND-P1',to:'radio:GND',net:'ground'},
 {id:'radio-cts',from:'radio:CTS',to:'uno:GND-D',net:'ground'},
 {id:'radio-uart',from:'radio:TXO',to:'uno:D2',net:'uart-rx'},
 {id:'ground-reference',from:'uno:GND-P2',to:'bus:ground',net:'ground'},
 {id:'ground-feed',from:'supply:negative',to:'bus:ground',net:'ground'},
 {id:'power-feed',from:'supply:positive',to:'bus:power',net:'servo-5v'},
 ...[0,1,2].flatMap(joint=>[
  {id:`signal-${joint}`,from:`uno:${snakeSignalPins[joint]}`,to:`port:${joint}:signal`,net:`joint-${joint}`},
  {id:`power-${joint}`,from:'bus:power',to:`port:${joint}:power`,net:'servo-5v'},
  {id:`ground-${joint}`,from:'bus:ground',to:`port:${joint}:ground`,net:'ground'},
 ]),
];
export function snakeServoPortContact(joint:number,channel:number):SnakeElectricalPoint{
 const p=snakeHarnessBenchEnd(joint,channel);return [p.x,24,p.z];
}
// Source-CAD aliases include both Uno power grounds and the duplicated I²C contacts.
export const snakeBoardInternalConnections=uno.headers.flatMap((pin,index)=>pin.net?uno.headers.slice(index+1).filter(other=>other.net===pin.net).map(other=>({from:`uno:${pin.name}`,to:`uno:${other.name}`})):[]);
/** Graph of authored wires plus board-internal contact aliases. */
export function snakeConnectedContacts(start:string){
 const seen=new Set([start]);let changed=true;
 while(changed){changed=false;for(const wire of [...snakeElectricalConnections,...snakeBoardInternalConnections]){if(seen.has(wire.from)&&!seen.has(wire.to)){seen.add(wire.to);changed=true;}if(seen.has(wire.to)&&!seen.has(wire.from)){seen.add(wire.from);changed=true;}}}
 return seen;
}

export const snakeBoardMounts=[
 ...uno.holes.map((hole,index)=>({id:`uno-mount-${index}`,board:'uno',at:[placementPoint('uno',0)+Number(hole.x)-34.29,11.2,placementPoint('uno',2)+26.67-Number(hole.y)] as SnakeElectricalPoint})),
 ...bluetoothBoardLayouts.bluefruit.elements.filter(element=>element.package.startsWith('MOUNTING')).map((element,index)=>({id:`radio-mount-${index}`,board:'radio',at:[placementPoint('radio',0)+Number(element.x)-10.668,11.2,placementPoint('radio',2)+15.875-Number(element.y)] as SnakeElectricalPoint})),
];
function placementPoint(board:'uno'|'radio',axis:0|2){return snakeElectronicsPlacement[board][axis];}
export type SnakeLogicLead={id:string;label:string;color:string;from:SnakeElectricalPoint;to:SnakeElectricalPoint;points:SnakeElectricalPoint[];connection:string;};
const raised=(point:SnakeElectricalPoint,height:number):SnakeElectricalPoint=>[point[0],point[1]+height,point[2]];
const unoJacket=(name:string)=>raised(snakeUnoContact(name),5);
const radioJacket=(name:string)=>raised(snakeRadioContact(name),3.2);
export const snakeLogicLeads:SnakeLogicLead[]=[
 ...snakeSignalPins.map((pin,joint):SnakeLogicLead=>{
  const from=unoJacket(pin),port=snakeServoPortContact(joint,2),to:SnakeElectricalPoint=[port[0],14,port[2]];
  return {id:`signal-${joint}`,label:`${pin} → joint ${joint+1} signal`,color:'#e8a138',from,to,points:[from,raised(from,12),[-25,35+joint*3,-145-joint*5],[port[0],18+joint*3,-150-joint*5],[port[0],16,-120],to],connection:`Uno ${pin} controls only joint ${joint+1}. The orange service conductor continues from this port to its servo.`};
 }),
 {id:'radio-vin',label:'Uno 5 V → Bluefruit VIN',color:'#cd4d60',from:unoJacket('5V'),to:radioJacket('VIN'),points:[unoJacket('5V'),[-101,35,-85],[-107,35,-153],raised(radioJacket('VIN'),5),radioJacket('VIN')],connection:'Powers the radio regulator from the logic rail. Servo motor current stays on the independent supply.'},
 {id:'radio-ground',label:'Uno GND → Bluefruit GND',color:'#505363',from:unoJacket('GND-P1'),to:radioJacket('GND'),points:[unoJacket('GND-P1'),[-96,39,-89],[-101,39,-159],raised(radioJacket('GND'),7),radioJacket('GND')],connection:'The breakout and Uno share a logic reference through GND-P1.'},
 {id:'radio-cts',label:'Bluefruit CTS → Uno GND',color:'#697184',from:radioJacket('CTS'),to:unoJacket('GND-D'),points:[radioJacket('CTS'),raised(radioJacket('CTS'),9),raised(unoJacket('GND-D'),9),unoJacket('GND-D')],connection:'This jumper keeps CTS low through the Uno digital-bank GND socket. That socket shares the PCB ground reference; each used pin has only one plug.'},
 {id:'radio-uart',label:'Bluefruit TXO → Uno D2',color:'#5eaae0',from:radioJacket('TXO'),to:unoJacket('D2'),points:[radioJacket('TXO'),raised(radioJacket('TXO'),13),raised(unoJacket('D2'),10),unoJacket('D2')],connection:'One-way 9600-baud UART delivers uppercase W, L, R or S to SoftwareSerial RX on D2. D3 stays unwired.'},
 {id:'ground-reference',label:'Uno GND → servo ground bus',color:'#635245',from:unoJacket('GND-P2'),to:snakePowerClampJacket('reference'),points:[unoJacket('GND-P2'),[-24,33,-86],[-18,25,-118],[14,25,-140],[14,25,-156],[10,10.2,-150],snakePowerClampJacket('reference')],connection:'Connects GND-P2 to the external negative distribution bus. It does not join the two positive supplies.'},
];
