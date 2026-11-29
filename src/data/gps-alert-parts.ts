import layout from './gps-alert-board-layout.json';
import uno from './uno-r3-board-layout.json';
import {gpsWires} from './gps-alert-bench';
export type GpsPart={id:string;label:string;description:string;connection:string};
const descriptions:Record<string,[string,string,string]>={
 'gps-tracks':['GPS top-layer copper routes','The carrier’s actual top-layer paths connect its receiver, power circuitry and header. They are shown through the solder-mask finish.','Routes are extracted from the vendored manufacturer Eagle board; jumpers connect only to header contacts.'],
 'gps-pcb':['GPS carrier board','The insulating PCB supports the receiver and its power and signal components.','Copper connections join the nine header contacts to the receiver circuitry.'],
 'gps-antenna':['Ceramic GPS antenna','Receives very weak satellite radio signals. Its broad ceramic face points toward an unobstructed sky.','The receiver beneath the antenna converts satellite timing into serial location sentences.'],
 'gps-ufl':['External antenna socket','This miniature RF socket permits a compatible external GPS antenna. It is left unused in this classroom build.','It connects to the receiver radio input; it is not a power or jumper-wire socket.'],
 'gps-backup-holder':['Backup battery holder · underside','The optional CR1220 holder supports receiver backup memory. No battery is fitted in this scene.','Backup supply is separate from VIN; it does not power the Uno or keep an alert running.'],
 'gps-U2':['3.3 V regulator','Reduces the incoming supply to the receiver’s regulated rail.','VIN feeds the regulator; its output powers the receiver and the 3.3V header output.'],
 'gps-LED1':['Receiver FIX indicator','Pulses frequently before a fix, then once per 15 seconds after a fix. The visible pulse width is an authored teaching animation. This is separate from the alert LED.','The receiver FIX output drives this LED through its current-limiting resistor.'],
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
const benchParts:[string,string,string,string][]=[
 ['gps-bench','Insulated electronics workbench','Supports the dry classroom prototype and keeps its parts visible.','The worktop is not an electrical ground. All returns use explicit wires.'],
 ['gps-uno-supports','Uno mounting pillars and fixings','Four insulating pillars align with the Uno manufacturer mounting holes.','Keep the underside solder joints above the mat; the pillars do not supply power.'],
 ['gps-module-supports','GPS mounting pillars','Support the two mounting holes without pressing on the ceramic antenna.','The optional underside backup holder stays clear of the worktop.'],
 ['gps-breadboard','170-contact breadboard','Every numbered column contains two independent five-contact strips separated by the centre gap.','The button crosses the gap. Resistor and LED use separate strips; this mini board has no long supply rails.'],
 ['gps-button-body','Tactile switch body','Supports the two contact banks and sprung contact mechanism.','The banks are normally separate and connect only while the cap is held.'],
 ['gps-button-cover','Switch retaining cover','The metal cover retains the mechanism and has a real opening for the moving stem.','The cover is not one of the two circuit terminals.'],
 ['gps-button-cap','TEST ALERT button cap','Hold continuously for 650 ms to start a test alert. A quick tap does not qualify.','Pressing bridges D2 to GND through the two switch banks. Release before attempting another hold.'],
 ['gps-button-signal','Button signal bank','The two legs on this side are internally common.','The D2 jumper reaches this bank through column 4. The sketch uses INPUT_PULLUP.'],
 ['gps-button-ground','Button return bank','The opposite pair of legs forms the second common bank.','This bank returns to Uno ground; pressing joins it to the signal bank.'],
 ['gps-resistor','220 Ω series resistor','Limits current through the external red alert LED.','D6 → resistor → LED anode → LED cathode → GND. It is not in parallel with the LED.'],
 ['gps-uno-pcb','Arduino Uno R3','Carries the controller, USB bridge and labelled GPIO headers.','The GPS uses D7/D8 SoftwareSerial, leaving hardware USB serial free for the receiver.'],
 ['gps-uno-mcu','ATmega328P controller','Runs the actual downloaded Arduino C++ sketch: hold detection, fix freshness and alert reporting.','D2 reads the button, D6 drives the LED, and D7/D8 communicate with the GPS.'],
 ['gps-uno-headers','Uno female headers','Open sockets accept the male jumper contacts.','Use the named GPIO and power contacts; two wires must not occupy one socket.'],
 ['gps-uno-usb','Uno USB-B socket','Receives the computer data cable, supplying logic power and the upload/serial connection.','Only the host computer is the test receiver in this build. There is no cellular transmitter.'],
 ['gps-uno-bridge','USB serial bridge','The ATmega16U2 transfers serial data between the Uno controller and USB host.','Serial Monitor uses 115200 baud; the separate GPS serial link uses 9600 baud.'],
 ['gps-uno-power','Uno power conditioning','Regulators and capacitors support a stable logic supply.','The barrel jack remains unused. Supply this classroom circuit through USB after wiring.'],
 ['gps-uno-reset','Uno reset button','Restarts the uploaded sketch and clears volatile alert state.','After reset a new continuous hold is required to start an alert.'],
 ['gps-uno-tracks','Uno copper traces','The official PCB routes connect the controller, bridge and headers.','The external coloured wires add this project’s GPS, button and LED circuits.'],
 ['gps-uno-programming','ICSP programming headers','Serve the main controller and USB interface for specialist programming.','Leave these unconnected; the guide uploads using the USB cable.'],
 ['gps-uno-leds','Uno board indicators','The ON indicator shows board power; RX/TX relate to the USB serial interface.','The separate red breadboard LED indicates the active test alert.'],
];
const ledParts:[string,string,string][]=[
 ['anode','LED anode lead','Receives current from D6 through the 220 Ω resistor in column 12 front bank.'],
 ['cathode','LED cathode lead','Returns through column 13 front bank and its separate ground jumper.'],
 ['lens','Red LED lens','The transparent dome spreads light from the semiconductor die. It lights only when the alert output and return circuit are complete.'],
 ['reflector','LED reflector cup','Supports the semiconductor die and reflects light toward the lens. It connects internally to the cathode structure.'],
 ['die','Light-emitting die','Converts a small forward current into red light. The resistor prevents excessive current.'],
 ['bond','LED bond wire','A very fine internal wire completes the semiconductor connection to the other lead.'],
];
const usbLabels:Record<string,string>={
 'host-platform':'Receiver computer worktop','host-body':'USB receiver computer','host-input':'Receiver keyboard and touchpad','host-display':'Consenting test receiver display','host-port':'Computer USB-A port','usb-cable':'USB data and power cable','usb-b-shield':'USB-B plug shield','usb-b-grip':'USB-B strain relief','usb-b-contacts':'USB-B contact insert','usb-a-shield':'USB-A plug shield','usb-a-grip':'USB-A strain relief','usb-a-contacts':'USB-A contact insert',
};
export const gpsWorkbenchParts:GpsPart[]=[...gpsBoardParts,...gpsWires,
 ...[...Array.from({length:4},(_,i)=>({id:'gps-uno-screw-'+i,label:`Uno mounting screw ${i+1}`,description:'Socket-head fixing passes through the manufacturer mounting hole into an insulating support.',connection:'This is a mechanical fixing, not a power or signal contact.'})),...Array.from({length:2},(_,i)=>({id:'gps-module-screw-'+i,label:`GPS mounting screw ${i+1}`,description:'A separate fixing retains the GPS carrier without touching its antenna.',connection:'The 2.2 mm shank clears the 2.5 mm plated mounting hole and enters the support below.'}))],
 ...benchParts.map(([id,label,description,connection])=>({id,label,description,connection})),
 ...ledParts.map(([suffix,label,description])=>({id:'gps-alert-led-'+suffix,label,description,connection:'External alert circuit: D6 → 220 Ω → anode → die → cathode → GND.'})),
 ...uno.headers.map(p=>({id:'gps-uno-socket-'+p.name,label:'Uno '+p.name,description:'An individual socket in the Uno header.',connection:gpsWires.find(w=>w.from.every((v,i)=>Math.abs(v-([ -215+p.x-34.29,39.3,-100+26.67-p.y][i]))<1e-8))?.connection??'This socket is left unused by the GPS alert circuit.'})),
 ...Object.entries(usbLabels).map(([suffix,label])=>({id:'greenhouse-'+suffix,label,description:suffix==='host-display'?'Displays the sketch’s simulated serial output using invented coordinates.':'A separately inspectable part of the authored USB host connection.',connection:'Computer USB-A → data cable → Uno USB-B → USB serial bridge. This frontend does not access real location or hardware.'})),
];
