import {CatmullRomCurve3,Vector3} from 'three';
import {unoR3HeaderPoint} from './bluetooth-car-layout';
import {bluetoothHeaderPoint} from './bluetooth-board-geometry';
import {classHole} from './classroom-circuit';
import type {HomeWire} from './bluetooth-home-workshop';
export type HomePoint=[number,number,number];
export const homePositions={house:[73,0,-57],uno:[-55,8,-20],radio:[-55,8,-100],breadboard:[70,3,-45],phone:[175,0,-35]} satisfies Record<string,HomePoint>;
const sum=(a:HomePoint,b:HomePoint):HomePoint=>a.map((v,i)=>v+b[i]) as HomePoint;
export const homeUnoPoint=(name:string):HomePoint=>sum(homePositions.uno,unoR3HeaderPoint(name).map(v=>v*50) as HomePoint);
export const homeRadioPoint=(name:string):HomePoint=>sum(homePositions.radio,bluetoothHeaderPoint('bluefruit',name).map(v=>v/.03) as HomePoint);
export const homeHole=(name:string):HomePoint=>{const m=/^([A-J])(\d+)$/.exec(name);if(!m)throw new RangeError('Unknown home breadboard socket');const row='ABCDEFGHIJ'.indexOf(m[1]);return sum(homePositions.breadboard,classHole(+m[2]-1,row<5?-1:1,row%5));};
export const homeGround=(slot:number):HomePoint=>sum(homePositions.breadboard,[-35.56+(slot+Math.floor(slot/5))*2.54,10,24]);
export const homeLampSpecs=[{id:'room',resistor:['A5','A9'],anode:'E13',cathode:'E14',feed:'B5',link:['C9','B13'],back:'B14',rail:8},{id:'porch',resistor:['A17','A21'],anode:'E25',cathode:'E26',feed:'B17',link:['C21','B25'],back:'B26',rail:20}] as const;
export const homeUsedTies=[5,9,13,14,17,21,25,26].map(c=>({column:c-1,bank:-1 as const}));
export interface HomeLead {id:HomeWire;label:string;from:HomePoint;to:HomePoint;color:string;explanation:string;lane:number}
export const homeLeads:HomeLead[]=[
 {id:'vin',label:'5 V to VIN',from:homeUnoPoint('5V'),to:homeRadioPoint('VIN'),color:'#ce586a',explanation:'USB-powered Uno 5 V supplies the breakout VIN regulator input.',lane:-138},
 {id:'ground',label:'GND to GND',from:homeUnoPoint('GND-P1'),to:homeRadioPoint('GND'),color:'#343d51',explanation:'Uno and radio share the voltage reference.',lane:-132},
 {id:'txo',label:'TXO to D2',from:homeRadioPoint('TXO'),to:homeUnoPoint('D2'),color:'#caa44f',explanation:'Radio command output enters Uno SoftwareSerial receive D2 at 9600 baud.',lane:-126},
 {id:'rxi',label:'D3 to RXI',from:homeUnoPoint('D3'),to:homeRadioPoint('RXI'),color:'#638ec9',explanation:'Uno replies leave D3 and enter the breakout level-shifted RXI input.',lane:-120},
 {id:'cts',label:'D4 to CTS',from:homeUnoPoint('D4'),to:homeRadioPoint('CTS'),color:'#9c76bc',explanation:'D4 HIGH holds incoming radio output while a reply is sent; LOW releases it.',lane:-114},
 {id:'rts',label:'RTS to D5',from:homeRadioPoint('RTS'),to:homeUnoPoint('D5'),color:'#67a28f',explanation:'Uno waits while radio RTS is HIGH. LOW permits the next reply byte.',lane:-108},
 ...homeLampSpecs.flatMap((lamp,i):HomeLead[]=>[
 {id:(lamp.id+'-feed') as HomeWire,label:`D${6+i} to ${lamp.feed}`,from:homeUnoPoint('D'+(6+i)),to:homeHole(lamp.feed),color:i?'#ce975f':'#b89b4c',explanation:`D${6+i} drives only the ${lamp.id} circuit through its own 220 ohm resistor.`,lane:35+i*8},
 {id:(lamp.id+'-link') as HomeWire,label:lamp.link.join(' to '),from:homeHole(lamp.link[0]),to:homeHole(lamp.link[1]),color:i?'#cd8c59':'#d3b651',explanation:`The resistor output strip connects to the ${lamp.id} LED anode strip.`,lane:-83-i*5},
 {id:(lamp.id+'-return') as HomeWire,label:lamp.back+' to GND bus',from:homeHole(lamp.back),to:homeGround(lamp.rail),color:'#424b60',explanation:`The ${lamp.id} cathode returns to the common ground rail, completing its series path.`,lane:10+i*6}]),
 {id:'ground-bus',label:'Uno GND to front GND rail',from:homeUnoPoint('GND-D'),to:homeGround(0),color:'#343d51',explanation:'The front ground bus joins both LED returns to Uno GND. Other rails are unused.',lane:53}
];
/** Separate routing lanes and lifted tips keep installation motion visible.
 * The curve is authored teaching-wire routing, not a wire-flex physics solver. */
export function homeLeadCurve(lead:HomeLead,seat:number){
 const lift=26*(1-Math.max(0,Math.min(1,seat))),a=lead.from,b=lead.to,height=25+homeLeads.findIndex(l=>l.id===lead.id)*2.5;
 return new CatmullRomCurve3([new Vector3(a[0],a[1]+lift,a[2]),new Vector3(a[0],height+lift,a[2]),new Vector3(a[0]+(b[0]-a[0])*.3,height+lift,lead.lane),new Vector3(a[0]+(b[0]-a[0])*.7,height+lift,lead.lane),new Vector3(b[0],height+lift,b[2]),new Vector3(b[0],b[1]+lift,b[2])],false,'centripetal');
}
