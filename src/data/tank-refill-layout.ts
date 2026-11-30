/** Distinct two-tank teaching installation. Dimensions are millimetres. */
export const refillTank={width:43,depth:43,height:75,wall:2.4,bottom:10,usableHeight:60};
export const refillFloorY=refillTank.bottom+refillTank.wall;
export const refillCapacityMl=(refillTank.width-2*refillTank.wall)*(refillTank.depth-2*refillTank.wall)*refillTank.usableHeight/1000;
export const refillSurfaceY=(percent:number)=>{if(!Number.isFinite(percent)||percent<0||percent>100)throw new RangeError('Illustrated level must be 0–100 percent');return refillFloorY+refillTank.usableHeight*percent/100;};
export const refillSensors=[
 {id:'source',label:'Supply reserve sensor',tank:'source',x:-70,percent:15,bit:4,pin:'D4',why:'Blocks the pump command when the supply drops below the intake reserve.'},
 {id:'lower',label:'Receiving lower sensor',tank:'target',x:70,percent:30,bit:1,pin:'D2',why:'A dry lower mark requests filling after the input pattern settles for 200 ms.'},
 {id:'upper',label:'Receiving upper sensor',tank:'target',x:70,percent:75,bit:2,pin:'D3',why:'A wet upper mark immediately stops the command and clears settled fill demand.'},
] as const;
export function refillWetBits(sourcePercent:number,targetPercent:number){refillSurfaceY(sourcePercent);refillSurfaceY(targetPercent);return refillSensors.reduce((bits,s)=>bits|((s.tank==='source'?sourcePercent:targetPercent)>=s.percent?s.bit:0),0);}
export const refillWetParts=[
 {id:'refill-bench',label:'Two-tank work surface',description:'A rigid base separates the wet tray from the raised dry electronics area.',connection:'Mechanical support only; no conductor is connected to it.'},
 {id:'refill-tray',label:'Spill tray',description:'A separate wet area supports the small tanks. Electronics sit on a raised dry shelf; power wiring is still absent.',connection:'The tray is mechanical containment; it is not circuit ground.'},
 ...(['source','target'] as const).flatMap(role=>[{id:'refill-'+role+'-tank',label:role==='source'?'Supply tank':'Receiving tank',description:'Open-top nonmetal tank with 2.4 mm walls. The sensor sits against the outside; water stays inside.',connection:'The supply feeds the pump intake; the receiving tank accepts the outlet above its waterline.'},{id:'refill-'+role+'-water',label:(role==='source'?'Supply':'Receiving')+' water',description:'The displayed surface is an illustrated quantity, not a continuous depth reading from these sensors.',connection:'Only the three wet/dry threshold states reach the Uno.'}]),
 ...refillSensors.flatMap(s=>[
 {id:'refill-'+s.id+'-case',label:s.label+' · housing',description:'Sealed SEN0485 housing with nominal 10.6 × 16.9 × 4 mm envelope. '+s.why,connection:'Green OUT → '+s.pin+'; red VCC → Uno 5 V; black GND → common ground. The factory lead reaches its matching dry socket; jumper extensions to the Uno are not fitted yet.'},
 {id:'refill-'+s.id+'-face',label:s.label+' · sensing face',description:'The flat face contacts the outer tank wall at the marked threshold. It detects conductive liquid through the thin nonmetal wall.',connection:'Wet pulls OUT LOW. It does not report a percentage depth.'},
 {id:'refill-'+s.id+'-potting',label:s.label+' · sealed lead exit',description:'The back is encapsulated around the original three-conductor lead. Internal circuitry is not exposed.',connection:'The factory lead stays sealed to this housing and ends at a dry socket. Fit separate extensions without cutting it.'},
 ])
];
