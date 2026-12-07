import uno from './uno-r3-board-layout.json';
import{unoR3HeaderPoint}from'./bluetooth-car-layout';
import{solarInaHeader,solarInaMounts,solarInaPoint}from'./solar-meter-board';
import{fonaHeader,fonaMounts,fonaAt,type GsmPoint}from'./fona800-board';
export const gsmLayout={uno:[-65,10,-15],ina:[-3,10,18],fona:[66,14,-26],bread:[5,4,80],battery:[125,5,-32],antenna:[78,3,-87],supply:[-135,23,65],computer:[-135,5,-77],phone:[132,4,80]}satisfies Record<string,GsmPoint>;
const add=(a:GsmPoint,b:readonly number[]):GsmPoint=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
export const gsmUnoPin=(name:string)=>add(gsmLayout.uno,unoR3HeaderPoint(name).map(v=>v*50));
export const gsmInaPin=(name:string)=>add(gsmLayout.ina,solarInaHeader(name));
export const gsmFonaPin=(name:Parameters<typeof fonaHeader>[0])=>add(gsmLayout.fona,fonaHeader(name));
export const gsmBreadHole=(row:number,col:number):GsmPoint=>add(gsmLayout.bread,[(col<5?col-5.5:col-3.5)*2.54,3.8,(row-8)*2.54]);
export const gsmMounts=[...uno.holes.map((p,i)=>({id:'uno-'+i,board:'uno',at:add(gsmLayout.uno,[+p.x-34.29,-.8,26.67- +p.y])})),...solarInaMounts.map((p,i)=>({id:'ina-'+i,board:'ina',at:add(gsmLayout.ina,solarInaPoint(p.x,p.y,-.8))})),...fonaMounts.map((p,i)=>({id:'fona-'+i,board:'fona',at:add(gsmLayout.fona,fonaAt(p.x,p.y,-.8))}))];
export const gsmInaTerminal={positive:add(gsmLayout.ina,[1.7,3.405,-6.55]),negative:add(gsmLayout.ina,[-1.8,3.405,-6.55])};
export const gsmAntennaContact=add(gsmLayout.fona,[.889,2.1,-19.971]);
export const gsmBatteryContact=add(gsmLayout.fona,[-15.619,3.3,-12.827]);
export const gsmUsbMouth=add(gsmLayout.uno,[-38.48,5.5,-11.43]);
export type GsmWire={id:string;label:string;from:GsmPoint;to:GsmPoint;color:string;connection:string;kind?:'terminal'};
const g=gsmBreadHole;
export const gsmWires:GsmWire[]=[
 {id:'logic-feed',label:'USB-powered5V feed',from:gsmUnoPin('5V'),to:g(2,0),color:'#d04b58',connection:'Uno5V → breadboard left row3. Feeds INA logic and FONA Vio; it does not power the modem radio.'},
 {id:'logic-ground',label:'Common ground reference',from:gsmUnoPin('GND-P1'),to:g(0,0),color:'#343c48',connection:'UnoGND → left row1. The five connected holes join the reference returns.'},
 {id:'ina-vcc',label:'INA219 logic supply',from:g(2,1),to:gsmInaPin('VCC'),color:'#d04b58',connection:'Breadboard row3 → INA VCC. Separate from measured VIN+.'},
 {id:'ina-ground',label:'INA219 ground reference',from:g(0,1),to:gsmInaPin('GND'),color:'#343c48',connection:'Ground row1 → INA GND.'},
 {id:'ina-sda',label:'I²C measurement data',from:gsmUnoPin('A4'),to:gsmInaPin('SDA'),color:'#6aa9c0',connection:'UnoA4 → INA SDA. Carries read requests and sensor data.'},
 {id:'ina-scl',label:'I²C clock',from:gsmUnoPin('A5'),to:gsmInaPin('SCL'),color:'#a28bd5',connection:'UnoA5 → INA SCL. Default address0x40, sample interval250ms.'},
 {id:'fona-vio',label:'FONA logic reference',from:g(2,2),to:gsmFonaPin('Vio'),color:'#d04b58',connection:'Breadboard row3 → FONA Vio. Sets its UART logic level.'},
 {id:'fona-ground',label:'FONA common ground',from:g(0,2),to:gsmFonaPin('GND'),color:'#343c48',connection:'Ground row1 → FONA GND. Connects the separate battery and Uno signal references.'},
 {id:'fona-key',label:'FONA power-key strap',from:g(0,3),to:gsmFonaPin('KEY'),color:'#697786',connection:'Ground row1 → FONA KEY, matching this breakout guide.'},
 {id:'uart-tx',label:'Uno transmit to modem receive',from:gsmUnoPin('D2'),to:gsmFonaPin('RX'),color:'#d09d4e',connection:'UnoD2 → FONA RX,9600baud. AT commands and frozen snapshot text.'},
 {id:'uart-rx',label:'Modem transmit to Uno receive',from:gsmFonaPin('TX'),to:gsmUnoPin('D3'),color:'#61aa94',connection:'FONA TX → UnoD3,9600baud. OK, prompt, CMGS and error replies.'},
 {id:'measured-feed',label:'Measured5V positive',from:add(gsmLayout.supply,[-8,10,16]),to:gsmInaTerminal.positive,color:'#d04b58',connection:'Separate5V source positive → VIN+ clamp →0.1Ω shunt.',kind:'terminal'},
 {id:'measured-load',label:'Shunt output to resistor',from:gsmInaTerminal.negative,to:g(8,0),color:'#d39d43',connection:'VIN− clamp → row9 → first220Ω resistor. All load current passes through the shunt.',kind:'terminal'},
 {id:'measured-ground',label:'Measured-loop return and reference',from:add(gsmLayout.supply,[8,10,16]),to:g(0,4),color:'#343c48',connection:'Source negative → common ground row1. No connection joins source positive to Uno5V.'},
 {id:'load-return',label:'Selectable resistor return',from:g(0,5),to:g(12,0),color:'#343c48',connection:'Right row1 is joined to the Uno’s second ground socket. Return selects row13 for220Ω, row17 for440Ω or stays lifted for open circuit.'},
 {id:'ground-bridge',label:'Load-return ground reference',from:gsmUnoPin('GND-P2'),to:g(0,6),color:'#343c48',connection:'Uno’s second GND socket → right row1. Uno ground links this load return to the left-row common reference without doubling plugs in any hole.'},
];
export type GsmFit={id:string;label:string;why:string;focus:string;actor:string;side?:'from'|'to';kind:'part'|'wire'};
const part=(actor:string,label:string,why:string,focus=actor):GsmFit=>({id:actor,label,why,focus,actor,kind:'part'});
export const gsmFits:GsmFit[]=[
 part('gsm-supports-uno','Fit four Uno insulating supports','The open mounting bores keep the board above the plate.'),
 part('gsm-supports-ina','Fit four INA219 supports','Keep the sensor underside and current contacts clear of the fixture.'),
 part('gsm-supports-fona','Fit two tall modem supports','The underside SIM holder needs clear space.'),
 part('gsm-uno','Place the Uno on its supports','Align the real four mounting holes; keep USB-B accessible.','gsm-uno-pcb'),
 part('gsm-ina','Place the INA219 board','The measured terminals face the supply and resistor area.','solar-ina-pcb'),
 part('gsm-fona','Place the FONA board','Keep the battery and antenna connectors accessible.','gsm-fona-pcb'),
 part('gsm-sim','Seat the mini-SIM in its holder','The radio needs its SIM fitted before the modem is retained.','gsm-fona-X6'),
 ...(['uno','ina','fona']as const).map(name=>part('gsm-caps-'+name,'Retain the '+name.toUpperCase()+' board','Fasteners enter its actual mounting bores; they do not pass through signal pads.')),
 part('gsm-breadboard','Place the170-point breadboard','Each row has two separate five-hole strips. The centre channel isolates them.'),
 part('gsm-r1','Fit the first220Ω resistor','Its leads join row9b to row13b; red-red-brown-gold marks220Ω.'),
 part('gsm-r2','Fit the second220Ω resistor','Its leads join row13c to row17c. Selecting the row17 return puts both resistors in series.'),
 part('gsm-antenna','Fit the u.FL antenna lead','Press the matching coaxial plug onto the actual source-layout connector.'),
 part('gsm-battery','Connect the matched battery lead','The protected pack feeds only the modem; logic power stays separate.'),
 part('gsm-open-vin-plus','Open the VIN+ retaining clamp','Release the screw plate before the stripped positive conductor enters.','solar-ina-screw-VIN+'),
 part('gsm-open-vin-minus','Open the VIN− retaining clamp','Release the load-side plate before inserting the stripped load conductor.','solar-ina-screw-VIN-'),
 ...gsmWires.flatMap(w=>(['from','to']as const).map(side=>({id:w.id+'-'+side,label:w.label+' · '+(side==='from'?'first end':'second end'),why:w.connection,focus:'gsm-wire-'+w.id,actor:w.id,kind:'wire' as const,side}))),
 part('gsm-close-vin-plus','Retain the VIN+ conductor','Close the clamp onto the copper core, with insulation outside the terminal.','solar-ina-screw-VIN+'),
 part('gsm-close-vin-minus','Retain the VIN− conductor','Close the plate over the load-side copper core.','solar-ina-screw-VIN-'),
 part('gsm-usb','Connect the Uno USB data cable','The computer powers the Uno and carries115200-baud logs. Leave the modem micro-USB empty.'),
];
export type GsmAssembly={done:number;active:boolean;progress:number};
export const gsmAssemblyInitial=():GsmAssembly=>({done:0,active:false,progress:0});
export const gsmAssemblyStart=(s:GsmAssembly,powered=false):GsmAssembly=>!powered&&!s.active&&s.done<gsmFits.length?{...s,active:true,progress:0}:s;
export function gsmAssemblyTick(s:GsmAssembly,ms:number,paused=false):GsmAssembly{if(!Number.isFinite(ms)||ms<0||ms>100)throw new RangeError('Bound fitting frames to0…100ms');if(!s.active||paused)return s;const progress=Math.min(1,s.progress+ms/1600);return progress>=1?{done:s.done+1,active:false,progress:0}:{...s,progress};}
export const gsmAssemblyUndo=(s:GsmAssembly,powered=false):GsmAssembly=>!powered&&!s.active&&s.done>0?{done:s.done-1,active:false,progress:0}:s;
export function gsmFitProgress(s:GsmAssembly,id:string){const index=gsmFits.findIndex(f=>f.id===id);return index<0?0:index<s.done?1:index===s.done&&s.active?s.progress:0;}
export function gsmCompletedAssembly(){let s=gsmAssemblyInitial();for(const fit of gsmFits){s=gsmAssemblyStart(s);while(s.active)s=gsmAssemblyTick(s,100);}return s;}
