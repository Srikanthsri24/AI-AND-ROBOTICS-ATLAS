import {useRef} from 'react';
import {useFrame} from '@react-three/fiber';
export default function LightInterlockLidMotion({requested,initial=65,onUpdate}:{requested:number;initial?:number;onUpdate:(angle:number)=>void}){
 const angle=useRef(initial);useFrame((_,dt)=>{if(document.hidden||angle.current===requested)return;const step=Math.min(dt,.05)*70;angle.current+=Math.sign(requested-angle.current)*Math.min(step,Math.abs(requested-angle.current));onUpdate(angle.current);},-.15);return null;
}
