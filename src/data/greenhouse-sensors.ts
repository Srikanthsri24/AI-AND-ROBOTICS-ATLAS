import type {GreenhousePart} from './greenhouse-ethernet';
/** Dimensions/pin roles are referenced below. PCB population locations are an
 * authored reconstruction, not manufacturer PCB/3D CAD. All dimensions are mm. */
export const greenhouseSensorReferences={
 soilProduct:'https://www.dfrobot.com/product-1385.html',
 soilSchematic:'https://dfimg.dfrobot.com/wiki/17627/SEN0193_capacitive-soil-moisture-sensor_schematics_1.0.pdf',
 temperature:'https://www.analog.com/media/en/technical-documentation/data-sheets/TMP35_36_37.pdf',
 temperatureMirror:'https://www.arduino.cc/documents/datasheets/TEMP-TMP35_36_37.pdf',
};
export const greenhouseSoilDimensions={length:98,width:23,thickness:1.6,depthMark:60,connectorPitch:2,connectorY:93,connectorTip:6.5}as const;
// J1 schematic: pin 1 GND, pin 2 VCC, pin 3 analog output. Model front is +Z.
export const greenhouseSoilPins=[
 {pin:1,id:'ground',x:-2,label:'GND',to:'Shield GND-P1',color:'#344354'},
 {pin:2,id:'power',x:0,label:'VCC',to:'Shield 5 V',color:'#cf5565'},
 {pin:3,id:'signal',x:2,label:'AOUT',to:'Shield A0',color:'#c5a04a'},
]as const;
export const greenhouseSoilPassives=[
 ...[100,4.7,1,100,470,100,10,4.7].map((_,i)=>({id:'C'+(i+1),value:['100 nF','4.7 µF','1 µF','100 nF','470 pF','100 nF','10 nF','4.7 µF'][i],x:i<4?-7:7,y:76+(i%4)*3,kind:'capacitor' as const})),
 ...['1 MΩ','10 kΩ','330 Ω','1.6 kΩ'].map((value,i)=>({id:'R'+(i+1),value,x:-6.5+i*3,y:89,kind:'resistor' as const})),
];
export const greenhouseTmp36Dimensions={radius:2.415,flatZ:1.265,height:4.83,leadLength:12.7,leadWidth:.43,leadThickness:.47,pitch:1.27,leadZ:.065}as const;
export const greenhouseTmp36Pins=[{pin:1,x:-1.27,label:'+VS',to:'Shield 5 V'},{pin:2,x:0,label:'VOUT',to:'Shield A1'},{pin:3,x:1.27,label:'GND',to:'Shield GND-P2'}]as const;
export const greenhouseSensorParts:readonly GreenhousePart[]=[
 {id:'greenhouse-soil-pcb',label:'SEN0193 upper PCB',description:'The 98 × 23 mm probe carries an analog circuit above a coated sensing blade. Keep the upper components, connector and cable dry. The lower sensing blade goes into the soil while the upper circuit stays above it.'},
 {id:'greenhouse-soil-blade',label:'Coated capacitive sensing blade',description:'The electrode pattern is beneath the coating, not a pair of exposed metal forks. Its response changes with the soil around the blade. Calibrate the same soil mix at the same insertion depth; the result is a relative index rather than absolute water content.'},
 {id:'greenhouse-soil-mark',label:'Workshop insertion-depth mark',description:'This removable workshop mark is 60 mm from the tip, not a factory calibration line. Match the soil surface to it in both reference samples and the plant pot; keep all upper electronics above the soil.'},
 {id:'greenhouse-soil-connector',label:'Keyed PH2.0 three-position connector',description:'The model shows a hollow keyed 2 mm-pitch header with three separate contacts. J1 pin 1 is GND, pin 2 is VCC and pin 3 is analog output in the manufacturer schematic. Match the real cable key and printed pin labels before powering.'},
 ...greenhouseSoilPins.map(p=>({id:'greenhouse-soil-pin-'+p.id,label:'Probe J1.'+p.pin+' · '+p.label,description:p.pin===1?'Ground reference for the probe circuit and A0 reading. Connect to shield GND, which passes to Uno ground. It is electrically separate from the VCC and analog-output contacts.':p.pin===2?'Supplies the probe regulator from shield 5 V. This pin powers the low-current sensor, not the pump or fan. It is the centre contact in this labelled J1 mating-face view.':'Carries the probe’s analog output to shield A0. The Uno converts the measured ADC reading between the dry and wet references; this is not a digital on/off switch.'})),
 {id:'greenhouse-soil-oscillator',label:'IC2 · TLC555 capacitive-sensing oscillator',description:'The TLC555 circuit responds to the sensing capacitance. Its eight leads join factory components and the coated blade. Leave these factory joints fitted; external wiring uses the keyed J1 connector.'},
 {id:'greenhouse-soil-regulator',label:'IC1 · XC6206 3.0 V regulator',description:'The manufacturer schematic regulates the incoming VCC to the sensor circuit’s 3.0 V rail. Do not confuse this internal rail with the separate greenhouse motor supply.'},
 {id:'greenhouse-soil-diode',label:'D1 · 1N4148WS signal diode',description:'The diode is part of the analog signal-conditioning circuit leading to J1.3. It is not the external pump’s flyback diode; that protection belongs on its MOSFET driver.'},
 ...greenhouseSoilPassives.map(p=>({id:'greenhouse-soil-'+p.id,label:p.id+' · '+p.value,description:'Factory '+p.kind+' in the SEN0193 sensing/conditioning circuit, with value from the manufacturer schematic. It supports the oscillator, regulated supply or analog output. Keep it dry and fitted; the student connects the three labelled J1 contacts.'})),
 {id:'greenhouse-tmp36-body',label:'TMP36 · flat-faced TO-92 package',description:'Measures shaded air temperature. With this flat face toward you and the leads pointing down, supply is left, analog output is centre and ground is right. The output is 0.75 V at 25 °C with a 10 mV/°C scale and 0.5 V offset.'},
 ...greenhouseTmp36Pins.map(p=>({id:'greenhouse-tmp36-pin-'+p.pin,label:'TMP36 pin '+p.pin+' · '+p.label,description:p.pin===1?'Connect the left lead, with the flat face toward you, to shield 5 V. Place it in its own breadboard contact strip, separate from output and ground.':p.pin===2?'Connect the centre lead to shield A1. The sketch calculates temperature as (voltage − 0.5) × 100. Keep this signal separate from the A0 soil channel.':'Connect the right lead, with the flat face toward you, to the shared shield ground. It must occupy a separate breadboard strip from the other two legs.'})),
];
