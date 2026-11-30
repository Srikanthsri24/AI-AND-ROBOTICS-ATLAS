import {useMemo,type ReactNode} from 'react';
import {Text} from '@react-three/drei';
import {Shape,Path} from 'three';
import type {ThreeEvent} from '@react-three/fiber';
const font=new URL('./fonts/NotoSans-Regular.ttf',document.baseURI).href;
export default function RefillLevelSensor({id,selected,choose}:{id:string;selected:string;choose:(id:string)=>void}){
 const shape=useMemo(()=>{const s=new Shape();s.moveTo(-5.3,-8.45);s.lineTo(5.3,-8.45);s.lineTo(5.3,8.45);s.lineTo(-5.3,8.45);s.closePath();const h=new Path();h.moveTo(-4,-6);h.lineTo(-4,6);h.lineTo(4,6);h.lineTo(4,-6);h.closePath();s.holes.push(h);return s;},[]);
 const prefix='refill-'+id+'-',color=(part:string,normal:string)=>selected===prefix+part?'#c4a2ff':normal;
 const part=(name:string,node:ReactNode)=><group name={prefix+name} userData={{partId:prefix+name}} onClick={(e:ThreeEvent<MouseEvent>)=>{e.stopPropagation();choose(prefix+name);}}>{node}</group>;
 const box=(p:string,at:[number,number,number],size:[number,number,number],c:string)=><mesh position={at}><boxGeometry args={size}/><meshStandardMaterial color={color(p,c)} roughness={.35}/></mesh>;
 return <group>{part('case',<><mesh position={[0,0,-2]}><extrudeGeometry args={[shape,{depth:3.5,bevelEnabled:false}]}/><meshStandardMaterial color={color('case','#7048ab')} roughness={.35}/></mesh>{[-1,1].map(side=><group key={side}>{box('case',[side*4.7,0,1.5],[1.2,16.9,1],'#7951b7')}{box('case',[0,side*7.85,1.5],[8.2,1.2,1],'#7951b7')}</group>)}<Text raycast={()=>{}} font={font} position={[0,7.6,2.05]} fontSize={.85} color="#f0e5ff">DFRobot</Text></>)}
 {part('face',box('face',[0,0,-.25],[8,12,3.5],'#8a61c2'))}
 {part('potting',<>{box('potting',[0,0,1.65],[8.2,13.3,.6],'#19212a')}{box('potting',[0,-7.7,1.8],[4.4,1.5,.7],'#19212a')}</>)}
 </group>;
}
