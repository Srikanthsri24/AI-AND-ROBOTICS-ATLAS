import {useMemo} from 'react';
import {ExtrudeGeometry,Shape,Path} from 'three';
import type {GP} from '../data/gesture-rover-rig-geometry';
/** Hollow authored connector shell; dimensions in mm, not a certification model. */
export default function GestureUsbShell({name,centre,width,height,depth,wall=.4,axis='z',chamfer=0,color='#bfc5c8',selected=false,openingWidth=width-2*wall,openingHeight=height-2*wall,metalness=.8}:{name:string;centre:GP;width:number;height:number;depth:number;wall?:number;axis?:'x'|'z';chamfer?:number;color?:string;selected?:boolean;openingWidth?:number;openingHeight?:number;metalness?:number}){
 const geometry=useMemo(()=>{const s=new Shape(),trace=(p:Shape|Path,w:number,h:number,c:number)=>{p.moveTo(-w/2,-h/2);p.lineTo(w/2,-h/2);p.lineTo(w/2,h/2-c);p.lineTo(w/2-c,h/2);p.lineTo(-w/2+c,h/2);p.lineTo(-w/2,h/2-c);p.closePath();};trace(s,width,height,chamfer);const hole=new Path();trace(hole,openingWidth,openingHeight,Math.max(0,chamfer-wall/2));s.holes.push(hole);return new ExtrudeGeometry(s,{depth,bevelEnabled:false}).translate(0,0,-depth/2);},[width,height,depth,wall,chamfer,openingWidth,openingHeight]);
 return <mesh name={name} position={centre} rotation={axis==='x'?[0,Math.PI/2,0]:undefined} geometry={geometry} castShadow receiveShadow><meshStandardMaterial color={selected?'#c4a2ff':color} metalness={metalness} roughness={.3}/></mesh>;
}
