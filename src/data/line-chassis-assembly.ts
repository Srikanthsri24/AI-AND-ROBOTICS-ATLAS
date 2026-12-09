import {lineCradles,lineUnoMounts,lineSensorMounts} from './line-chassis-layout';
export type LineMechanicalStep={id:string;label:string;part:string;offset:[number,number,number];turn?:boolean;instruction:string};
const step=(id:string,part:string,offset:[number,number,number],instruction:string,turn=false):LineMechanicalStep=>({id,label:instruction.split('.')[0],part,offset,instruction,turn});
export const lineMechanicalSteps:LineMechanicalStep[]=[
 ...lineCradles.map(c=>step('lf-cradle-'+c.key,'lf-cradle-'+c.key,[0,-12,0],`Raise the ${c.key.replace('-',' ')} cradle under the notched deck. Align its flange bore before fitting the separate deck bolt.`)),
 ...lineCradles.map(c=>step(`lf-cradle-${c.key}-deck-bolt`,`lf-cradle-${c.key}-deck-bolt`,[0,14,0],'Lower the deck bolt through the aligned chassis and cradle bores. Hold it in place for the underside nut.')),
 ...lineCradles.map(c=>step(`lf-cradle-${c.key}-deck-nut`,`lf-cradle-${c.key}-deck-nut`,[0,-8,0],'Raise the underside nut onto the deck bolt. Its upper face bears on the cradle flange; nominal rotation illustrates fastening, not tightening torque.',true)),
 ...(['left','right']as const).map(key=>step(`lf-${key}-motor-kit`,`lf-drive-${key}-case`,[0,65,0],`Lower the ${key} geared motor into its two cradles. The yellow case seats on the cradle bottoms; the metal can points rearward and the D shaft points outward.`)),
 ...lineCradles.map(c=>step(`lf-clamp-${c.key}`,`lf-clamp-${c.key}`,[0,16,0],'Lower the gearbox clamp onto its two pillars and the case top. Keep both bored ends aligned; leave the output shaft free.')),
 ...lineCradles.flatMap(c=>['inner','outer'].map(k=>step(`lf-clamp-${c.key}-${k}-screw`,`lf-clamp-${c.key}-${k}-screw`,[0,14,0],'Fit the separate clamp screw into its matching blind pillar bore. Tighten the pair evenly; do not squeeze or distort the gearbox case.',true))),
 ...(['left','right']as const).flatMap(key=>{
  const side=key==='left'?-1:1;
  return [
   step(`lf-drive-${key}-wheel`,`lf-drive-${key}-wheel`,[side*28,0,0],`Slide the ${key} D-bored hub along its matching flat shaft. Push to the shoulder; do not force a round bore over a keyed shaft.`),
   step(`lf-drive-${key}-washer`,`lf-drive-${key}-washer`,[side*30,0,0],'Slide the bored wheel washer onto the shaft end. Its inner face bears on the outer hub.'),
   step(`lf-drive-${key}-screw`,`lf-drive-${key}-screw`,[side*32,0,0],'Fit the recessed wheel screw through the washer into the blind shaft bore. The wheel stays keyed to the shaft and clear of the motor clamps.',true),
  ];
 }),
 step('lf-caster-kit','lf-caster-fork',[0,-12,0],'With the chassis supported above the bench, raise the prepared caster kit through the rear stem bore. The wheel, axle, fork and sleeve are supplied assembled; their actual separate parts remain inspectable.'),
 step('lf-caster-top-washer','lf-caster-top-washer',[0,18,0],'Lower the bored deck washer around the caster stem. It bears directly on the deck top.'),
 step('lf-caster-stem-nut','lf-caster-stem-nut',[0,20,0],'Fit the upper caster nut against its washer. Check that the fork swivels and the small wheel rolls freely.',true),
 ...lineUnoMounts.map(m=>step(m.id+'-post',m.id+'-post',[0,16,0],'Place the bored insulating post over its prepared deck hole. Its bottom sits on the plate and its top supports the Uno PCB.')),
 ...lineUnoMounts.map(m=>step(m.id+'-base-screw',m.id+'-base-screw',[0,-10,0],'Fit the post base screw from below the deck into the insulating support. The separate screw retains the support before the controller is added.',true)),
 step('lf-uno-kit','room-uno-pcb',[0,55,0],'Lower the prepared Uno onto all four insulating posts. Match the actual source-layout mounting holes; do not rest the solder joints on the chassis.'),
 ...lineUnoMounts.map(m=>step(m.id+'-screw',m.id+'-screw',[0,14,0],'Fit the Uno retaining screw through the PCB hole into its post. The head seats on the PCB rim; the support maintains solder clearance.',true)),
 ...lineSensorMounts.map(m=>step(m.id+'-post',m.id+'-post',[0,-10,0],'Raise the sensor height post against the nose underside. Align the real mounting bore and leave the central cable window open.')),
 ...lineSensorMounts.map(m=>step(m.id+'-top-screw',m.id+'-top-screw',[0,16,0],'Lower the nose screw into the top of the sensor height post. Its head bears on the nose plate, away from the cable window.',true)),
 step('lf-sensor-kit','lf-qtr-pcb',[0,-5,0],'Raise the prepared sensor PCB onto the two posts with the optical packages facing down. Channels 1, 3 and 5 are left, centre and right when looking forward.'),
 ...lineSensorMounts.map(m=>step(m.id+'-bottom-screw',m.id+'-bottom-screw',[0,-7,0],'Fit the sensor PCB screw upward through the real mounting hole into the post. Its head clears the three optical packages. The lowest package face is 5 mm above the track.',true)),
];
export type LineMechanicalState={current:number;completed:number;progress:number;playing:boolean};
export const lineMechanicalInitial=():LineMechanicalState=>({current:0,completed:0,progress:0,playing:false});
export function lineMechanicalTick(s:LineMechanicalState,ms:number):LineMechanicalState{
 if(!Number.isFinite(ms)||ms<0)throw new RangeError('Use finite non-negative fitting time.');
 if(!s.playing||s.completed>s.current)return s;
 const progress=Math.min(1,s.progress+ms/2200);
 return {...s,progress,completed:progress===1?s.current+1:s.completed,playing:progress<1};
}
export function lineMechanicalNext(s:LineMechanicalState):LineMechanicalState{
 return s.completed===s.current+1&&s.current<lineMechanicalSteps.length-1?{current:s.current+1,completed:s.completed,progress:0,playing:false}:s;
}
export function lineMechanicalPose(s:LineMechanicalState,id:string){
 const i=lineMechanicalSteps.findIndex(step=>step.id===id);if(i<0)return{visible:true,offset:[0,0,0]as[number,number,number],turn:0};
 const step=lineMechanicalSteps[i],p=i<s.completed?1:i===s.current?s.progress:0,e=p*p*(3-2*p);
 return{visible:i<=s.current||i<s.completed,offset:step.offset.map(v=>v*(1-e))as[number,number,number],turn:step.turn?Math.max(0,Math.min(1,(p-.7)/.3))*Math.PI*4:0};
}
