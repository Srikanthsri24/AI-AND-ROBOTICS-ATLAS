import {Path,Shape} from 'three';
import {greenhouseRearPanelOutline} from '../data/greenhouse-roof-retention';
/** 194 × 219 mm kit panel. Four shallow edge notches clear the closed backs
 * of the perpendicular wall clips; they do not remove frame material. */
export function greenhouseBackWallShape(){
 const shape=new Shape(),halfWidth=97,halfHeight=109.5,depth=1.2,halfNotch=3.6,levels=[-92.5,87.5];
 shape.moveTo(-halfWidth,-halfHeight);shape.lineTo(halfWidth,-halfHeight);
 for(const y of levels){shape.lineTo(halfWidth,y-halfNotch);shape.lineTo(halfWidth-depth,y-halfNotch);shape.lineTo(halfWidth-depth,y+halfNotch);shape.lineTo(halfWidth,y+halfNotch);}
 shape.lineTo(halfWidth,halfHeight);for(const [x,y]of greenhouseRearPanelOutline.slice(3))shape.lineTo(x,y);
 for(const y of [...levels].reverse()){shape.lineTo(-halfWidth,y+halfNotch);shape.lineTo(-halfWidth+depth,y+halfNotch);shape.lineTo(-halfWidth+depth,y-halfNotch);shape.lineTo(-halfWidth,y-halfNotch);}
 shape.lineTo(-halfWidth,-halfHeight);shape.closePath();const vent=new Path();vent.absarc(25,77.5,16,0,2*Math.PI,true);shape.holes.push(vent);return shape;
}
