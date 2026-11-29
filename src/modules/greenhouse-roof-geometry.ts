import {ExtrudeGeometry,Path,Shape} from 'three';
import {greenhouseRoofRetainerSection,greenhouseRearPanelOutline} from '../data/greenhouse-roof-retention';
/** Pure factory shared by the rendered meshes and geometric inspection. */
export function greenhouseRoofGeometry(){
 const section=new Shape();greenhouseRoofRetainerSection.forEach(([z,y],n)=>n?section.lineTo(-z,y):section.moveTo(-z,y));section.closePath();
 const sheet=new Shape();greenhouseRearPanelOutline.forEach(([x,y],n)=>n?sheet.lineTo(x,y):sheet.moveTo(x,y));sheet.closePath();
 const fan=new Path();fan.absarc(25,77.5,16,0,Math.PI*2,true);sheet.holes.push(fan);
 return{clip:new ExtrudeGeometry(section,{depth:12,bevelEnabled:false}),rear:new ExtrudeGeometry(sheet,{depth:1.5,bevelEnabled:false,curveSegments:32})};
}
