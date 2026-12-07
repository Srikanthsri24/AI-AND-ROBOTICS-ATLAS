import raw from './fona800-board-layout.json';
export type GsmPoint=[number,number,number];
type Footprint={pad:Record<string,string>[];smd:Record<string,string>[];wire:Record<string,string>[];circle:Record<string,string>[];hole:Record<string,string>[]};
export const fonaLayout=raw as unknown as {width:number;length:number;elements:({name:string;x:string;y:string;rot?:string;package:string;footprint:Footprint})[];outline:Record<string,string>[];tracks:Record<string,string>[];header:Record<string,string>};
export const fonaAt=(x:number,y:number,h=.8):GsmPoint=>[x-15.875,h,22.225-y];
export const fonaAngle=(rot='R0')=>Number(rot.replace(/[^\d.-]/g,''))*Math.PI/180;
export const fonaPads=fonaLayout.elements.flatMap(e=>e.footprint.pad.map(p=>{const a=fonaAngle(e.rot),x=+p.x*(e.rot?.includes('M')?-1:1);return{element:e.name,pad:p.name,x:+e.x+x*Math.cos(a)- +p.y*Math.sin(a),y:+e.y+x*Math.sin(a)+ +p.y*Math.cos(a),drill:+p.drill,diameter:p.diameter?+p.diameter:+p.drill*1.7};}));
export const fonaHeaderNames=['Vio','NS','RX','TX','RI','KEY','PS','RST','SPK−','SPK+','GND','BAT'] as const;
export function fonaHeader(name:typeof fonaHeaderNames[number],h=7.8):GsmPoint{const pin=String(fonaHeaderNames.indexOf(name)+1),p=fonaPads.find(p=>p.element==='JP1'&&p.pad===pin)!;return fonaAt(p.x,p.y,h);}
export const fonaMounts=fonaPads.filter(p=>p.element==='U$33'||p.element==='U$34');
export const fonaParts=[
 {id:'gsm-fona-pcb',label:'FONA800 breakout board',what:'The separate cellular board holds a SIM800L modem, its battery connection and level-shifted UART interface.',connection:'Vio receives Uno logic power. Its radio energy comes from the separate protected3.7V pack.'},
 {id:'gsm-fona-U1',label:'SIM800L shielded modem',what:'Processes AT commands and submits SMS through the simulated2G network.',connection:'RX receives Uno D2; TX returns responses to Uno D3. Network registration is separate from UART communication.'},
 {id:'gsm-fona-CN2',label:'Keyed JST-PH battery socket',what:'A separate battery input supplies the radio’s transmission bursts.',connection:'Use the matched protected pack and check polarity. The Uno5V lead is Vio, not a radio battery substitute.'},
 {id:'gsm-fona-X1',label:'u.FL radio antenna connector',what:'The small coaxial connector mates with the antenna lead.',connection:'Fit the matching antenna before connecting the modem battery. The connector is separate from the unused SMA footprint.'},
 {id:'gsm-fona-X6',label:'Underside mini-SIM holder',what:'The card contacts identify the subscription to the network. The holder is on the underside of the real source board.',connection:'Insert and retain the simulated SIM before fitting the board. Real operation needs compatible service and verified local2G coverage.'},
 {id:'gsm-fona-SW1',label:'Modem KEY pushbutton',what:'The source board includes a manual power-key switch.',connection:'This project uses the header KEY-to-GND strap. It does not use the button as the SMS command.'},
 {id:'gsm-fona-X2',label:'Unused micro-USB charging socket',what:'This is the modem board’s charging connector.',connection:'It remains unplugged in this workshop. The data cable goes to the Uno USB-B socket.'},
 {id:'gsm-fona-X4',label:'Unused headset jack',what:'The fitted audio jack belongs to the modem’s voice/audio functions.',connection:'No headset is needed for this SMS-only project.'},
 ...fonaHeaderNames.map(name=>({id:'gsm-fona-header-'+name,label:'FONA '+name+' pin',what:'A separate plated header contact on the source-layout breakout.',connection:({Vio:'Uno5V logic reference.',GND:'Shared ground with the Uno and DC loop.',RX:'Uno D2 transmits9600-baud AT commands here.',TX:'Uno D3 receives9600-baud replies here.',KEY:'Tie to common ground for this guide.'}as Record<string,string>)[name]??'Leave this contact unconnected in this lesson.'})),
 {id:'gsm-fona-mounts',label:'Two plated mounting holes',what:'These holes retain the modem above an insulating support.',connection:'Use the actual two source-layout holes; keep the underside SIM holder clear.'},
 {id:'gsm-fona-passives',label:'Power, level-shifting and filter components',what:'Separate source-layout surface-mount components support charging, logic levels and the modem supply.',connection:'These are already fitted board components, not student jumper connections.'},
 {id:'gsm-fona-NETSTAT',label:'NET status indicator',what:'The indicator distinguishes searching from registered status in the virtual radio.',connection:'A network indication does not prove that an SMS arrived at a real destination.'},
 {id:'gsm-fona-PWRSTAT',label:'Modem power indicator',what:'Shows the separate modem supply is present.',connection:'It can be on while the Uno or measured5V circuit is off.'},
];
