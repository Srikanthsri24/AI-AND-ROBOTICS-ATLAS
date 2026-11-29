import {Path,Shape} from 'three';
import {greenhouseRoofCapClearances} from '../data/greenhouse-roof-panel';
/** Same 210 × 220 mm cover and edge positions. Clearance bores let it move
 * past the fixed corner cap fittings while the separate U-clips are removed. */
export function greenhouseRoofPanelShape(clearances=true){
 const shape=new Shape();shape.moveTo(-105,-110);shape.lineTo(105,-110);shape.lineTo(105,110);shape.lineTo(-105,110);shape.closePath();
 if(clearances)for(const[x,z,radius]of greenhouseRoofCapClearances){const hole=new Path();hole.absarc(x-125,20-z,radius,0,2*Math.PI,true);shape.holes.push(hole);}
 return shape;
}
