import uno from './uno-r3-board-layout.json';
import driver from './tap-mosfet-layout.json';
import {tapDriverParts} from './tap-driver';
export const refillShelf={x:0,y:90,z:-105,width:190,depth:80,thickness:4};
export const refillUno=[-38,98.8,-105] as const,refillDriver=[35,98.8,-90] as const;
export const refillBoardMounts=[
 ...uno.holes.map((p,i)=>({id:'refill-uno-mount-'+(i+1),board:'Uno',x:refillUno[0]+(+p.x-34.29),z:refillUno[2]+26.67-(+p.y)})),
 ...driver.pads.filter(p=>p.net==='MOUNT').map((p,i)=>({id:'refill-driver-mount-'+(i+1),board:'MOSFET driver',x:refillDriver[0]+p.x-12.7,z:refillDriver[2]+8.89-p.y})),
];
const unoParts=[['pcb','Uno R3 circuit board','Carries the source-based board outline, plated holes and components.'],['tracks','Uno copper routes','Connect the controller and source sockets on the reference PCB.'],['headers','Uno source sockets','D2 receives lower, D3 upper and D4 source wet signals. D9 commands the driver SIG. 5 V powers the sensors; GND is the common reference.'],['mcu','ATmega328P controller','Runs the downloaded refill sketch, including settling, hysteresis and latched faults.'],['usb','Uno USB-B socket','Connects the separate logic supply and programming cable.'],['bridge','USB serial interface','Transfers the sketch reports and serial reset command.'],['power','Uno power components','The sensor 5 V rail is separate from the motor supply.'],['reset','Uno reset button','Restarts the microcontroller; it differs from sending the sketch serial R command.'],['programming','ICSP programming contacts','Not used by this USB-programmed build.'],['leds','Uno indicators','Indicators do not measure water flow.']] as const;
export const refillDryParts=[
 {id:'refill-dry-shelf',label:'Raised dry electronics shelf',description:'A pierced plate supports the boards above and behind the spill tray.',connection:'Only the mounting hardware passes through the plate. Controller/driver jumper extensions and power wiring are not fitted yet.'},
 {id:'refill-dry-posts',label:'Four shelf supports',description:'Insulating posts carry the electronics shelf outside the wet tray footprint.',connection:'Mechanical supports; not electrical ground.'},
 ...unoParts.map(([id,label,description])=>({id:'refill-uno-'+id,label,description,connection:'Sensor outputs → D2/D3/D4; D9 → MOSFET SIG. Motor current uses a separate supply.'})),
 ...tapDriverParts.map(([id,label,description])=>({id:id.replace(/^tap-/,'refill-'),label,description:id==='tap-driver-breakout'?'The GND-only breakout bore carries the prepared reference header. VIN, SIG and OUT breakout pads remain unused.':description,connection:'Separate pump supply → VIN/GND; Uno D9 → SIG; pump leads → OUT+/OUT−. Common ground is required.'})),
 ...(['positive','negative'] as const).map(side=>({id:'refill-driver-'+side+'-spring',label:'Motor output '+side+' clamp spring',description:'The spring bears on the inserted motor conductor when its release lever is closed.',connection:'Fit the matching pump lead with both supplies disconnected.'})),
 ...refillBoardMounts.flatMap(m=>(['spacer','screw','nut'] as const).map(kind=>({id:m.id+'-'+kind,label:m.board+' mount '+m.id.split('-').at(-1)+' · '+kind,description:kind==='spacer'?'A bored insulating 6 mm spacer keeps the PCB above the plate.':kind==='screw'?'The through-shank passes through actual PCB, spacer and shelf bores. Its washer remains above the board.':'A bored lower hex nut retains the through-bolt below the shelf.',connection:'Mounting hardware is mechanical. Keep the component and socket contacts clear.'}))),
];
