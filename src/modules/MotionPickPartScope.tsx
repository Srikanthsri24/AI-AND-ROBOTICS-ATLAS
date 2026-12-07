import {useLayoutEffect,useRef,type ReactNode} from 'react';
import type {Group} from 'three';
/** Give shared, physically matched hardware its owning project's IDs without
 * altering that component's default namespace or geometry for other guides.
 * Callers translate selected/callback IDs as well as the rendered owners. */
export default function MotionPickPartScope({from,to,children,names=true}:{from:string;to:string;children:ReactNode;names?:boolean}){
 const ref=useRef<Group>(null);
 useLayoutEffect(()=>{ref.current?.traverse(o=>{if(typeof o.userData.partId==='string'&&o.userData.partId.startsWith(from))o.userData.partId=to+o.userData.partId.slice(from.length);if(names&&o.name.startsWith(from))o.name=to+o.name.slice(from.length);if(names&&!o.name&&o.userData.partId)o.name=o.userData.partId;});});
 return <group ref={ref}>{children}</group>;
}
