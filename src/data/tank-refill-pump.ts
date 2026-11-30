const pumpParts=[
 ['pump-can','Pump DC motor','The motor remains outside the liquid path; its two terminals will connect to the separate driver output.'],
 ['pump-head','Fixed pump housing','Holds the silicone tube against a circular track. The external envelope follows the existing 3910 pump model.'],
 ['pump-rotor','Rotor carrier','Carries three rollers around the track. This cutaway is an authored teaching mechanism, not factory internal CAD.'],
 ['pump-rollers','Compression rollers','Successive moving contacts squeeze the tube to transport liquid. The preview shows illustrative 60 RPM, not measured motor speed.'],
 ['pump-tube','Internal silicone tube','The continuous bore keeps water separate from the motor. Its section deforms under the passing rollers.'],
 ['pump-inlet','Supply intake tube','The original inlet lead will join a submerged intake below the supply reserve sensor. External tubing is not installed yet.'],
 ['pump-outlet','Receiving tank outlet tube','The original outlet lead will join a fixed outlet above the receiving waterline, with an air gap. External tubing is not installed yet.'],
 ['pump-cover','Removable head cover','The closed cover shields the mechanism. The teaching cutaway reveals the rollers and tube.'],
 ['pump-positive','Positive motor terminal','Connect to MOSFET driver OUT+, supplied by independent 5 V motor power.'],
 ['pump-negative','Switched motor terminal','Connect to driver OUT−, the switched return. Uno D9 provides a control signal, not motor current.'],
 ['pump-mount','Bored pump mounting flange','Two real 3.7 mm bores at 50 mm pitch align with the prepared bracket.'],
] as const;
export const refillPump=[0,60,-20] as const;
export const refillPumpFoot={z:-85,width:74,depth:70,thickness:4};
export const refillPumpAnchors=[-28,28].map(x=>({x,z:-110}));
export const refillPumpParts=[
 ...pumpParts.map(([id,label,description])=>({id:'refill-'+id,label,description,connection:'Motor terminals → driver OUT+/OUT−; liquid remains inside the silicone bore. The current mechanism preview has no connected power or external tubing.'})),
 {id:'refill-pump-stand',label:'Prepared dry pump stand',description:'A raised bracket holds the motor between the tanks and below the electronics shelf. The metal frame is a prepared rigid subassembly.',connection:'Its foot is anchored to the work surface outside the spill tray.'},
 {id:'refill-pump-foot',label:'Pump stand foot',description:'A pierced base plate rests flat on the work surface, entirely behind the wet tray.',connection:'Two through-bolts clamp it to matching work-surface holes.'},
 ...[-1,1].flatMap((side,i)=>[{id:'refill-pump-flange-'+i,label:(side<0?'Left':'Right')+' flange fastener',description:'A screw, bored washer and rear nut retain the pump through its actual 50 mm-pitch flange holes.',connection:'The shank passes through the flange and bracket. This is a nominal M3 teaching fit, not thread/torque physics.'},{id:'refill-pump-anchor-'+i,label:(side<0?'Left':'Right')+' stand anchor',description:'The through-bolt joins the stand foot and work surface; its lower nut retains the stack.',connection:'Mechanical anchoring keeps the prepared stand from tipping forward.'}]),
];
