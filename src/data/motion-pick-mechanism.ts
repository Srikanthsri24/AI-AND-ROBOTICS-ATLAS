/** Authored laminated-card micro-servo mechanism, millimetres/radians.
 * These are fit/kinematic dimensions, not vendor CAD or a payload rating. */
export const motionMechanism={pivotY:115,armLength:75,armSideX:22,palmZ:-12,jawPivotX:36,jawPivotZ:-20,fingerLength:50,tendonLever:12,guideX:6,guideZ:-32,reelRadius:6,cardLayer:1,cardThickness:3};
/** Diagonal paired horn bores avoid the fixed gearbox cover screw heads through 70–112°. */
export const motionHornBolts=([-1,1] as const).map(side=>[side*4.5*Math.sin(70*Math.PI/180),side*4.5*Math.cos(70*Math.PI/180)] as const);
export type MotionPoint=readonly[number,number,number];
export function motionLiftPose(angle:number){
 if(!Number.isFinite(angle)||angle<70||angle>112)throw new RangeError('Lift command must remain in the retained70…112° range');
 const rad=(angle-110)*Math.PI/180,m=motionMechanism;
 return{angle:rad,tip:[0,m.pivotY+m.armLength*Math.sin(rad),-m.armLength*Math.cos(rad)] as MotionPoint};
}
/** Each groove winds the same cable amount. The jaw angle is solved from
 * the actual moving eyelet-to-guide distance, not a visual gap interpolation. */
