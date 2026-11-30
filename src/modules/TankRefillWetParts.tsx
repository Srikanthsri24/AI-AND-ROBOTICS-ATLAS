import {useMemo,type ReactNode} from 'react';
import {Shape,Path} from 'three';
import {refillPumpAnchors} from '../data/tank-refill-pump';
import {Text} from '@react-three/drei';
import type {ThreeEvent} from '@react-three/fiber';
import {refillTank as t,refillFloorY,refillSurfaceY,refillSensors} from '../data/tank-refill-layout';
import Sensor from './RefillLevelSensor';
import {refillTankPads} from '../data/tank-refill-assembly';
const font=new URL('./fonts/NotoSans-Regular.ttf',document.baseURI).href;
export default function TankRefillWetParts({sourcePercent,targetPercent,selected,choose,buildMode=false}:{sourcePercent:number;targetPercent:number;selected:string;choose:(id:string)=>void;buildMode?:boolean}){
 const bench=useMemo(()=>{const s=new Shape();s.moveTo(-150,-120);s.lineTo(150,-120);s.lineTo(150,120);s.lineTo(-150,120);s.closePath();for(const a of refillPumpAnchors){const h=new Path();h.absarc(a.x,-45-a.z,1.8,0,Math.PI*2,true);s.holes.push(h);}return s;},[]);
 const part=(id:string,node:ReactNode)=><group key={id} name={id} userData={{partId:id}} onClick={(e:ThreeEvent<MouseEvent>)=>{e.stopPropagation();choose(id);}}>{node}</group>;
 const box=(at:[number,number,number],size:[number,number,number],color:string)=><mesh position={at} castShadow receiveShadow><boxGeometry args={size}/><meshStandardMaterial color={color} roughness={.55}/></mesh>;
 return <>
 {part('refill-bench',<mesh name="refill-bench-plate" position={[0,-4,-45]} rotation={[-Math.PI/2,0,0]} castShadow receiveShadow><extrudeGeometry args={[bench,{depth:4,bevelEnabled:false,curveSegments:32}]}/><meshStandardMaterial color={selected==='refill-bench'?'#c4a2ff':'#e3d9c9'} roughness={.55}/></mesh>)}
 {part('refill-tray',<>{box([0,2,0],[230,4,95],selected==='refill-tray'?'#c4a2ff':'#d6c9e2')}{[-70,70].map(x=><Text key={x} raycast={()=>{}} font={font} position={[x,4.025,32]} rotation={[-Math.PI/2,0,0]} fontSize={4} color="#5a3a76">{x<0?'SUPPLY':'RECEIVING'}</Text>)}{[-70,70].flatMap(x=>refillTankPads.centres.flatMap(dx=>refillTankPads.centres.map(z=><mesh key={x+':'+dx+':'+z} name={'refill-pad-mark-'+x+'-'+dx+'-'+z} position={[x+dx,4.015,z]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[3.05,3.2,32]}/><meshStandardMaterial color={selected==='refill-tray'?'#c4a2ff':'#85719e'} transparent opacity={.65} depthWrite={false}/></mesh>)))}{[-1,1].map(side=><group key={side}>{box([0,7,side*46],[230,10,3],'#8c739f')}{box([side*113.5,7,0],[3,10,89],'#8c739f')}</group>)}</>)}
 {(['source','target'] as const).map(role=>{const id='refill-'+role+'-cradle',x=role==='source'?-70:70;return part(id,<>{refillTankPads.centres.flatMap(dx=>refillTankPads.centres.map(z=><mesh key={dx+':'+z} name={id+'-pad-'+dx+'-'+z} position={[x+dx,7,z]} castShadow><cylinderGeometry args={[refillTankPads.radius,refillTankPads.radius,refillTankPads.height,24]}/><meshStandardMaterial color={selected===id?'#c4a2ff':'#a58eb8'} roughness={.5}/></mesh>))}</>);})}
 {(['source','target'] as const).map(role=>{const x=role==='source'?-70:70,percent=role==='source'?sourcePercent:targetPercent,waterTop=refillSurfaceY(percent),id='refill-'+role+'-tank';const glass=(at:[number,number,number],size:[number,number,number],name?:string)=><mesh name={name} position={at}><boxGeometry args={size}/><meshPhysicalMaterial color={selected===id?'#c4a2ff':buildMode?'#a4c4d4':'#b8d4dc'} transparent opacity={selected===id?.5:buildMode?.4:.2} roughness={.1} metalness={0} depthWrite={false}/></mesh>;
 return <group key={role} name={'refill-'+role+'-tank-assembly'} position={[x,0,0]}>{part(id,<>{glass([0,t.bottom+t.wall/2,0],[t.width,t.wall,t.depth])}{[-1,1].map(side=><group key={side}>{glass([side*(t.width-t.wall)/2,t.bottom+t.height/2,0],[t.wall,t.height,t.depth])}{glass([0,t.bottom+t.height/2,side*(t.depth-t.wall)/2],[t.width-2*t.wall,t.height,t.wall],id+(side>0?'-front':'-back'))}</group>)}</>)}
 {percent>0&&part('refill-'+role+'-water',<mesh name={'refill-'+role+'-water-volume'} position={[0,(refillFloorY+waterTop)/2,0]}><boxGeometry args={[t.width-2*t.wall-.1,waterTop-refillFloorY,t.depth-2*t.wall-.1]}/><meshPhysicalMaterial color={selected==='refill-'+role+'-water'?'#bf9aee':'#40a7d3'} transparent opacity={.58} roughness={.08} depthWrite={false}/></mesh>)}
 </group>;})}
 {refillSensors.map(s=><group key={s.id} name={'refill-'+s.id+'-sensor-assembly'} position={[s.x,refillSurfaceY(s.percent),t.depth/2+2]}><Sensor id={s.id} {...{selected,choose}}/><Text raycast={()=>{}} font={font} position={[10,0,1]} anchorX="left" fontSize={2.2} color="#5e3d7d">{s.pin+' · '+s.percent+'%'}</Text></group>)}
 </>;
}
