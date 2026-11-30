import layout from './tilt-ftdi-layout.json';
/** Source XY is mapped to the tabletop XZ plane; positive Y is the component face.
 * The fitted right-angle socket envelope follows the reference photograph, not
 * the Eagle straight-header placeholder. Package heights are teaching estimates. */
export const tiltFtdiBoard={width:layout.width,length:layout.length,thickness:layout.thickness,source:layout.source,revision:layout.revision} as const;
const names=['GND','CTS','VCC','TX','RX','RTS'] as const;
const header=layout.elements.find(e=>e.name==='FTDI');
if(!header)throw Error('Pinned FTDI layout has no serial header');
export const tiltFtdiContacts=header.pads.map((pad,index)=>({
 key:pad.name,name:names[index],net:pad.net,
 hole:[pad.boardX-layout.width/2,0,layout.length/2-pad.boardY] as [number,number,number],
 mouth:[pad.boardX-layout.width/2,2.1,20.7] as [number,number,number],
 direction:[0,0,1] as [number,number,number],
}));
export function tiltFtdiContact(name:typeof names[number]){const contact=tiltFtdiContacts.find(p=>p.name===name);if(!contact)throw Error('Unknown FTDI contact');return contact}
const purpose:Record<typeof names[number],string>={
 GND:'Connect to the shared supply/camera/IMU ground tie. Serial signals require a common reference.',
 CTS:'Unused by the supplied snapshot sketch. Leave this contact open.',
 VCC:'The factory output is 5 V. Leave it disconnected: the camera receives its own regulated 5 V / 2 A supply.',
 TX:'Adapter transmit at factory 3.3 V logic connects to ESP32-CAM U0R, the camera receive contact.',
 RX:'Adapter receive connects to ESP32-CAM U0T. The Python receiver reads TILT lines and JPEG packets on this path.',
 RTS:'Factory pin-six selection is RTS. Leave it open; enter upload mode with GPIO0 grounded and a manual reset.',
};
export const tiltFtdiParts=[
 {id:'tilt-ftdi-pcb',label:'FTDI Friend Rev B',description:'Source-derived blue PCB with Micro-B USB, FT232RL and a fitted right-angle female serial socket.',connection:'USB links the host to the camera UART. This adapter does not power the camera in the workshop.'},
 ...layout.elements.filter(e=>/^(C[123]|R[1235]|TX|RX)$/.test(e.name)).map(e=>({id:'tilt-ftdi-'+e.name.toLowerCase(),label:e.name+' · '+e.value,description:e.name==='TX'||e.name==='RX'?'Factory serial activity indicator, distinct from the camera power indicator.':'Factory-fitted '+e.value+' support component at its pinned PCB position.',connection:e.name==='TX'||e.name==='RX'?'Reports adapter serial activity; it does not indicate a successful snapshot.':'Its solder lands connect the factory USB/UART support circuit. Attach project wires to the six-way serial socket, not these surface components.'})),
 ...tiltFtdiContacts.map(p=>({id:'tilt-ftdi-pin-'+p.key,label:p.name+' · contact '+p.key,description:'A separate metal spring contact inside the six-way socket; its factory tail reaches the source PCB pad.',connection:purpose[p.name]})),
 {id:'tilt-ftdi-usb',label:'Micro-B USB host connection',description:'The Rev B source uses a Micro-B receptacle with five contacts and four shield fixing holes.',connection:'Connect to the computer running the serial receiver. D+ and D− reach the FT232RL; USB ground joins adapter ground.'},
 {id:'tilt-ftdi-chip',label:'FT232RL serial interface',description:'The 28-lead USB-to-UART package translates host USB traffic into asynchronous serial.',connection:'Use 115200 baud and 3.3 V signal logic. TX/RX must cross to the opposite camera contact.'},
 {id:'tilt-ftdi-selectors',label:'Factory voltage and pin-six selectors',description:'Back-face solder bridges select 5 V output, 3.3 V signal logic and RTS on contact six.',connection:'Keep factory selections. VCC and RTS remain unused; never apply the 5 V output to camera UART pins.'},
];
