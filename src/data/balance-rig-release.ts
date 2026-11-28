import{balanceRigPose}from'./balance-support-rig';
/** Manual, sources-OFF transfer; the upright pose is hand-held, not balancing. */
export const balanceRelease={lift:100,jigTravel:400}as const;
export const balanceReleaseStages=[
 {label:'Retract the USB-side pressure pad',why:'Switch both sources OFF. Hold the chassis level while backing off the upper pressure screw; the lower pad still supports the plate.'},
 {label:'Loosen the USB-side foot anchors',why:'Keep holding the chassis. Release the two rail anchors only after the pressure pad is clear.'},
 {label:'Slide the USB-side carrier out',why:'Slide the open carrier away from the plate. Its captive nuts stay in their rails; do not pull a closed jaw across the acrylic.'},
 {label:'Retract the sensor-side pressure pad',why:'Support the frame by hand and retract the opposite pressure screw before releasing its foot.'},
 {label:'Loosen the sensor-side foot anchors',why:'Release both foot anchors. The four padded posts continue to carry the lower plate.'},
 {label:'Slide the sensor-side carrier out',why:'Move the second open carrier away. Both jaws must be clear before lifting the wired frame.'},
 {label:'Lift the whole wired robot clear',why:'Lift the chassis upright by hand. The tyres rise above the tallest retracted clamp. Keep the USB source, battery and all wires attached to the chassis.'},
 {label:'Slide the empty support jig aside',why:'Continue holding the robot above the jig. Move the complete base, posts and both carriers 400 mm sideways; no part of the jig passes through a tyre.'},
 {label:'Lower onto the floor, still holding upright',why:'Lower the robot vertically onto its tyres while holding its chassis upright. Both sources remain OFF. It is not balancing yet; floor startup, polarity and feedback checks follow.'},
]as const;
export function balanceReleasePose(step:number,progress:number){if(!Number.isInteger(step)||step<0||step>=balanceReleaseStages.length||!Number.isFinite(progress)||progress<0||progress>1)throw new RangeError('Invalid support release placement');const e=progress*progress*(3-2*progress),rigStep=step<6?6-step:1,rigProgress=step<6?1-progress:0;return{rigStep,rigProgress,clamps:balanceRigPose(rigStep,rigProgress).clamps,robotLift:step<6?30:step===6?30+(balanceRelease.lift-30)*e:step===7?balanceRelease.lift:balanceRelease.lift*(1-e),jigX:step<7?0:step===7?balanceRelease.jigTravel*e:balanceRelease.jigTravel,heldByHand:true,sourcesOff:true};}
