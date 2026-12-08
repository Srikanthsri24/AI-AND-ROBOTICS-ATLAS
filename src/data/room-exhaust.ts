import {Path,Shape} from 'three';
/** Nominal classroom 40 × 40 × 10 mm two-wire axial fan. This authored
 * dimensional model is not a manufacturer CAD file or an airflow certificate. */
export const roomExhaustSpec={width:40,depth:10,aperture:17.5,rotorRadius:16.5,bladeBottom:4.8,bladeTop:5.6,guardZ:12.5,screwRadius:1.5,nutBoreRadius:1.55,boreRadius:1.7} as const;
export const roomExhaustHoles=[[-16,-16],[16,-16],[16,16],[-16,16]] as const;
export const roomExhaustParts:readonly(readonly[string,string,string])[]=[
 ['room-fan-case','Fan frame','The moulded frame holds the motor and keeps the rotor aligned. Four open mounting bores align with the room wall, guard and screws. It does not rotate.'],
 ['room-fan-motor','Brushless fan motor','The central fixed motor housing sits on four rear supports. The driver switches its independent 5 V supply; the Uno D6 pin provides only the control signal.'],
 ['room-fan-rotor','Seven-blade rotor','The curved blades rotate with the hub when the driver and fan supply are connected. The moving blades remain behind the guard. Spin is illustrative, not a measured RPM.'],
 ['room-fan-guard','Interior finger guard','The fixed front guard covers the rotating blades while leaving air passages. Its four mounting holes share the fan and wall bolt pattern. Four bored spacers support it above the frame.'],
 ...roomExhaustHoles.flatMap<readonly[string,string,string]>((_,i)=>[
  ['room-fan-spacer-'+i,'Guard spacer '+(i+1),'This bored 1.8 mm spacer bears between the fan frame and guard. Its open centre aligns with the M3 shaft; it closes the clamping stack without pressing the guard into the blades.'],
  ['room-fan-screw-'+i,'M3 retaining screw '+(i+1),'This 20 mm shaft passes through an actual open guard bore, spacer, fan and prepared wall. Its head bears on the guard; a separate bored washer and nut retain its rear end.'],
  ['room-fan-washer-'+i,'Rear washer '+(i+1),'This bored washer sits against the outside of the prepared 2 mm wall and spreads its nut load. The screw shaft passes through its open centre; it is not a solid decorative disk.'],
  ['room-fan-nut-'+i,'Rear M3 nut '+(i+1),'This hollow hexagonal nut retains its own screw behind the washer. The shaft extends beyond the nut in the model. Its unthreaded teaching bore has a 0.05 mm radial gap around the nominal shaft so the fitting animation does not intersect it. Fine threads, tightening torque and cardboard crushing are not simulated.'],
 ]),
 ['room-fan-red','Fan positive pigtail','This factory-fitted red insulated lead connects to the driver load-positive terminal. It carries motor supply current, not a direct GPIO signal.'],
 ['room-fan-black','Fan switched-return pigtail','This factory-fitted black insulated lead connects to the MOSFET switched load return. Switching that path completes the motor circuit.'],
];
export function roomExhaustPlate(aperture:number=roomExhaustSpec.aperture){
 const s=new Shape(),r=3;s.moveTo(-20+r,-20);s.lineTo(20-r,-20);s.quadraticCurveTo(20,-20,20,-20+r);s.lineTo(20,20-r);s.quadraticCurveTo(20,20,20-r,20);s.lineTo(-20+r,20);s.quadraticCurveTo(-20,20,-20,20-r);s.lineTo(-20,-20+r);s.quadraticCurveTo(-20,-20,-20+r,-20);
 for(const[x,y,radius]of [[0,0,aperture],...roomExhaustHoles.map(([x,y])=>[x,y,roomExhaustSpec.boreRadius])]){const h=new Path();h.absarc(x,y,radius,0,Math.PI*2,true);s.holes.push(h);}return s;
}
export function roomExhaustBlade(){const s=new Shape();s.moveTo(4.6,-1.2);s.quadraticCurveTo(11,-5.4,16.25,-2.8);s.quadraticCurveTo(16.6,-1.4,16.45,.4);s.quadraticCurveTo(10.2,-1.2,4.6,1.1);s.closePath();return s;}
