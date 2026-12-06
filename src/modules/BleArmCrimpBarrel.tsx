import {memo,useMemo} from 'react';
import {Shape,Path} from 'three';
const options={depth:3,bevelEnabled:false,curveSegments:24};
/** Authored closed crimp section. The 0.27 mm wire core slightly engages the
 * 0.26 mm inner wall; this depicts a crimp, not material deformation physics. */
function BleArmCrimpBarrel({name,at,rotation,colour}:{name:string;at:[number,number,number];rotation:[number,number,number];colour:string}){
 const shape=useMemo(()=>{const s=new Shape();s.absarc(0,0,.43,0,Math.PI*2,false);const h=new Path();h.absarc(0,0,.26,0,Math.PI*2,true);s.holes.push(h);return s;},[]);
 return <mesh name={name} position={at} rotation={rotation} castShadow><extrudeGeometry args={[shape,options]}/><meshStandardMaterial color={colour} metalness={.8} roughness={.28}/></mesh>;
}
export default memo(BleArmCrimpBarrel);
