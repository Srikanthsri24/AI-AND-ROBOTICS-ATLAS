import {useLayoutEffect,useMemo,type RefObject} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {Vector3,type Group} from 'three';
/** Own one plain DOM caption; route teardown never unmounts a nested React root. */
export default function TrackerPartLabel({anchor,text}:{anchor:RefObject<Group|null>;text:string}){
 const {gl}=useThree(),node=useMemo(()=>document.createElement('div'),[]),point=useMemo(()=>new Vector3(),[]);
 useLayoutEffect(()=>{node.className='tracker-live-label';Object.assign(node.style,{position:'absolute',top:'0',left:'0',pointerEvents:'none',whiteSpace:'nowrap',zIndex:'2'});gl.domElement.parentElement?.appendChild(node);return()=>node.remove();},[gl,node]);
 useLayoutEffect(()=>{node.textContent=text;},[node,text]);
 useFrame(({camera,size})=>{const target=anchor.current;let visible=!!target&&!!text;for(let p=target;p;p=p.parent as Group|null)if(!p.visible)visible=false;if(!visible||!target){node.style.display='none';return;}target.getWorldPosition(point).project(camera);node.style.display=point.z< -1||point.z>1?'none':'block';node.style.maxWidth=`${Math.max(50,size.width-16)}px`;node.style.overflow='hidden';node.style.textOverflow='ellipsis';const half=Math.min(size.width/2,node.offsetWidth/2+8),x=Math.max(half,Math.min(size.width-half,(point.x+1)*size.width/2)),y=Math.max(16,Math.min(size.height-16,(1-point.y)*size.height/2));node.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`;});
 return null;
}
