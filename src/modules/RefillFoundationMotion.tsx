import {useLayoutEffect,useRef,type RefObject} from 'react';
import {useFrame} from '@react-three/fiber';
import type {Group,Object3D,Vector3} from 'three';
import {refillFoundationSteps,refillFoundationPose} from '../data/tank-refill-assembly';
/** Operate on the real fitted groups, retaining their original poses/visibility. */
export default function RefillFoundationMotion({root,active,target,onCursor}:{root:RefObject<Group|null>;active:boolean;target:number;onCursor:(cursor:number)=>void}){const cursor=useRef(0),saved=useRef(new Map<Object3D,{position:Vector3;visible:boolean}>());
 const apply=(at:number)=>{const hardware=root.current;if(!hardware)return;for(const [object,original]of saved.current){const index=refillFoundationSteps.findIndex(s=>s.roots.some(id=>id===object.name));object.position.copy(original.position);if(index<0)object.visible=false;else{const pose=refillFoundationPose(at,index);object.visible=original.visible&&pose.visible;object.position.x+=pose.offset[0];object.position.y+=pose.offset[1];object.position.z+=pose.offset[2];}}hardware.userData.foundationCursor=at;};
 useLayoutEffect(()=>{if(!active||!root.current)return;cursor.current=0;saved.current.clear();for(const child of root.current.children)saved.current.set(child,{position:child.position.clone(),visible:child.visible});apply(0);onCursor(0);return()=>{for(const[o,s]of saved.current){o.position.copy(s.position);o.visible=s.visible;}saved.current.clear();};},[active,root]);
 useFrame((_,dt)=>{if(!active)return;const step=Math.min(dt,.05),next=target>cursor.current?Math.min(target,cursor.current+step):Math.max(target,cursor.current-step);apply(next);if(next!==cursor.current){cursor.current=next;onCursor(next);}},-.5);return null;
}
