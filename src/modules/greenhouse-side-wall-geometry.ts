import {Path,Shape} from 'three';
/** Rear-edge reliefs accept the back-wall retainers without entering the
 * adjacent side panel. Existing ventilation and separate cable bores stay. */
export function greenhouseSideWallShape(side:'left'|'right'){
 const shape=new Shape(),width=102,height=109.5;
 shape.moveTo(-width,-height);shape.lineTo(width,-height);
 for(const y of[-62.5,67.5]){shape.lineTo(width,y-3.6);shape.lineTo(width-1.2,y-3.6);shape.lineTo(width-1.2,y+3.6);shape.lineTo(width,y+3.6);}
 shape.lineTo(width,height);shape.lineTo(-width,height);shape.lineTo(-width,-height);shape.closePath();
 if(side==='left')for(const[x,y,r]of[[80,-84.5,3.1],[40,17.5,3.4],[60,17.5,3.4],[90,57.5,3.4]]){const hole=new Path();hole.absarc(x,y,r,0,2*Math.PI,true);shape.holes.push(hole);}
 else for(let i=0;i<6;i++){const h=new Path(),y=-72+i*5;h.moveTo(-20,y-1);h.lineTo(35,y-1);h.absarc(35,y,1,-Math.PI/2,Math.PI/2,false);h.lineTo(-20,y+1);h.absarc(-20,y,1,Math.PI/2,3*Math.PI/2,false);h.closePath();shape.holes.push(h);}
 return shape;
}
