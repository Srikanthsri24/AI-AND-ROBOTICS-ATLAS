import {useMemo,useRef,useLayoutEffect,type ReactNode} from 'react';
import {Shape,Path,type Group,type Mesh,type TubeGeometry} from 'three';
import {motionWheelFeedPose,motionWheelFeedFitted,motionWheelFeedLinks} from '../data/motion-pick-wheel-feed';
import {motionWheelWorkshopPose} from '../data/motion-wheel-uncoil';
import {motionPreparedWheelLead} from '../data/motion-prepared-wheel-leads';
import {rewriteCubeSatTube} from './cubesat-tube-motion';

export type MotionWheelFeedApi={apply:(index:number,progress:number)=>void;poses:()=>number[];root:Group};
const defaults=[1,1],socketOptions={depth:4.1,bevelEnabled:false},rearOptions={depth:3.9,bevelEnabled:false};
/** Prepared joints are fixed; only the live cable buffers and real plug pose
 * change during feeding. Selection never recreates or resets that pose. */
export default function MotionPickWheelFeed({selected='',choose=()=>{},initial=defaults,onReady,prepared=false,uncoil=false}:{selected?:string;choose?:(id:string)=>void;initial?:readonly number[];prepared?:boolean;uncoil?:boolean;onReady?:(api:MotionWheelFeedApi)=>void}){
 const root=useRef<Group>(null),tubes=useRef<(Mesh<TubeGeometry>|null)[]>([]),plugs=useRef<(Group|null)[]>([]),poses=useRef<number[]>([]);
 const routes=useMemo(()=>motionWheelFeedLinks.map((_,i)=>(prepared||uncoil)?motionPreparedWheelLead(i):motionWheelFeedFitted(i)),[prepared,uncoil]),shape=useMemo(()=>{const s=new Shape();s.moveTo(-1.225,-1.225);s.lineTo(1.225,-1.225);s.lineTo(1.225,1.225);s.lineTo(-1.225,1.225);s.closePath();const hole=(r:number)=>{const h=new Path();h.moveTo(-r,-r);h.lineTo(r,-r);h.lineTo(r,r);h.lineTo(-r,r);h.closePath();return h;};s.holes.push(hole(.5));const rear=s.clone();rear.holes=[hole(.8)];return {front:s,rear};},[]);
 useLayoutEffect(()=>{
  const apply=(i:number,progress:number)=>{if(poses.current[i]===progress)return;const tube=tubes.current[i],plug=plugs.current[i];if(!tube||!plug)throw Error('Missing actual wheel-power geometry');const p=prepared?routes[i]:uncoil?motionWheelWorkshopPose(i,progress):motionWheelFeedPose(i,progress);rewriteCubeSatTube(tube.geometry,p.curve);plug.position.copy(p.plug);plug.quaternion.copy(p.rotation);poses.current[i]=progress;};
  for(let i=0;i<2;i++)apply(i,prepared?0:initial[i]??0);
  const api={apply,poses:()=>[...poses.current],root:root.current!};root.current!.userData.wiring=api;onReady?.(api);
  return()=>{if(root.current)delete root.current.userData.wiring;};
 },[]);
 const mat=(id:string,color:string,metalness=0)=>({color:selected===id?'#bc95fa':color,metalness,roughness:.45});
 const owner=(id:string,node:ReactNode)=><group key={id} name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>{node}</group>;
 return <group ref={root} name="motion-rover-wheel-feed" userData={{units:'mm'}}>{motionWheelFeedLinks.map((l,i)=>{const id=(suffix:string)=>`motion-wheel-feed-${l.id}-${suffix}`,r=routes[i];return <group key={l.id} name={'motion-wheel-power-lead-'+l.id}>
  {owner(id('wire'),<mesh ref={m=>{tubes.current[i]=m as Mesh<TubeGeometry>|null;}} name={id('wire')+'-insulation'}><tubeGeometry args={[r.curve,1000,.75,12,false]}/><meshStandardMaterial {...mat(id('wire'),l.color)}/></mesh>)}
  {owner(id('joint'),<group position={l.source.toArray()}><mesh name={id('joint')+'-solder'}><sphereGeometry args={[.8,16,12]}/><meshStandardMaterial {...mat(id('joint'),'#b8b8b0',.8)}/></mesh><mesh name={id('joint')+'-core'} position={[-.9,0,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.3,.3,1.8,12]}/><meshStandardMaterial {...mat(id('joint'),'#b98c56',.8)}/></mesh></group>)}
  {owner(id('plug'),<group ref={g=>{plugs.current[i]=g;}} position={r.plug}>
   <mesh name={id('plug')+'-housing'} rotation={[-Math.PI/2,0,0]}><extrudeGeometry args={[shape.front,socketOptions]}/><meshStandardMaterial {...mat(id('plug'),'#262d36')}/></mesh>
   <mesh name={id('plug')+'-wire-entry'} position={[0,4.1,0]} rotation={[-Math.PI/2,0,0]}><extrudeGeometry args={[shape.rear,rearOptions]}/><meshStandardMaterial {...mat(id('plug'),'#262d36')}/></mesh>
   {[-1,1].map(side=><mesh key={side} name={id('plug')+'-contact-'+side} position={[side*.3,2.5,0]}><boxGeometry args={[.15,3,.6]}/><meshStandardMaterial {...mat(id('plug'),'#bca66e',.8)}/></mesh>)}
   <mesh name={id('plug')+'-bridge'} position={[0,4,0]}><boxGeometry args={[.75,.2,.65]}/><meshStandardMaterial {...mat(id('plug'),'#bca66e',.8)}/></mesh><mesh name={id('plug')+'-core'} position={[0,6.025,0]}><cylinderGeometry args={[.25,.25,4.05,12]}/><meshStandardMaterial {...mat(id('plug'),'#b98c56',.8)}/></mesh>
  </group>)}
 </group>;})}</group>;
}
