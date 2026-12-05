import {useMemo,type ReactNode} from 'react';
import {DoubleSide,Path,Shape} from 'three';
import {parkingBoardMounts} from '../data/parking-board-mounts';
import type {ParkingAssemblyPose} from '../data/self-parking-assembly';
function Ring({outer,inner,height,color,hex=false}:{outer:number;inner:number;height:number;color:string;hex?:boolean}){
 const options=useMemo(()=>({depth:height,bevelEnabled:false,curveSegments:32}),[height]),shape=useMemo(()=>{const s=new Shape();if(hex){for(let i=0;i<6;i++){const a=i*Math.PI/3;i?s.lineTo(outer*Math.cos(a),outer*Math.sin(a)):s.moveTo(outer,0);}s.closePath();}else s.absarc(0,0,outer,0,Math.PI*2,false);const h=new Path();h.absarc(0,0,inner,0,Math.PI*2,true);s.holes.push(h);return s;},[outer,inner,hex]);
 return <mesh rotation={[-Math.PI/2,0,0]} castShadow><extrudeGeometry args={[shape,options]}/><meshStandardMaterial color={color} side={DoubleSide} metalness={hex?.7:.2} roughness={.4}/></mesh>;
}
export default function ParkingBoardMounts({selected,choose,poses}:{selected:string;choose:(id:string)=>void;poses?:Readonly<Record<string,ParkingAssemblyPose>>}){
 const color=(id:string,normal:string)=>selected===id||selected==='supports'?'#b78be8':normal;
 const tag=(id:string,children:ReactNode)=>{const pose=poses?.[id];return pose&&!pose.visible?null:<group key={id} name={id} position={pose?.offset} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>{children}</group>;};
 return <group name="parking-board-mounts" userData={{partId:'supports'}} onClick={e=>{e.stopPropagation();choose('supports');}}>{parkingBoardMounts.map(m=>{
  const spacer='parking-mount-spacer-'+m.id,bolt='parking-mount-bolt-'+m.id,nut='parking-mount-nut-'+m.id,headBase=m.boardTop+m.washerHeight;
  return <group key={m.id} position={[m.x,0,m.z]}>
   {tag(spacer,<group position={[0,m.plateTop,0]}><Ring outer={m.postOuter} inner={m.postBore} height={m.boardBottom-m.plateTop} color={color(spacer,'#ddd2b7')}/></group>)}
   {tag(bolt,<>
    <mesh name={bolt+'-shaft'} position={[0,headBase-m.shaftLength/2,0]} castShadow><cylinderGeometry args={[m.shaftRadius,m.shaftRadius,m.shaftLength,24]}/><meshStandardMaterial color={color(bolt,'#b6c1c7')} metalness={.75} roughness={.32}/></mesh>
    <group position={[0,m.boardTop,0]}><Ring outer={m.washerOuter} inner={m.washerBore} height={m.washerHeight} color={color(bolt,'#d6d1c1')}/></group>
    <mesh position={[0,headBase+m.headHeight/2,0]} castShadow><cylinderGeometry args={[m.headRadius,m.headRadius,m.headHeight,32]}/><meshStandardMaterial color={color(bolt,'#b6c1c7')} metalness={.75} roughness={.32}/></mesh>
    <mesh position={[0,headBase+m.headHeight+.02,0]}><boxGeometry args={[2.2,.04,.4]}/><meshStandardMaterial color={color(bolt,'#46545e')}/></mesh>
    <mesh position={[0,headBase+m.headHeight+.02,0]}><boxGeometry args={[.4,.04,2.2]}/><meshStandardMaterial color={color(bolt,'#46545e')}/></mesh>
   </>)}
   {tag(nut,<group position={[0,m.plateBottom-m.nutHeight,0]} rotation={[0,poses?.[nut]?.turnRadians??0,0]}><Ring outer={m.nutOuter} inner={m.nutBore} height={m.nutHeight} hex color={color(nut,'#a5b5c0')}/></group>)}
  </group>;
 })}</group>;
}
