import{Path,Shape}from'three';
/** Nominal prepared extension: a locating sleeve surrounds the 2.9mm plunger.
 * The solid stem meets its top at Y14 instead of entering the plunger. */
export const blePadExtension={sleeveBottom:13.2,sleeveTop:14,innerRadius:1.55,outerRadius:2.15,stemBottom:14,stemTop:24.5,stemRadius:1.45}as const;
export const blePadSleeveSettings={depth:blePadExtension.sleeveTop-blePadExtension.sleeveBottom,bevelEnabled:false,curveSegments:40};
export function blePadSleeveShape(){const s=new Shape();s.absarc(0,0,blePadExtension.outerRadius,0,Math.PI*2,false);const hole=new Path();hole.absarc(0,0,blePadExtension.innerRadius,0,Math.PI*2,true);s.holes.push(hole);return s;}
