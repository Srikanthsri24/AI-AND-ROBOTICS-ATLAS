import {useMemo,type ReactNode} from 'react';
import {Path,Shape} from 'three';
type Props={selected:string;choose:(id:string)=>void;pressed:boolean;hold:(value:boolean)=>void};
/** 6 mm tactile switch, four contacts on 2.54 mm breadboard columns. */
export default function GpsAlertButton({selected,choose,pressed,hold}:Props){
 const cover=useMemo(()=>{const s=new Shape();s.moveTo(-3,-3);s.lineTo(3,-3);s.lineTo(3,3);s.lineTo(-3,3);s.closePath();const hole=new Path();hole.absarc(0,0,1.2,0,Math.PI*2,true);s.holes.push(hole);return s;},[]);
 const mat=(id:string,color:string,metal=0)=><meshStandardMaterial color={selected===id?'#bb91ff':color} metalness={metal} roughness={metal?.3:.55}/>;
 const box=(id:string,at:[number,number,number],size:[number,number,number],color:string,metal=0)=><mesh position={at} castShadow><boxGeometry args={size}/>{mat(id,color,metal)}</mesh>;
 const tag=(id:string,node:ReactNode)=><group name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>{node}</group>;
 return <>
 {tag('gps-button-body',box('gps-button-body',[0,12.2,0],[6,3.2,6],'#303440'))}
 {tag('gps-button-cover',<><mesh position={[0,14,0]} rotation={[-Math.PI/2,0,0]}><extrudeGeometry args={[cover,{depth:.25,bevelEnabled:false}]}/>{mat('gps-button-cover','#bbc1c6',.8)}</mesh>{[-1,1].map(side=><group key={side}>{box('gps-button-cover',[side*3.05,12.8,0],[.3,2.9,3],'#bbc1c6',.8)}</group>)}</>)}
 <group name="gps-button-cap" userData={{partId:'gps-button-cap'}} onPointerDown={()=>{hold(true);choose('gps-button-cap');}} onPointerUp={e=>{e.stopPropagation();hold(false);}} onPointerOut={()=>hold(false)} onClick={e=>{e.stopPropagation();choose('gps-button-cap');}} position={[0,pressed?-.65:0,0]}>
  <mesh position={[0,15.45,0]} castShadow><cylinderGeometry args={[1.45,1.45,1,32]}/>{mat('gps-button-cap','#8f5ac3')}</mesh><mesh position={[0,14.3,0]}><cylinderGeometry args={[1,1,2,24]}/>{mat('gps-button-cap','#333d4a')}</mesh>
 </group>
 {([-1,1] as const).map(bank=>{const id=bank<0?'gps-button-signal':'gps-button-ground';return <group key={id}>{tag(id,<>{[-2.54,2.54].map(x=><group key={x}>{box(id,[x,8.3,bank*3.81],[.5,5.4,.5],'#bdc1b7',.8)}{box(id,[x,11,bank*3.15],[.5,.4,1.32],'#bdc1b7',.8)}</group>)}{box(id,[0,11.2,bank*2.5],[5.6,.4,.6],'#bdc1b7',.8)}</>)}</group>;})}
 </>;
}
