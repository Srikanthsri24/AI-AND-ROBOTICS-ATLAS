import layout from './gps-alert-board-layout.json';
export type GpsPart={id:string;label:string;description:string;connection:string};
const descriptions:Record<string,[string,string,string]>={
 'gps-pcb':['GPS carrier board','The insulating PCB supports the receiver and its power and signal components.','Copper connections join the nine header contacts to the receiver circuitry.'],
 'gps-antenna':['Ceramic GPS antenna','Receives very weak satellite radio signals. Its broad ceramic face points toward an unobstructed sky.','The receiver beneath the antenna converts satellite timing into serial location sentences.'],
 'gps-ufl':['External antenna socket','This miniature RF socket permits a compatible external GPS antenna. It is left unused in this classroom build.','It connects to the receiver radio input; it is not a power or jumper-wire socket.'],
 'gps-backup-holder':['Backup battery holder · underside','The optional CR1220 holder supports receiver backup memory. No battery is fitted in this scene.','Backup supply is separate from VIN; it does not power the Uno or keep an alert running.'],
 'gps-U2':['3.3 V regulator','Reduces the incoming supply to the receiver’s regulated rail.','VIN feeds the regulator; its output powers the receiver and the 3.3V header output.'],
 'gps-LED1':['Receiver FIX indicator','Shows the receiver fix status. This is separate from the red alert LED on the breadboard.','The receiver FIX output drives this LED through its current-limiting resistor.'],
 'gps-R1':['FIX LED resistor · 1 kΩ','Limits current in the small GPS status LED.','Works with LED1 and the receiver FIX output; it is not the external 220 Ω alert resistor.'],
 'gps-R2':['Enable pull-up resistor · 10 kΩ','Pulls the regulator enable input toward VIN for normal operation.','Connects VIN to ENABLE on the manufacturer board. Leave fitted; this keeps the regulator enabled when EN is unused.'],
 'gps-R3':['RX pull-up resistor · 10 kΩ','Pulls the receiver-side RX signal toward the regulated 3.3 V rail.','Connects 3.3V to RX_3V and works with D1 in the serial input circuit.'],
 'gps-FB1':['Supply ferrite bead','Reduces high-frequency interference along the receiver supply.','It works with the bypass capacitors to keep the receiver supply clean.'],
 'gps-D1':['Serial input diode','Forms the board’s diode-and-pull-up serial input interface.','Its cathode connects to the RX header and its anode to RX_3V, alongside R3.'],
 'gps-D2':['Backup steering diode','Provides a one-way path in the receiver backup supply circuitry.','Its cathode connects to VBACKUP. It is not an alert LED or a user jumper connection.'],
};
const pins:Record<string,[string,string]>={
 VIN:['Power input','Connect Uno 5 V here. This supplies the receiver regulator.'],
 GND:['Common ground','Connect Uno GND here so power and both UART signals share a reference.'],
 TX:['GPS serial output','Connect to Uno D8, the SoftwareSerial receive input. NMEA location sentences travel in this direction.'],
 RX:['GPS serial input','Connect Uno D7 here. Startup configuration commands travel from the Uno to the receiver.'],
 '3.3V':['Regulated output','Leave unused in this build. This is an output from the carrier regulator, not the selected 5 V input.'],
 ENABLE:['Enable input','Leave unused for normal operation in this build. It can control receiver enable in other designs.'],
 VBACKUP:['Backup supply input','Leave unused here; this is separate from the main VIN supply.'],
 FIX:['Fix status output','Leave unused by the Uno sketch; the onboard status LED provides a visual indication.'],
 '1PPS':['One pulse per second output','Leave unused. Timing applications can use this receiver timing output.'],
};
export const gpsBoardParts:GpsPart[]=[
 ...Object.entries(descriptions).map(([id,[label,description,connection]])=>({id,label,description,connection})),
 ...['C1','C2','C3'].map(name=>({id:'gps-'+name,label:`${name} · ${layout.elements.find(e=>e.name===name)!.value} capacitor`,description:'Stores a small local charge to smooth the receiver supply and absorb brief disturbances.',connection:'Connected within the manufacturer’s power circuitry. Keep fitted; do not attach student jumper leads here.'})),
 ...['U$8','U$9'].map((name,i)=>({id:'gps-mount-'+name,label:`Mounting hole ${i+1}`,description:'A plated 2.5 mm mounting hole secures the board without pressing on the antenna.',connection:'Use suitable nonconductive support and clearance. A mounting hole is not a UART connection.'})),
 ...Object.entries(pins).map(([net,[description,connection]])=>({id:'gps-pin-'+net,label:`GPS ${net==='VBACKUP'?'VBAT':net==='ENABLE'?'EN':net==='1PPS'?'PPS':net}`,description,connection})),
];
