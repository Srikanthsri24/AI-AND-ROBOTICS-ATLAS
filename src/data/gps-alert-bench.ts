import uno from './uno-r3-board-layout.json';
import gps from './gps-alert-board-layout.json';
import {carMiniHole} from './bluetooth-mini-breadboard';
export type GpsPoint=[number,number,number];
export const gpsBench={uno:[-215,30,-100],gps:[-125,30,-90],breadboard:[-165,15,0]} satisfies Record<string,GpsPoint>;
export const gpsUnoMounts=uno.holes.map(p=>[gpsBench.uno[0]+Number(p.x)-34.29,gpsBench.uno[2]+26.67-Number(p.y)] as const);
export function gpsUnoContact(name:string):GpsPoint{const p=uno.headers.find(p=>p.name===name);if(!p)throw new RangeError('Unknown Uno contact '+name);return [gpsBench.uno[0]+p.x-34.29,gpsBench.uno[1]+9.3,gpsBench.uno[2]+26.67-p.y];}
export function gpsModuleContact(net:string):GpsPoint{const pin=gps.header[net as keyof typeof gps.header];if(!pin)throw new RangeError('Unknown GPS contact '+net);const p=gps.packages['microbuilder:1X09_ROUND_70'].pad.find(p=>p.name===pin)!;return [gpsBench.gps[0]-p.x,gpsBench.gps[1]+7,gpsBench.gps[2]+17.145-2.032];}
export function gpsBreadContact(column:number,bank:-1|1,row:number):GpsPoint{const p=carMiniHole(column,bank,row);return [gpsBench.breadboard[0]+p[0]*50,gpsBench.breadboard[1]+p[1]*50,gpsBench.breadboard[2]+p[2]*50];}
export type GpsWire={id:string;label:string;color:string;from:GpsPoint;to:GpsPoint;femaleEnd:boolean;description:string;connection:string};
export const gpsWires:GpsWire[]=[
 {id:'gps-wire-vin',label:'5 V → GPS VIN',color:'#d24858',from:gpsUnoContact('5V'),to:gpsModuleContact('VIN'),femaleEnd:true,description:'Supplies the GPS carrier regulator from the USB-powered Uno.',connection:'Uno 5 V to GPS VIN, not the GPS 3.3V output.'},
 {id:'gps-wire-ground',label:'GND → GPS GND',color:'#343d50',from:gpsUnoContact('GND-P1'),to:gpsModuleContact('GND'),femaleEnd:true,description:'Completes GPS power and establishes the UART voltage reference.',connection:'Uno power-header GND to GPS GND.'},
 {id:'gps-wire-tx',label:'GPS TX → D8',color:'#3d9eab',from:gpsUnoContact('D8'),to:gpsModuleContact('TX'),femaleEnd:true,description:'Carries location sentences from the receiver to the Uno.',connection:'The GPS transmit output connects to the sketch’s SoftwareSerial receive input D8.'},
 {id:'gps-wire-rx',label:'D7 → GPS RX',color:'#ad78cf',from:gpsUnoContact('D7'),to:gpsModuleContact('RX'),femaleEnd:true,description:'Carries startup configuration commands toward the GPS receiver.',connection:'Uno SoftwareSerial transmit D7 connects to GPS RX.'},
 {id:'gps-wire-button',label:'D2 → button signal',color:'#d6ac39',from:gpsUnoContact('D2'),to:gpsBreadContact(3,-1,1),femaleEnd:false,description:'The internal pull-up normally keeps this input HIGH. Pressing the button pulls it LOW.',connection:'Uno D2 to breadboard B4, rear bank. The two button banks connect only while pressed.'},
 {id:'gps-wire-button-ground',label:'Button return → GND',color:'#566076',from:gpsUnoContact('GND-P2'),to:gpsBreadContact(3,1,3),femaleEnd:false,description:'Provides the active-low button return path.',connection:'Breadboard I4 on the opposite button bank to a separate Uno ground socket.'},
 {id:'gps-wire-led',label:'D6 → 220 Ω → LED',color:'#d77b43',from:gpsUnoContact('D6'),to:gpsBreadContact(11,-1,1),femaleEnd:false,description:'Carries the alert output into the series resistor before reaching the LED anode.',connection:'Uno D6 to breadboard B12, rear bank. The resistor bridges this to column 12 front bank.'},
 {id:'gps-wire-led-ground',label:'LED cathode → GND',color:'#69748a',from:gpsUnoContact('GND-D'),to:gpsBreadContact(12,1,0),femaleEnd:false,description:'Completes the separate red alert LED circuit.',connection:'Breadboard F13 shares the LED cathode strip and returns to Uno GND.'},
];
