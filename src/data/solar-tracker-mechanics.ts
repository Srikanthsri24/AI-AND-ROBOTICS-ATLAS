/** Authored SG90/nylon-kit teaching envelopes in mm. Published kit extents
 * and panel dimensions are retained; interior fits are not manufacturer CAD. */
export type TrackerPoint = [number, number, number];
export const trackerMechanics = {
  base: [37,3,33] as TrackerPoint,
  baseHoles: [[-15,0,-13],[15,0,-13],[-15,0,13],[15,0,13]] as TrackerPoint[],
  panShaft: [0,6,0] as TrackerPoint,
  tiltPivot: [0,55,15] as TrackerPoint,
  topPlatform: [38,1.5,36] as TrackerPoint,
  platformTop: 67,
  panel: [65.5,3.1,65.5] as TrackerPoint,
  panelLocalBottom: 13.5,
  payloadOffset: -8,
  panLimits: [45,135] as const,
  tiltLimits: [55,125] as const,
};
const radians=(n:number)=>n*Math.PI/180;
export function trackerMechanicalPose(pan:number,tilt:number,tiltIndex=0){
  if(!Number.isFinite(pan)||!Number.isFinite(tilt)||!Number.isFinite(tiltIndex))throw new RangeError('Use finite servo degrees');
  return {yaw:radians(Math.max(45,Math.min(135,pan))-90),tilt:radians(Math.max(55,Math.min(125,tilt))-90+tiltIndex)};
}
export function trackerMovingPoint(point:TrackerPoint,pan:number,tilt:number):TrackerPoint {
  const a=trackerMechanicalPose(pan,tilt),[x,y,z]=point;
  const ry=y*Math.cos(a.tilt)-z*Math.sin(a.tilt),rz=y*Math.sin(a.tilt)+z*Math.cos(a.tilt)+15;
  return [x*Math.cos(a.yaw)+rz*Math.sin(a.yaw),ry+55,-x*Math.sin(a.yaw)+rz*Math.cos(a.yaw)];
}
export const trackerMechanicalParts = [
  ['tracker-base','Four-hole nylon base','The 37 × 33 mm base stays fixed to the bench. Its four open fixing holes are on 30 × 26 mm centres.'],
  ['tracker-pan-horn','Fixed pan horn','The trimmed white cross horn is attached to the base. The pan servo housing and its surrounding cradle turn around this fixed shaft.'],
  ['tracker-pan-shaft','Pan output spline','This white output shaft seats in the fixed pan horn. The inverted servo housing turns around its anchored output axis.'],
  ['tracker-pan-retainer','Short pan shaft screw','The short central screw retains the horn on the spline. A long mounting screw must not be substituted into the servo output.'],
  ['tracker-pan-left','Left pan cradle half','One of the two molded shells encloses the inverted pan servo and supports the tilt pivot. The large opening clears the servo body.'],
  ['tracker-pan-right','Right pan cradle half','The matching shell closes the pan cradle. Its upper fork supports the stationary tilt horn.'],
  ['tracker-pan-join-0','Front cradle joining screw','Joins the two molded cradle halves. This factory-prepared fixing is separate from the pan output screw.'],
  ['tracker-pan-join-1','Rear cradle joining screw','Retains the rear cradle seam. Together the two screws keep the moving cradle around the pan servo.'],
  ['tracker-tilt-horn','Fixed tilt horn','The trimmed horn stays with the pan cradle. The tilt servo shaft engages it while the servo case and platform tilt together.'],
  ['tracker-tilt-shaft','Tilt output spline','Shares the same axis as the opposite support pin. Its tip seats inside the fixed tilt horn rather than passing through a solid bracket.'],
  ['tracker-tilt-retainer','Short tilt shaft screw','Retains the output spline in the fixed tilt horn. It follows pan motion but not platform tilt.'],
  ['tracker-tilt-pivot','Opposite support pin','Supports the other side of the platform on the same axis as the servo shaft. Its pin fits through the real carrier bore.'],
  ['tracker-tilt-carrier','Moving tilt platform','The top platform and its servo mounting window move as one part. The servo case is fixed to this carrier; its output is held by the pan cradle.'],
  ['tracker-tilt-mount-0','Upper tilt servo fixing','Passes through the first servo ear into the carrier mounting land. The body itself clears the carrier window.'],
  ['tracker-tilt-mount-1','Lower tilt servo fixing','Retains the second ear. Both ear screws move with the case and platform, keeping the motor supported on the tilt axis.'],
  ['tracker-backing','Lightweight panel backing','A thin insulated backing spreads the panel load over the 38 × 36 mm top. Keep the panel centred rather than hanging it off one edge.'],
  ['tracker-panel','P123 ETFE panel','The photo-matched 65.5 mm square panel is the moving target. Its output is not connected to Uno power or the separate servo supply.'],
  ['tracker-panel-insulation','Insulated panel output pads','This P123 has two rear solder pads, not a factory output connector. Separate insulating patches cover the unused pads in this tracking lesson.'],
  ...(['pan','tilt'] as const).flatMap(axis=>[
    [`tracker-${axis}-case`,`${axis==='pan'?'Pan':'Tilt'} SG90 case`,'Translucent blue molded walls surround the factory motor and control assembly. This is an authored SG90-size envelope, not an exploded electronics assembly.'],
    [`tracker-${axis}-gearbox`,`${axis==='pan'?'Pan':'Tilt'} gearbox cover`,'The raised blue gear housing surrounds the output reduction train. The output spline is a separately explained part.'],
    [`tracker-${axis}-label`,`${axis==='pan'?'Pan':'Tilt'} servo identification`,'The 9 g micro-servo label distinguishes this motor from larger hobby servos. The two axes use the same kit servo size.'],
    [`tracker-${axis}-ears`,`${axis==='pan'?'Pan':'Tilt'} mounting ears`,'Two bored mounting ears locate the case. These holes are outside the body; fasteners must not pass through the motor compartment.'],
    [`tracker-${axis}-case-screws`,`${axis==='pan'?'Pan':'Tilt'} case screws`,'Factory case screws hold the blue shell together. Keep these assembled while attaching the kit brackets.'],
    [`tracker-${axis}-grommet`,`${axis==='pan'?'Pan':'Tilt'} cable strain relief`,'Three small passages carry the permanent brown return, red supply and orange command conductors out of the moving case. The rubber supports the lead; keep its service loop clear of bracket edges and make its electrical connections in the wiring stage.'],
  ]),
].map(([id,name,why])=>({id,name,why}));
