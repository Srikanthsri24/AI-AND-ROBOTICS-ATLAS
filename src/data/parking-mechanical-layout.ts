/** Parking-only prepared teaching-kit geometry, in millimetres. */
export const parkingRecessedFasteners={motorIndices:[1],casterIndices:[0,1],recessDepth:2.4,recessRadius:2.8,shaftLength:6,threadTravel:2};
// The carrier's rear edge/mounts clear the bank without moving the switch,
// its four legs or the two already-authored prepared pigtail terminations.
export const parkingStartMounts=[[-5.5,-5.5],[-5.5,4.2],[5.5,-5.5],[5.5,4.2]] as const;
export const parkingStartRearEdge=5.8;
export const parkingUsbStrapLift=.55;
export const parkingSonarBaseHardware={washerHeight:.4,shaftLength:8,nutHeight:1.6,threadTravel:1.6};
export function parkingSonarBaseXs(kind:'side'|'front'|'rear'):readonly number[]{return kind==='side'?[-17.5,30]:[-17.5,17.5];}
