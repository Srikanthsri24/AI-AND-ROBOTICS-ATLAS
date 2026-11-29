import {useMemo} from 'react';
import {Path,Shape} from 'three';
/** Authored socket-head screw with an actual open hexagonal drive recess. */
export default function GpsAlertFixing({radius=1.1,selected}:{radius?:number;selected:boolean}){
 const head=useMemo(()=>{const s=new Shape();s.absarc(0,0,radius+1,0,Math.PI*2,false);const hole=new Path();for(let i=0;i<6;i++){const a=-i*Math.PI/3,x=Math.cos(a)*.65,y=Math.sin(a)*.65;if(i)hole.lineTo(x,y);else hole.moveTo(x,y);}hole.closePath();s.holes.push(hole);return s;},[radius]);
 return <><mesh position={[0,-2.5,0]} castShadow><cylinderGeometry args={[radius,radius,5,24]}/><meshStandardMaterial color={selected?'#c4a2ff':'#a7aeb6'} metalness={.8} roughness={.3}/></mesh><mesh rotation={[-Math.PI/2,0,0]} castShadow><extrudeGeometry args={[head,{depth:1.2,bevelEnabled:false,curveSegments:24}]}/><meshStandardMaterial color={selected?'#c4a2ff':'#b8bec5'} metalness={.85} roughness={.26}/></mesh><mesh position={[0,.1,0]}><cylinderGeometry args={[.7,.7,.18,6]}/><meshStandardMaterial color="#3d4351" roughness={.65}/></mesh></>;
}
