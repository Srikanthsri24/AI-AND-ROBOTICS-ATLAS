import {roomUnoHoles} from './room-uno-layout';
import {lineQtrMounts} from './line-qtr-layout';
import type {LineQtrPart} from './line-qtr-parts';

/** Authored classroom chassis, mm; not a particular manufacturer's chassis CAD.
 * +Z is forward. The true QTR footprint and source-layout Uno are unchanged. */
export const lineChassis = {
  bottom:30, top:33, halfWidth:65, rear:-100, front:88,
  wheelX:82, wheelY:32.5, wheelRadius:32.5, wheelWidth:26,
  motorX:52.5, motorY:29, axleZ:0,
  cradleInnerX:38.5, cradleOuterX:66.25, cradleStations:[-21,21],
  flangeX:26.5, casterZ:-82, casterRadius:10,
  uno:[0,41.8,0], sensor:[0,7.52,76],
} as const;
export const lineUnoMounts=roomUnoHoles.map((h,i)=>({
  id:`lf-uno-mount-${i+1}`, x:h.x-34.29, z:26.67-h.y,
}));
export const lineSensorMounts=lineQtrMounts.map(([x,y],i)=>({
  id:`lf-sensor-mount-${i+1}`,x,z:lineChassis.sensor[2]+y,
}));
export const lineCradles=([-1,1] as const).flatMap(side=>lineChassis.cradleStations.map((z,i)=>({
  key:`${side<0?'left':'right'}-${i?'front':'rear'}`,side,z,
})));

