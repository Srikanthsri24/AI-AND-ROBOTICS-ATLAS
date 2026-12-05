import {bluetoothCarMountPoints} from './bluetooth-car-layout';
export const parkingBoardMounts=bluetoothCarMountPoints().filter(m=>!m.name.startsWith('bluefruit')).map((m,index)=>({
 id:index<4?'uno-'+index:'driver-'+(index-4),name:index<4?'Uno mounting corner '+(index+1):'Driver mounting corner '+(index-3),x:m.at[0]*50,z:m.at[2]*50,boardBottom:m.at[1]*50-7,boardTop:m.top*50-7,
 plateBottom:38.5,plateTop:42.5,postOuter:2.15,postBore:1.25,shaftRadius:1,shaftLength:14,washerHeight:1,washerOuter:2.4,washerBore:1.15,headRadius:1.9,headHeight:1.6,nutOuter:2.31,nutBore:1.1,nutHeight:1.6,
}));
export const parkingBoardMountParts=parkingBoardMounts.flatMap(m=>[
 {id:'parking-mount-spacer-'+m.id,label:m.name+' · insulating spacer',why:'This bored 5.7 mm teaching spacer bears between the chassis top and the underside of the PCB. Its 2.5 mm bore clears the M2 bolt; the PCB stays above the plate and its solder joints cannot touch the acrylic.'},
 {id:'parking-mount-bolt-'+m.id,label:m.name+' · M2 bolt & top washer',why:'The M2 × 14 mm teaching bolt passes through the 1 mm insulating top washer, PCB, bored spacer and chassis. The thicker top washer leaves the underside tip clear of the motor case. Fit the board before inserting this bolt.'},
 {id:'parking-mount-nut-'+m.id,label:m.name+' · lower hex nut',why:'The separate M2 teaching nut seats against the underside of the plate. It retains the through-bolt after the board and spacer are aligned. Hold this nut while gently tightening the top screw; do not bend the PCB.'},
]);
