import {ExtrudeGeometry,Path,Shape} from 'three';
import {greenhouseBenchMounts} from '../data/greenhouse-bench-layout';
/** Authored classroom fixture, in mm. The lower recess admits a screw head;
 * the narrower upper bore passes the shank at the real Uno mounting centres.
 * The untouched outer envelope matches the existing 560 × 15 × 420 kit base. */
export const greenhouseControllerBase={width:560,depth:420,centreZ:30,height:15,counterDepth:10,counterRadius:3.25,throughRadius:1.6} as const;
export function greenhouseControllerBaseGeometry(layer:'lower'|'upper'){
 const b=greenhouseControllerBase,shape=new Shape();shape.moveTo(-b.width/2,-b.depth/2);shape.lineTo(b.width/2,-b.depth/2);shape.lineTo(b.width/2,b.depth/2);shape.lineTo(-b.width/2,b.depth/2);shape.closePath();
 for(const mount of greenhouseBenchMounts){const hole=new Path();hole.absarc(mount.x,b.centreZ-mount.z,layer==='lower'?b.counterRadius:b.throughRadius,0,2*Math.PI,true);shape.holes.push(hole);}
 const geometry=new ExtrudeGeometry(shape,{depth:layer==='lower'?b.counterDepth:b.height-b.counterDepth,bevelEnabled:false,curveSegments:64});
 geometry.rotateX(-Math.PI/2);geometry.translate(0,layer==='lower'?0:b.counterDepth,b.centreZ);return geometry;
}
