import {parkingAssemblyLift,parkingAssemblyJigX,parkingAssemblyJigMounts,type ParkingAssembly} from '../data/self-parking-assembly';
import type {ParkingWorld} from '../data/self-parking-world';
import {useRef,type RefObject} from 'react';
import {useFrame} from '@react-three/fiber';
import {Group} from 'three';
export default function ParkingAssemblyJig({state,world,selected,choose}:{state:ParkingAssembly;world:RefObject<ParkingWorld>;selected:string;choose:(id:string)=>void}){
 const root=useRef<Group>(null),active=selected==='parking-bench-jig',color=active?'#b78be8':'#8a98a2';
 useFrame(()=>{if(root.current)root.current.position.set(world.current.pose.x+parkingAssemblyJigX(state),0,world.current.pose.z);});
 return <group name="parking-assembly-jig" ref={root} visible={state.active} userData={{partId:'parking-bench-jig',carLift:parkingAssemblyLift(state)}} onClick={e=>{e.stopPropagation();choose('parking-bench-jig');}}>
  <mesh position={[0,3,0]} castShadow receiveShadow><boxGeometry args={[110,6,150]}/><meshStandardMaterial color={active?'#b78be8':'#51495e'} roughness={.72}/></mesh>
  {parkingAssemblyJigMounts.map(([x,z])=><group key={x+','+z} position={[x,0,z]}>
   <mesh position={[0,60.75,0]} castShadow><cylinderGeometry args={[4,4,109.5,24]}/><meshStandardMaterial color={color} metalness={.65} roughness={.35}/></mesh>
   <mesh position={[0,117,0]} castShadow><cylinderGeometry args={[6,6,3,32]}/><meshStandardMaterial color={active?'#b78be8':'#343d46'} roughness={.85}/></mesh>
   <mesh position={[0,7,0]} castShadow><cylinderGeometry args={[8,8,2,24]}/><meshStandardMaterial color={color} metalness={.65} roughness={.4}/></mesh>
  </group>)}
 </group>;
}
