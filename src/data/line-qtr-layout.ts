/** QTR-MD-03A /Pololu4243 nominal footprint. Front view is the optical face,
 * X right, Y up, origin board centre, units mm. Source drawing 0J1552 page9
 * (29Sep2025), product front/back photograph0J9304 and pinout0J9399.
 * PCB holes/optical pitch are sourced; future package envelopes are authored.
 */
export const lineQtrLayout={width:21,height:20,pcbThickness:1.02,componentProtrusion:1.5,mountDiameter:2.18,connectorDiameter:1.02,headerPitch:2.54,optimalOpticalGap:5,source:'https://www.pololu.com/product/4243/resources'}as const;
export const lineQtrMounts=[[-8,7.5],[8,7.5]]as const;
export const lineQtrOptics=[{channel:1,x:-8,y:2.15,role:'Left',uno:'A0'},{channel:3,x:0,y:2.15,role:'Centre',uno:'A1'},{channel:5,x:8,y:2.15,role:'Right',uno:'A2'}]as const;
export const lineQtrPads=[
 {id:'gnd',label:'GND',x:-6.35,y:-8.73,role:'Common logic return to Uno GND',connected:true,square:true},
 {id:'vcc',label:'VCC',x:-3.81,y:-8.73,role:'USB-fed Uno 5 V logic rail',connected:true},
 {id:'ctrl-odd',label:'CTRL ODD',x:-1.27,y:-8.73,role:'Default-enabled emitter control; left unconnected in this build',connected:false},
 {id:'out-1',label:'OUT1',x:1.27,y:-8.73,role:'Channel1 → Uno A0, mounted on the rover’s left',connected:true},
 {id:'out-3',label:'OUT3',x:3.81,y:-8.73,role:'Channel3 → Uno A1, mounted in the centre',connected:true},
 {id:'out-5',label:'OUT5',x:6.35,y:-8.73,role:'Channel5 → Uno A2, mounted on the rover’s right',connected:true},
 {id:'ctrl-even',label:'CTRL EVEN',x:-1.27,y:-6.19,role:'Unused auxiliary even-emitter control pad',connected:false},
 {id:'out-2',label:'OUT2',x:1.27,y:-6.19,role:'Unpopulated channel2 pad; not an optical channel on QTR-MD-03A',connected:false},
 {id:'out-4',label:'OUT4',x:3.81,y:-6.19,role:'Unpopulated channel4 pad; not an optical channel on QTR-MD-03A',connected:false},
]as const;