export function motionJawPose(angle:number){
 if(!Number.isFinite(angle)||angle<70||angle>110)throw new RangeError('Jaw command must remain in the retained70…110° range');
 const m=motionMechanism,turn=(angle-70)*Math.PI/180,takeUp=m.reelRadius*turn,openLength=m.jawPivotX-m.guideX,target=openLength-takeUp;
 const length=(theta:number)=>Math.hypot(openLength-m.tendonLever*Math.sin(theta),m.tendonLever*(1-Math.cos(theta)));
 let lo=0,hi=Math.PI/3;for(let i=0;i<60;i++){const mid=(lo+hi)/2;if(length(mid)>target)lo=mid;else hi=mid;}
 const theta=(lo+hi)/2;
 return{theta,turn,takeUp,branchLength:length(theta),contactGap:2*(m.jawPivotX-45*Math.sin(theta)-6*Math.cos(theta))};
}
export function motionJawEyelet(side:-1|1,theta:number):MotionPoint{
 const m=motionMechanism;return[side*(m.jawPivotX-m.tendonLever*Math.sin(theta)),side<0?9.2:12.7,m.jawPivotZ-m.tendonLever*Math.cos(theta)];
}
export function motionJawGuide(side:-1|1):MotionPoint{return[side*motionMechanism.guideX,side<0?9.2:12.7,motionMechanism.guideZ];}
/** Local point on the gripper carrier → fixed rover coordinates. */
export function motionMechanismPoint(point:MotionPoint,lift:number):MotionPoint{
 const p=motionLiftPose(lift),[x,y,z]=point,c=Math.cos(p.angle),s=Math.sin(p.angle);return[x,p.tip[1]+y*c-z*s,p.tip[2]+y*s+z*c];
}
export const motionMechanismParts=[
 ...(['lift','jaw'] as const).flatMap(joint=>[
  {id:`motion-${joint}-servo-case`,label:`${joint==='lift'?'Lift':'Jaw'} micro-servo case`,description:`The authored SG90-size motor/controller housing stays fixed in its mount. Its separate regulated5V supply is not Uno logic power. D${joint==='lift'?9:10} requests position; actual shaft response is separate from the sketch request.`},
  {id:`motion-${joint}-servo-ears`,label:`${joint==='lift'?'Lift':'Jaw'} servo mounting ears`,description:'Two drilled ears retain the fixed case. Their holes align with the matching insulating supports or carrier bores and separate mounting screws.'},
  {id:`motion-${joint}-servo-gearcase`,label:`${joint==='lift'?'Lift':'Jaw'} reduction gearbox cover`,description:'The blue cover supports the output and enclosed reduction gears. The model shows the housing envelope, not internal gear dynamics or a measured torque rating.'},
  {id:`motion-${joint}-servo-shaft`,label:`${joint==='lift'?'Lift':'Jaw'} splined output`,description:joint==='lift'?'The splined shaft drives the matching lift horn and the two rigidly joined card links.':'The splined shaft drives the matching two-groove reel. Both cable branches enter the same winding side so one rotation closes both jaws.'},
  {id:`motion-${joint}-servo-relief`,label:`${joint==='lift'?'Lift':'Jaw'} cable exit`,description:'The three-wire lead exits this fixed strain relief. Ground returns to the separate servo source and common signal reference; red receives regulated5V; the third conductor receives the named Uno position signal. The lead is added by the wiring assembly, not implied by this bare mechanism.'},
  {id:`motion-${joint}-servo-mounts`,label:`${joint==='lift'?'Lift':'Jaw'} case mounting hardware`,description:joint==='lift'?'Two bored insulating spacers bridge the micro-servo mounting ears and left pivot tower. Separate screws align with the actual ear, spacer and tower holes.':'Two mounting screws pass through the actual servo-ear and carrier holes. They retain the stationary case independently of the rotating reel.'},
 ]),
 {id:'motion-lift-base',label:'Laminated lift base',description:'Three card layers make a wide foot. The four open mounting holes transfer the lightweight mechanism load to the rover deck. Keep all actuator power off while fitting it.'},
 {id:'motion-lift-towers',label:'Fixed card pivot towers',description:'The two laminated supports hold a common horizontal pivot115mm above the floor. They stay fixed while the two lift links turn. Their open bores clear the shaft and passive pivot.'},
 {id:'motion-lift-links',label:'Paired75mm lift links',description:'The left link couples to the lift servo horn; the right follows the same axis. A rigid front carrier ties them together. Layered card and open pivot holes remain visible.'},
 {id:'motion-lift-pivot',label:'Passive lift pivot and retention',description:'The right-side pin passes through the link and fixed tower. The head and retaining washer keep it in the bore while leaving the link free to turn. The opposite side is driven by the servo spline.'},
 {id:'motion-lift-horn',label:'Lift output horn and attachment',description:'This 12 mm diameter splined horn and raised centre hub couple the lift servo to the left card link. The centre retaining head seats on the hub and clears the larger link bore; two diagonal bolts clamp the 4.2 mm horn/link stack. Their 0.8 mm low-profile nuts and angled hole pattern clear the fixed gearbox cover screws through the retained lift range. Fit the unloaded horn at the checked70° low position; a110° request places the authored links horizontal. D9 requests position, not measured joint angle.'},
 {id:'motion-grip-palm',label:'Moving gripper carrier',description:'This laminated plate joins both lift links and carries the second micro-servo. Its actual opening clears the servo gearbox, and its mounting bores align with the servo ears. It tilts with this single-pivot lift.'},
 {id:'motion-grip-carrier-fasteners',label:'Four link-to-carrier retaining pins',description:'Two fasteners on each side align the actual link and carrier-tab holes10mm apart. These two-point attachments keep the carrier rigidly aligned with the lift links instead of inventing a level parallelogram.'},
 {id:'motion-grip-pivots',label:'Two jaw pivot pins',description:'Separate vertical pins retain the two moving fingers above the carrier. Each finger turns around its own bore instead of sliding through the block.'},
 ...([-1,1] as const).map(side=>({id:'motion-grip-finger-'+(side<0?'left':'right'),label:(side<0?'Left':'Right')+' layered card finger',description:'This50mm finger pivots inward when its tendon branch is wound. The forward eyelet moves toward the fixed guide. Its opposite finger mirrors this rotation; neither is teleported toward the payload.'})),
 ...([-1,1] as const).map(side=>({id:'motion-grip-pad-'+(side<0?'left':'right'),label:(side<0?'Left':'Right')+' soft foam contact pad',description:'The soft face is attached to the inner side of the finger. The real model geometry defines its position. Picking later requires aligned opposing contact; a Close command by itself is not a capture.'})),
 {id:'motion-grip-reel',label:'Two-groove tendon reel',description:'The jaw servo winds two separate equal-radius grooves. Its wide centre-screw head bears on the reel top and the shaft engages the servo bore, without an external nut inside the gearbox. From70° to110°, each6mm-radius groove takes up4.19mm of cable. The changing eyelet-to-guide length determines the two jaw angles.'},
 {id:'motion-grip-guides',label:'Fixed tendon guide eyes',description:'The two guide eyes sit on the carrier ahead of the reel. Each branch approaches its groove tangentially. The 9.2 mm and 12.7 mm guide heights keep the two cables and adjacent guide rings separate.'},
 ...([-1,1] as const).map(side=>({id:'motion-grip-tendon-'+(side<0?'left':'right'),label:(side<0?'Left':'Right')+' closing tendon',description:'This branch runs from the finger eyelet through its fixed guide to its own reel groove. Its split stops bear against the finger eyelet and a keyhole pocket in the reel. Shortening the free span is balanced by cable winding onto the reel; the companion branch moves the opposite finger.'})),
 {id:'motion-grip-return',label:'Elastic jaw return',description:'An elastic return on each jaw loops around two capped round anchor posts. The band biases the finger open when the reel pays out the tendon. The authored model illustrates the mechanism; it does not claim measured spring stiffness, servo torque or friction.'},
];