export const lineChassisParts=new Map<string,LineQtrPart>([
  {id:'lf-chassis-deck',label:'Notched line-follower chassis',description:'The 3 mm plate holds the controller and rear power supplies. Side cutouts clear both geared motors; the narrow nose has a real cable window. The two nose bores align with the specific QTR mounting holes. This is an authored compact teaching chassis, not a factory CAD claim.'},
  ...lineCradles.flatMap(c=>{
    const label=`${c.side<0?'Left':'Right'} ${c.z<0?'rear':'front'}`;
    return [
      {id:`lf-cradle-${c.key}`,label:`${label} motor cradle`,description:'The bored U cradle supports the gearbox from below. Its inboard flange bears on the underside of the chassis. A separate deck bolt and nut retain the flange; two blind clamp bores receive the upper retaining screws. The right front flange has a clearance notch around the nearby Uno post base screw.'},
      {id:`lf-cradle-${c.key}-deck-bolt`,label:`${label} cradle · deck bolt`,description:'The shank passes through the real deck and flange bores. Its head bears on the chassis top; the nut bears on the underside of the flange. Nominal thread envelopes omit fine helical threads and tightening torque.'},
      {id:`lf-cradle-${c.key}-deck-nut`,label:`${label} cradle · underside nut`,description:'The bored hex nut retains the cradle flange below the deck. Hold this nut while securing the corresponding deck bolt; it is not embedded in the acrylic plate.'},
      {id:`lf-clamp-${c.key}`,label:`${label} gearbox clamp`,description:'This bored crossbar seats on the top of the yellow gearbox. Its ends lie over the two cradle pillars. Tighten the separate retaining screws evenly; the motor output shaft and rear electrical tabs stay clear.'},
      ...['inner','outer'].map(k=>({id:`lf-clamp-${c.key}-${k}-screw`,label:`${label} clamp · ${k} screw`,description:'The separate M2 nominal screw passes through a true clamp bore and into the matching blind cradle bore. The clamp retains the motor case; this screw does not enter the gearbox. Threads and clamp force are represented by nominal mating envelopes.'})),
    ];
  }),
  ...(['left','right'] as const).flatMap(key=>[
    {id:`lf-drive-${key}-case`,label:`${key==='left'?'Left':'Right'} reduction gearbox`,description:'The yellow reduction case converts fast motor rotation into slower wheel torque. Two separate cradle clamps support it. The left motor will connect to driver channel A and the right motor to channel B; verify polarity with both wheels raised.'},
    {id:`lf-drive-${key}-can`,label:`${key==='left'?'Left':'Right'} brushed motor can`,description:'This metal motor can drives the attached reduction gears. It receives motor-pack current through the H-bridge, not from the Uno 5 V sensor rail. Its two separate rear tabs are the external electrical connection.'},
    ...['positive','negative'].map(p=>({id:`lf-drive-${key}-${p}`,label:`${key==='left'?'Left':'Right'} motor · ${p} tab`,description:'This exposed metal tab is a real motor terminal. Its paired motor lead will join the corresponding TB6612 output channel. The final raised-wheel polarity check determines forward rotation; changing PWM alone does not reverse the two terminals.'})),
    {id:`lf-drive-${key}-shaft`,label:`${key==='left'?'Left':'Right'} keyed output shaft`,description:'The D section keys the wheel hub to the reduction gearbox. A blind axial bore receives the wheel retaining screw. The shaft, hub and wheel rotate together; the gearbox case remains fixed in its clamps.'},
    {id:`lf-drive-${key}-wheel`,label:`${key==='left'?'Left':'Right'} treaded tyre and D-bored hub`,description:'The 65 mm nominal wheel has a rubber tread, recessed five-spoke hub and a true D-shaped bore. Slide the hub along its matching output shaft, then fit the separate washer and screw. This wheel’s rotation will follow its own signed travel.'},
    {id:`lf-drive-${key}-washer`,label:`${key==='left'?'Left':'Right'} wheel washer`,description:'This bored washer bears on the outer hub face and spreads the retaining-screw load. It keeps the hub on the keyed shaft without covering the tread.'},
    {id:`lf-drive-${key}-screw`,label:`${key==='left'?'Left':'Right'} wheel retaining screw`,description:'The screw enters the blind shaft bore through the separate washer. Its recessed head prevents outward wheel withdrawal. Fine threads and torque are not simulated.'},
  ]),
  {id:'lf-caster-fork',label:'Rear caster fork',description:'The bored fork supports the small unpowered rear wheel. A separate axle passes through the fork and wheel. Its upper bearing sleeve carries the chassis load and permits swivel.'},
  {id:'lf-caster-wheel',label:'Passive rear caster wheel',description:'This 20 mm diameter tyre rolls freely on the track. Its actual central bore surrounds the separate axle. It supports the rear of the robot without an electrical connection.'},
  {id:'lf-caster-axle',label:'Rear caster axle bolt',description:'The horizontal axle passes through both fork cheeks and the wheel bore. Its head seats on the left cheek; a separate washer and nut retain it on the right. Leave the wheel free to rotate.'},
  {id:'lf-caster-axle-washer',label:'Caster axle washer',description:'The bored washer bears on the right fork cheek, clear of the rolling tyre. The axle nut seats against it.'},
  {id:'lf-caster-axle-nut',label:'Caster axle nut',description:'This separate bored nut retains the axle outside the fork. It should secure the axle without squeezing the wheel between the cheeks.'},
  {id:'lf-caster-bearing',label:'Caster swivel sleeve',description:'This bored sleeve spans the gap from fork top to chassis underside. Its central opening surrounds the vertical stem. It supports the rear deck at the same floor height as both drive tyres.'},
  {id:'lf-caster-stem',label:'Caster stem and lower head',description:'The vertical stem passes through the fork, bearing sleeve and chassis bore. Its lower head carries the fork; the separate upper washer and nut retain the deck.'},
  {id:'lf-caster-top-washer',label:'Caster deck washer',description:'This bored ring bears directly on the chassis top around the stem bore. It spreads the upper nut load without filling the stem opening.'},
  {id:'lf-caster-stem-nut',label:'Caster upper retaining nut',description:'The bored hex nut retains the stem above the deck washer. The fork remains a separate swivel assembly. Nominal thread clearances omit fine threads and torque.'},
  ...lineUnoMounts.flatMap((m,i)=>[
    {id:m.id+'-post',label:`Uno insulating post ${i+1}`,description:'This bored 8 mm hex post aligns with an actual source-layout Uno mounting hole. Its bottom bears on the chassis; its top bears on the PCB underside. It keeps solder joints above the plate.'},
    {id:m.id+'-base-screw',label:`Uno post base screw ${i+1}`,description:'This separate screw passes up through the prepared deck bore into the insulating post. Its head bears on the deck underside; it secures the support before the Uno is lowered.'},
    {id:m.id+'-screw',label:`Uno retaining screw ${i+1}`,description:'The nominal M2 screw passes through the real Uno mounting hole and into the insulating post. Its head bears on the PCB top. The post is part of the prepared captive mounting kit; fine threads and preload are not simulated.'},
  ]),
  ...lineSensorMounts.flatMap((m,i)=>[
    {id:m.id+'-post',label:`Sensor height post ${i+1}`,description:'This bored insulating post spans from the sensor back to the nose underside. Its nominal 22.48 mm model height places the optical package’s lowest face 5 mm above the track. It clears the sensor’s actual optical channels and header.'},
    {id:m.id+'-top-screw',label:`Sensor nose screw ${i+1}`,description:'This separate screw passes down through the nose bore into the top of the height post. Its head bears on the chassis top. The central cable window remains open.'},
    {id:m.id+'-bottom-screw',label:`Sensor PCB screw ${i+1}`,description:'This screw passes up through the real sensor mounting hole into the lower end of the height post. Its head bears on the optical-side PCB rim, clear of the infrared windows. Align the holes before fitting; do not cover the three sensor packages.'},
  ]),
].map(p=>[p.id,p]));
