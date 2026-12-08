import {trackerShtLayout,trackerShtPads,trackerShtParts} from './solar-tracker-sht31';
/** Board normal is +Z in the room. The 15 µm offset puts the source-layout
 * underside plated rings on the 3.2 mm spacers rather than inside them. */
export const roomSensorAt=[-50,76,-75.985] as const;
export const roomSensorMounts=trackerShtPads.filter(p=>p.element!=='JP1').map(p=>({x:roomSensorAt[0]+p.x-12.7,y:roomSensorAt[1]+p.y-8.89}));
export const roomSensorStack={wallBack:-82,wallFront:-80,spacerFront:-76.8,headBack:-75.17,headFront:-74.17,shaftBack:-85.17,washerBack:-82.5,nutBack:-84.1} as const;
const descriptions:Record<string,string>={
 'tracker-sht-pcb':'This source-layout SHT31-D PCB is mounted inside the model room, away from the exhaust fan. Its U-shaped thermal slot separates the sensing island from most board heat. The two plated upper holes carry the fixings.',
 'tracker-sht-tracks':'These source-layout copper routes join supply, pullups, sensor and I²C contacts. They are factory PCB connections; the removable room-circuit leads will connect at the labelled header.',
 'tracker-sht-mounts':'The two upper plated mounting rings bear against the insulating spacers and screw heads. They are covered by those fixings in the assembled view; the two lower unplated PCB holes remain unused.',
 'tracker-sht-C5':'The 10 µF local supply capacitor buffers the sensor VIN rail. It is a board component, not an independent power source or the fan motor supply.',
 'tracker-sht-C6':'This 0.1 µF bypass capacitor provides a short high-frequency return near the sensor supply. Keep it on the board; connect the external sensor ground at its labelled header.',
 'tracker-sht-R5':'The 10 kΩ resistor network provides the source-board pullups and address/reset defaults. SDA and SCL carry the temperature transaction; this network does not carry the fan current.',
 'tracker-sht-R1':'The LED series resistor limits current through the green supply indicator. A lit indicator alone cannot prove that SDA/SCL are connected or a temperature read is valid.',
 'tracker-sht-D1':'The green indicator shows local sensor supply presence. The thermostat still needs an acknowledged address and a valid temperature result before making a useful fan decision.',
 'tracker-sht-U2':'The SHT31 sensing package measures local air temperature and humidity. This project uses temperature only; the Arduino compares it with the target dial and commands D6.',
 'tracker-sht-CONN3':'This source-board STEMMA QT socket parallels GND, VIN, SDA and SCL. The room kit uses the soldered header instead; this socket remains physically present and unconnected.',
 'tracker-sht-CONN4':'The second STEMMA QT socket exposes the same I²C bus and sensor supply. It is not another sensor or a source for the independently powered fan motor.',
 'tracker-sht-SJ1':'The source-board address jumper is left open for address 0x44. Closing it changes the address; the supplied thermostat sketch does not automatically probe 0x45.',
 'tracker-sht-filter':'This porous filter admits room air to the sensing area. Keep adhesive, fingers and liquid away from it; mounting screws go through the upper holes, not the thermal island.',
};
const header:Record<string,string>={VCC:'Connect sensor VIN to the Uno USB-fed 5 V logic rail. Keep it separate from the external fan-positive supply.',GND:'Connect sensor ground to Uno GND so its supply and I²C signals share the same logic reference.',SDA:'Connect SDA to Uno A4. This bidirectional I²C line carries sensor commands and temperature data.',SCL:'Connect SCL to Uno A5. The Uno supplies the I²C clock for reads at address 0x44. Keep SDA connected too; a clock without a data path cannot return a temperature.',ADDR:'The address-select header remains unconnected in this kit. The source-board default is 0x44; changing it requires a corresponding sketch change.','!RESET':'The optional reset header remains unconnected. Its factory pullup keeps the sensor released from reset; the thermostat retries after a failed read.',ALERT:'The optional alert output remains unconnected. The supplied sketch polls temperature every 750 ms and implements its own 0.5 °C hysteresis band.'};
for(const[pad,net]of Object.entries(trackerShtLayout.header))descriptions['tracker-sht-header-'+pad]=header[net];
export const roomSensorParts:readonly{ id:string;label:string;description:string }[]=[
 ...trackerShtParts.map(p=>({id:p.id,label:p.name.replace('weather','room'),description:descriptions[p.id]??''})),
 ...roomSensorMounts.flatMap((_,i)=>[
  {id:'room-sensor-spacer-'+i,label:'Sensor spacer '+(i+1),description:'This bored 3.2 mm insulating spacer bears between the inside wall and the PCB mounting ring. It leaves the underside components and projecting header tails clear of the card.'},
  {id:'room-sensor-screw-'+i,label:'Sensor M2 screw '+(i+1),description:'This nominal 10 mm M2 shaft passes through the PCB, bored spacer and prepared wall hole. Its head bears on the plated mounting ring and a separate rear washer and nut retain it.'},
  {id:'room-sensor-washer-'+i,label:'Sensor rear washer '+(i+1),description:'This open M2 washer spreads the nut load against the outside rear wall. Its bore clears the matching shaft; it does not cover the front sensing filter or thermal slot.'},
  {id:'room-sensor-nut-'+i,label:'Sensor rear nut '+(i+1),description:'This hollow M2 nut bears against its rear washer. The shaft extends beyond it. Have the instructor snug the real fastener without crushing card or stressing the sensor PCB; torque is not simulated.'},
 ]),
];
