import {useMemo,type ReactNode} from 'react';
import type {ThreeEvent} from '@react-three/fiber';
import Fan from './RoomExhaustHardware';
import {roomRearWallShape,roomInletWallShape,roomFanCentre} from '../data/room-shell-assembly';
export default function RoomShellHardware({selected='',choose=()=>{},showFanLeads=true}:{selected?:string;choose?:(id:string,e?:ThreeEvent<MouseEvent>)=>void;showFanLeads?:boolean}){
 const rear=useMemo(roomRearWallShape,[]),inlet=useMemo(roomInletWallShape,[]);
 const part=(id:string,node:ReactNode)=><group name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id,e);}}>{node}</group>,mat=(id:string)=>({color:selected===id?'#bc95fa':'#bd9a72',roughness:.92});
 return <group name="room-shell-hardware">
 {part('room-floor',<mesh position={[0,1,0]} receiveShadow><boxGeometry args={[220,2,160]}/><meshStandardMaterial {...mat('room-floor')}/></mesh>)}
 {part('room-rear-wall',<mesh position={[0,2,-82]} castShadow receiveShadow><extrudeGeometry args={[rear,{depth:2,bevelEnabled:false,curveSegments:48}]}/><meshStandardMaterial {...mat('room-rear-wall')}/></mesh>)}
 {part('room-inlet-wall',<mesh position={[-112,2,0]} rotation={[0,Math.PI/2,0]} castShadow receiveShadow><extrudeGeometry args={[inlet,{depth:2,bevelEnabled:false}]}/><meshStandardMaterial {...mat('room-inlet-wall')}/></mesh>)}
 {part('room-side-wall',<mesh position={[111,72,0]} castShadow receiveShadow><boxGeometry args={[2,140,160]}/><meshStandardMaterial {...mat('room-side-wall')}/></mesh>)}
 <group position={[...roomFanCentre]}><Fan {...{selected,choose}} showLeads={showFanLeads}/></group>
 </group>;
}
