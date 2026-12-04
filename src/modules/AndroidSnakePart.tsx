import {useRef,type ReactNode} from 'react';
import {useFrame,type ThreeEvent} from '@react-three/fiber';
import {Group} from 'three';
export function SnakePart({id,selected,select,children,emission}:{id:string;selected:string;select:(id:string)=>void;children:ReactNode;emission?:{color:string;intensity:number}}){
 const group=useRef<Group>(null);
 useFrame(()=>{if(!group.current)return;group.current.traverse(object=>{if(!('material' in object)||object.userData.fixedContrast)return;const materials=Array.isArray(object.material)?object.material:[object.material];for(const material of materials){if(!material?.emissive)continue;material.emissive.set(selected===id?'#7c3aed':emission?.color??'#000000');material.emissiveIntensity=selected===id?.38:emission?.intensity??0;}});});
 return <group ref={group} name={`snake-part:${id}`} onClick={(event:ThreeEvent<MouseEvent>)=>{event.stopPropagation();select(id);}}>{children}</group>;
}
