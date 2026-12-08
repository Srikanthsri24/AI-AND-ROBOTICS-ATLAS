import{lineQtrOptics,lineQtrPads}from'./line-qtr-layout';
export type LineQtrPart={id:string;label:string;description:string};
export const lineQtrParts=new Map<string,LineQtrPart>([
 {id:'lf-qtr-pcb',label:'QTR-MD-03A circuit board',description:'The 21 × 20 mm board holds three optical channels at 8 mm pitch. Its analog outputs go to Uno A0, A1 and A2 through OUT1, OUT3 and OUT5. This is the analog A version, not an RC timing sensor.'},
 ...['left','right'].map(side=>({id:'lf-qtr-mount-'+side,label:side==='left'?'Left PCB mounting rim':'Right PCB mounting rim',description:'This is the actual PCB around a 2.18 mm mounting bore, not a separate spacer. Use the prepared insulating supports to keep the optical face parallel to the track and about 5 mm above it.'})),
 ...lineQtrPads.map(p=>({id:'lf-qtr-pad-'+p.id,label:p.label+' plated connection',description:p.role+'. The metal annulus and plated barrel surround a real 1.02 mm bore. Header fitting and external leads belong to the later assembly.'})),
 ...lineQtrOptics.flatMap(p=>[
  {id:'lf-qtr-package-'+p.channel,label:`Channel ${p.channel} · ${p.role.toLowerCase()} optical package`,description:`The opaque package keeps the emitter and phototransistor aligned. Channel ${p.channel} feeds OUT${p.channel}, connected to Uno ${p.uno} in this mounting orientation. The emitter and receiving window are separately selectable.`},
  {id:'lf-qtr-emitter-'+p.channel,label:`Channel ${p.channel} · infrared emitter`,description:`Sends invisible infrared light toward the surface. Reflected light reaches this channel’s phototransistor. CTRL ODD is left open for the default-enabled emitters; this display does not turn infrared into a visible red lamp.`},
  {id:'lf-qtr-receiver-'+p.channel,label:`Channel ${p.channel} · phototransistor`,description:`Responds to reflected infrared. Its analog channel reaches OUT${p.channel} and Uno ${p.uno}. Capture light and dark references before interpreting the ADC voltage as line strength.`},
  {id:'lf-qtr-bias-'+p.channel,label:`Channel ${p.channel} · bias components`,description:`These factory-fitted passive components support the optical channel. They stay on the board during assembly. External wiring uses OUT${p.channel}, VCC and GND rather than these small solder joints.`},
 ]),
 ...[2,4].map(channel=>({id:'lf-qtr-unused-'+channel,label:`Unpopulated channel ${channel} footprint`,description:`The shared PCB has spare solder lands at this position, but QTR-MD-03A has no optical package here. Do not use the auxiliary OUT${channel} pad as one of the rover’s three readings.`})),
 {id:'lf-qtr-driver',label:'Factory emitter-control circuit',description:'The small factory-fitted circuit supplies the infrared emitters. The pulled-up CTRL ODD input enables the three populated odd-numbered emitters by default. This assembly leaves the control pads disconnected.'},
].map(p=>[p.id,p]));
