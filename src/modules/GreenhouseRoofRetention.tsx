import {useLayoutEffect,useMemo,useRef,type RefObject} from 'react';
import {useFrame} from '@react-three/fiber';
import type {Group,Mesh} from 'three';
import {greenhouseRoofGeometry} from './greenhouse-roof-geometry';
import {greenhouseRoofRetainers,greenhouseRoofRetainerOffset} from '../data/greenhouse-roof-retention';
type Props={world:RefObject<Group|null>;selected:string;choose:(id:string)=>void;fit?:readonly[number,number]};
/** Extends the working/commissioning world only. The frozen base wiring audit
 * retains its original geometry; new clip/notch clearance needs its own gate. */
export default function GreenhouseRoofRetention({world,selected,choose,fit=[1,1]}:Props){
 const {clip,rear}=useMemo(greenhouseRoofGeometry,[]);
 const patched=useRef<{mesh:Mesh;original:Mesh['geometry']}|null>(null);
 useFrame(()=>{if(!world.current)return;const panel=world.current.getObjectByName('greenhouse-panel-back');let mesh:Mesh|undefined;panel?.traverse(o=>{const candidate=o as Mesh;if(candidate.isMesh&&candidate.geometry.type==='ExtrudeGeometry')mesh=candidate;});if(!mesh)throw new Error('The roof retaining clips require the actual rear panel');if(mesh.geometry!==rear){patched.current={mesh,original:mesh.geometry};mesh.geometry=rear;}},-1);
 useLayoutEffect(()=>()=>{if(patched.current){if(patched.current.mesh.geometry===rear)patched.current.mesh.geometry=patched.current.original;patched.current=null;}},[]);
 useLayoutEffect(()=>()=>{clip.dispose();rear.dispose();},[clip,rear]);
 return <group name="greenhouse-roof-retention">{greenhouseRoofRetainers.map((r,n)=><group key={r.id} name={r.id} userData={{partId:r.id}} position={[r.x-6,0,greenhouseRoofRetainerOffset(fit[n])]} rotation={[0,Math.PI/2,0]} onClick={e=>{e.stopPropagation();choose(r.id);}}><mesh geometry={clip} castShadow receiveShadow><meshStandardMaterial color={selected===r.id?'#c4a2ff':'#675276'} roughness={.48} metalness={.08}/></mesh></group>)}</group>;
}
