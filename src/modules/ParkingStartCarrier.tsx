import {useMemo,type ReactNode} from 'react';
import {DoubleSide,Path,Shape} from 'three';
import type {ParkingAssemblyPose} from '../data/self-parking-assembly';

import {parkingStartMounts,parkingStartRearEdge} from '../data/parking-mechanical-layout';
export {parkingStartMounts} from '../data/parking-mechanical-layout';
export const parkingStartMountParts=parkingStartMounts.flatMap((_,i)=>[
  {id:'parking-start-spacer-'+i,label:'Start carrier · bored spacer '+(i+1),why:'This 5.7 mm insulating spacer holds the carrier above the chassis. Its central 1.7 mm bore accepts the M1.5 bolt without trapping the switch leads. The spacer sits between the chassis top and the underside of the carrier.'},
  {id:'parking-start-bolt-'+i,label:'Start carrier · through-bolt '+(i+1),why:'The M1.5 teaching bolt and washer pass through the carrier bore, insulating spacer and chassis hole. Hold the lower nut while tightening gently; the head bears on the washer, not the switch or a wire.'},
  {id:'parking-start-nut-'+i,label:'Start carrier · retaining nut '+(i+1),why:'This bored hex nut retains the start-carrier bolt below the chassis. Its upper face bears against the plate underside. The threaded shaft protrudes slightly through the nut; remove motor power before handling underside fasteners.'},
]);
function Bored({outer,inner,depth,color,hex=false}:{outer:number;inner:number;depth:number;color:string;hex?:boolean}){
  const options=useMemo(()=>({depth,bevelEnabled:false,curveSegments:32}),[depth]),shape=useMemo(()=>{const s=new Shape();if(hex){for(let i=0;i<6;i++){const a=i*Math.PI/3;i?s.lineTo(Math.cos(a)*outer,Math.sin(a)*outer):s.moveTo(Math.cos(a)*outer,Math.sin(a)*outer);}s.closePath();}else s.absarc(0,0,outer,0,Math.PI*2,false);const hole=new Path();hole.absarc(0,0,inner,0,Math.PI*2,true);s.holes.push(hole);return s;},[outer,inner,hex]);
  return <mesh rotation={[-Math.PI/2,0,0]} castShadow><extrudeGeometry args={[shape,options]}/><meshStandardMaterial color={color} metalness={hex?.7:.2} roughness={.4} side={DoubleSide}/></mesh>;
}
function SlottedCap({color}:{color:string}){
  const shapes=useMemo(()=>[-1,1].map(side=>{const s=new Shape(),theta=Math.acos(.3/1.25),a=side<0?Math.PI-theta:-theta,b=side<0?Math.PI+theta:theta;s.absarc(0,0,1.25,a,b,false);s.closePath();return s;}),[]);
  return <mesh position={[0,2,0]} rotation={[-Math.PI/2,0,0]} castShadow><extrudeGeometry args={[shapes,{depth:.4,bevelEnabled:false,curveSegments:32}]}/><meshStandardMaterial color={color} metalness={.75} roughness={.3}/></mesh>;
}
export default function ParkingStartCarrier({selected,choose,poses}:{selected:string;choose:(id:string)=>void;poses?:Readonly<Record<string,ParkingAssemblyPose>>}){
  const c=(id:string,color:string)=>selected===id?'#b78be8':color;
  const tag=(id:string,node:ReactNode)=>{const p=poses?.[id];return p&&!p.visible?null:<group key={id} name={id} position={p?.offset} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>{node}</group>;};
  const board=useMemo(()=>{const s=new Shape();s.moveTo(-7,-parkingStartRearEdge);s.lineTo(7,-parkingStartRearEdge);s.lineTo(7,7);s.lineTo(-7,7);s.closePath();for(const[x,z]of parkingStartMounts){const h=new Path();h.absarc(x,-z,.85,0,Math.PI*2,true);s.holes.push(h);}return s;},[]);
  return <group name="parking-start-panel" position={[25,49,12]}>
    {tag('parking-start-board',<mesh position={[0,-.8,0]} rotation={[-Math.PI/2,0,0]} castShadow><extrudeGeometry args={[board,{depth:1.6,bevelEnabled:false,curveSegments:32}]}/><meshStandardMaterial color={c('parking-start-board','#27676c')} roughness={.6}/></mesh>)}
    {parkingStartMounts.map(([x,z],i)=><group key={i} position={[x,0,z]}>
      {tag('parking-start-spacer-'+i,<group position={[0,-6.5,0]}><Bored outer={1.6} inner={.85} depth={5.7} color={c('parking-start-spacer-'+i,'#d5cbb5')}/></group>)}
      {tag('parking-start-bolt-'+i,<>
        <mesh position={[0,-5.8,0]} castShadow><cylinderGeometry args={[.75,.75,14,24]}/><meshStandardMaterial color={c('parking-start-bolt-'+i,'#adbcc3')} metalness={.75} roughness={.3}/></mesh>
        <group position={[0,.8,0]}><Bored outer={1.6} inner={.85} depth={.4} color={c('parking-start-bolt-'+i,'#becad0')}/></group>
        <mesh position={[0,1.6,0]} castShadow><cylinderGeometry args={[1.25,1.25,.8,32]}/><meshStandardMaterial color={c('parking-start-bolt-'+i,'#bac8cf')} metalness={.75} roughness={.3}/></mesh>
        <SlottedCap color={c('parking-start-bolt-'+i,'#bac8cf')}/>
        {Array.from({length:10},(_,n)=><mesh key={n} position={[0,-12.6+n*.32,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.75,.04,4,20]}/><meshStandardMaterial color={c('parking-start-bolt-'+i,'#8fa2ad')} metalness={.7}/></mesh>)}
      </>)}
      {tag('parking-start-nut-'+i,<group position={[0,-12.3,0]} rotation={[0,poses?.['parking-start-nut-'+i]?.turnRadians??0,0]}><Bored outer={1.65} inner={.85} depth={1.8} hex color={c('parking-start-nut-'+i,'#a2b2bc')}/></group>)}
    </group>)}
    {tag('parking-start-body',<><mesh position={[0,2.4,0]} castShadow><boxGeometry args={[6,3.2,6]}/><meshStandardMaterial color={c('parking-start-body','#25343c')}/></mesh><mesh position={[0,4.1,0]}><boxGeometry args={[6.1,.4,6.1]}/><meshStandardMaterial color={c('parking-start-body','#b9c3c7')} metalness={.7} roughness={.35}/></mesh></>)}
    {tag('parking-start-actuator',<mesh position={[0,5.1,0]} castShadow><cylinderGeometry args={[1.6,1.6,1.6,24]}/><meshStandardMaterial color={c('parking-start-actuator','#493e58')}/></mesh>)}
    {tag('parking-start-contacts',<>{[-1,1].flatMap(side=>[-2.3,2.3].map(z=><mesh key={side+','+z} position={[side*3.6,1.1,z]}><boxGeometry args={[1.3,.5,.65]}/><meshStandardMaterial color={c('parking-start-contacts','#c6bb95')} metalness={.7}/></mesh>))}</>)}
  </group>;
}
