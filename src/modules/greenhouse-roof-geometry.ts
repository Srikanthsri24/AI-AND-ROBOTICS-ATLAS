import {ExtrudeGeometry,Shape} from 'three';
import {greenhouseRoofRetainerSection} from '../data/greenhouse-roof-retention';
import {greenhouseBackWallShape} from './greenhouse-back-wall-geometry';
/** Pure factory shared by the rendered meshes and geometric inspection. */
export function greenhouseRoofGeometry(){
 const section=new Shape();greenhouseRoofRetainerSection.forEach(([z,y],n)=>n?section.lineTo(-z,y):section.moveTo(-z,y));section.closePath();
 const sheet=greenhouseBackWallShape();
 return{clip:new ExtrudeGeometry(section,{depth:12,bevelEnabled:false}),rear:new ExtrudeGeometry(sheet,{depth:1.5,bevelEnabled:false,curveSegments:32})};
}
