import{Path,Shape}from'three';
/** Nominal prepared fit, with positive clearance even after circle faceting.
 * Threads, tightening force and manufactured tolerances are not simulated. */
export const blePadRetainerFit={shaftRadius:1,boreRadius:1.15}as const;
export const blePadPostSettings={depth:22,bevelEnabled:false,curveSegments:32};
export function blePadPostShape(){const s=new Shape();for(let i=0;i<6;i++){const x=3.2*Math.cos(i*Math.PI/3),z=3.2*Math.sin(i*Math.PI/3);if(i)s.lineTo(x,z);else s.moveTo(x,z);}s.closePath();const h=new Path();h.absarc(0,0,blePadRetainerFit.boreRadius,0,Math.PI*2,true);s.holes.push(h);return s;}
