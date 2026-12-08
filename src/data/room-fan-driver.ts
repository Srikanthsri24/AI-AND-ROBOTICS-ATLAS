import layout from './tap-mosfet-layout.json';
import {tapDriverParts} from './tap-driver';
export const roomDriverAt=[45,9.6,20] as const;
export function roomDriverPoint(x:number,y:number,h:number):[number,number,number]{return[roomDriverAt[0]+x-12.7,roomDriverAt[1]+h,roomDriverAt[2]+8.89-y];}
export const roomDriverMounts=layout.pads.filter(p=>p.net==='MOUNT').map(p=>({x:roomDriverPoint(p.x,p.y,0)[0],z:roomDriverPoint(p.x,p.y,0)[2]}));
export const roomDriverContacts={ground:roomDriverPoint(4.6,6.89,2.4),vin:roomDriverPoint(4.6,8.89,2.4),signal:roomDriverPoint(4.6,10.89,2.4),positive:roomDriverPoint(21.6,6.89,3.4),negative:roomDriverPoint(21.6,10.89,3.4)};
const descriptions:Record<string,string>={
 'room-driver-mosfet':'The AO3406 low-side switch carries the fan current from OUT− to common ground when Uno D6 drives SIG HIGH. The fan current does not flow through the Uno pin. Its position follows the retained Adafruit source board.',
 'room-driver-on':'The green ON indicator shows voltage at the independent fan VIN supply. It does not prove that D6 is HIGH, the sensor is valid, or the fan is rotating. The Uno and fan-positive supplies remain separate.',
 'room-driver-signal-led':'The red SIG indicator follows the Uno D6 request through its series resistor. A requested fan can still be stopped if the independent supply is absent; distinguish the request from actual airflow.',
 'room-driver-socket':'This keyed three-position JST PH socket accepts the complete GND, VIN and SIG cable. GND is the shared reference, VIN is the independent fan supply, and SIG comes from Uno D6. Do not connect the fan directly to the signal pin.',
 'room-driver-ground':'This actual socket contact joins the independent fan supply negative to the common reference. Uno GND must share that reference for a valid D6 signal. The black harness lead belongs here.',
 'room-driver-vin':'This actual socket contact receives the regulated independent 5 V fan supply. It feeds OUT+ continuously while powered. Keep this positive supply separate from the USB-fed Uno 5 V sensor and dial rail.',
 'room-driver-signal':'This actual socket contact receives the white control lead from Uno D6. HIGH enables the MOSFET; LOW disables it. The supplied sketch also drives LOW when the temperature sensor is unavailable.',
 'room-driver-terminal-block':'The two separate spring channels accept the fan red and black wires. Red goes to OUT+ and black to the switched OUT− return. Disconnect both supplies before operating either release lever or moving a lead.',
 'room-driver-positive':'Connect the fan red lead to this OUT+ contact. It is connected to the independent VIN supply; the switch is on the negative side. A positive terminal alone does not complete the fan circuit.',
 'room-driver-negative':'Connect the fan black lead to this OUT− contact. The MOSFET completes its return to common ground only while SIG is HIGH. This contact is not an always-connected ground terminal.',
 'room-driver-breakout':'These plated breakout holes expose GND, VIN, SIG and OUT. The prepared room kit adds one factory-fitted GND header here for the separate Uno signal reference. VIN, SIG and OUT breakout holes stay empty; none is a mounting hole.',
};
export const roomDriverParts:readonly{id:string;label:string;description:string}[]=[
 ...tapDriverParts.filter(p=>p[0]!=='tap-driver-passives').map(([id,label,description])=>{const next=id.replace('tap-','room-');return{id:next,label:label.replace('Motor driver','Fan driver'),description:descriptions[next]??description.replaceAll('pump','fan').replaceAll('D9','D6')};}),
 ...(['R1','R2','R3','C1'] as const).map((name,i)=>({id:'room-driver-'+name,label:({R1:'R1 · 10 kΩ signal LED resistor',R2:'R2 · 10 kΩ gate pull-down',R3:'R3 · 10 kΩ supply LED resistor',C1:'C1 · 2.2 µF supply capacitor'})[name],description:[
 'The source R1 is the 10 kΩ series resistor in the red SIG indicator branch. It limits indicator current; it does not carry the fan motor current or replace the gate pull-down.',
 'The source R2 connects SIGNAL to GND. This 10 kΩ pull-down holds the MOSFET gate low when D6 is not actively driving it, helping keep the fan off during controller startup.',
 'The source R3 is the 10 kΩ series resistor in the green VIN indicator branch. The factory closed supply-indicator jumper completes this branch from the independent fan supply.',
 'The source C1 is a 2.2 µF capacitor across VIN and GND. It provides local bypassing on the independent fan supply; it neither powers the fan indefinitely nor joins VIN to the Uno 5 V rail.'
 ][i]})),
 ...(['positive','negative'] as const).map(n=>({id:'room-driver-'+n+'-spring',label:'Fan '+(n==='positive'?'OUT+':'OUT−')+' spring clamp',description:'This individual spring presses the bare fan lead onto its lower contact. Its release lever opens the clamp for fitting. Disconnect both supplies before changing a lead; the two output channels remain electrically separate.'})),
 ...(['SJ1','SJ2'] as const).map(n=>({id:'room-driver-'+n,label:n+' · factory closed indicator jumper',description:n==='SJ1'?'The underside source jumper SJ1 is closed to feed the green supply-indicator branch from VIN. It is a factory solder link, not a removable fan lead or a connection to the Uno positive supply.':'The underside source jumper SJ2 is closed to feed the red indicator branch from SIGNAL. Leaving this factory link unchanged lets the indicator follow the D6 request; it does not switch the fan current.'})),
 ...roomDriverMounts.flatMap((_,i)=>[
  {id:'room-driver-pad-'+i,label:'Driver insulating pad '+(i+1),description:'This adhesive insulating foot sits on the room floor beneath the matching nylon post. It keeps the complete mounting assembly inside the low-voltage model; card adhesion and strength are not simulated.'},
  {id:'room-driver-post-'+i,label:'Driver 6 mm bored support '+(i+1),description:'This insulating support holds the board underside six millimetres above its adhesive foot. Its central nominal M2 bore accepts only the matching retaining screw; the nearby copper must stay clear.'},
  {id:'room-driver-screw-'+i,label:'Driver retaining screw '+(i+1),description:'This separate small screw passes through the actual source 2.5 mm mounting bore into its nylon support. The head bears on the upper plated ring. Nominal matching threads, torque and card strength are not simulated.'},
 ]),
];
