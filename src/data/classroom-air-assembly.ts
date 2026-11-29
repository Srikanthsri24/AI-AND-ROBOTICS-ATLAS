import {airMechanical,airLeads,airAssemblyCount} from './classroom-air-bench-layout';
export type AirAssemblyAction={id:string;title:string;why:string;how:string;check:string};
export const airAssemblyActions:readonly AirAssemblyAction[]=[
 ...airMechanical.map(p=>({...p,check:'Check the seated part against its labelled home before continuing.'})),
 ...airLeads.flatMap(lead=>(['start','end']as const).map(end=>({
  id:'air-wire-'+lead.id+'-'+end,
  title:'Connect '+(end==='start'?lead.from:lead.to),
  why:lead.from.includes('GND')?'Every sensor or LED current path needs its own specified common return. A nearby unconnected socket will not complete this circuit.':lead.id==='vin'?'VIN supplies the complete sensor breakout. The adjacent 3.3 V pin is a different connection and stays unused.':lead.id==='sda'||lead.id==='scl'?'I²C uses separate data and clock wires; the A4/SDA and A5/SCL connections must not be swapped.':'This output has its own series resistor before the LED. Separate signal and return nodes preserve LED polarity and limit current.',
  how:(end==='start'?'Hold the male jumper housing above '+lead.from+' and lower the pin into that socket.':lead.femaleEnd?'Fit the female jumper housing over '+lead.to+' on the prepared sensor header.':'Lower the male pin into '+lead.to+'. Each bank contains five joined contacts; the opposite bank is separate.')+' Keep the USB source OFF while changing wiring.',
  check:'Trace the same cable from '+lead.from+' to '+lead.to+'. Both ends must be seated.',
 }))),
 {id:'greenhouse-usb-b-grip',title:'Fit USB-B at the Uno',why:'USB supplies the Uno and the sensor through the completed power wiring. Finish all low-voltage connections before enabling this source.',how:'With the model USB source OFF, align the keyed USB-B plug with the Uno receptacle and insert its metal shell straight into the matching opening.',check:'The USB-B plug sits inside the Uno receptacle; the computer end is still separate.'},
 {id:'greenhouse-usb-a-grip',title:'Fit USB-A at the computer',why:'The second retained plug completes the model power and serial path. The source toggle stays OFF until the circuit is inspected.',how:'Align the USB-A plug with the computer’s side receptacle and insert it straight. Inspect all eight jumper leads before switching the source ON.',check:'Both USB ends and all eight jumper pairs are fitted. The model is ready for the programming and indicator exercise.'},
];

/** A same-frame rAF timestamp can precede the click handler’s performance.now(). */
export function airAssemblyMotion(from:number,to:number,elapsed:number){
 if(![from,to,elapsed].every(Number.isFinite)||from<0||from>airAssemblyCount||to<0||to>airAssemblyCount)throw new RangeError('Invalid assembly motion');
 const t=Math.max(0,Math.min(1,elapsed/1800));return{progress:from+(to-from)*t,done:t===1};
}
