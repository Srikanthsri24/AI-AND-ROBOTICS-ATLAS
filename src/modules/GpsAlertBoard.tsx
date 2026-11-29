import {useMemo,type ReactNode} from 'react';
import {Text} from '@react-three/drei';
import {Path,Shape} from 'three';
import layout from '../data/gps-alert-board-layout.json';
import Tracks from './FlatCopperTracks';
import {gpsFixIndicator} from '../data/gps-alert-indicator';

const font=new URL('./fonts/NotoSans-Regular.ttf',document.baseURI).href;

type Props={selected:string;choose:(id:string)=>void;fix:boolean;powered?:boolean;clockMs?:number};
/** Manufacturer XY becomes model X,-Z. Dimensions in mm; component heights are visual estimates. */
export default function GpsAlertBoard({selected,choose,fix,powered=false,clockMs=0}:Props){
 const statusOn=gpsFixIndicator(powered,fix,clockMs);
 const pcb=useMemo(()=>{
  const s=new Shape(),w=25.4,h=34.29,r=2.54;
  s.moveTo(r,0);s.lineTo(w-r,0);s.quadraticCurveTo(w,0,w,r);s.lineTo(w,h-r);s.quadraticCurveTo(w,h,w-r,h);s.lineTo(r,h);s.quadraticCurveTo(0,h,0,h-r);s.lineTo(0,r);s.quadraticCurveTo(0,0,r,0);
  for(const e of layout.elements){const p=layout.packages[e.library+':'+e.package as keyof typeof layout.packages];
   if(e.package==='MOUNTINGHOLE_2.5_PLATED'){const hole=new Path();hole.absarc(e.x,e.y,1.25,0,Math.PI*2,true);s.holes.push(hole);}
   if(e.name==='JP1')for(const pad of p.pad){const hole=new Path();hole.absarc(e.x-pad.x,e.y-pad.y,pad.drill/2,0,Math.PI*2,true);s.holes.push(hole);}
  }return s;
 },[]);
 const c=(id:string,normal:string)=>selected===id?'#bb91ff':normal;
 const part=(id:string,node:ReactNode)=><group key={id} name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>{node}</group>;
 const box=(id:string,at:[number,number,number],size:[number,number,number],color:string,metal=0)=><mesh key={id+at.join(',')} position={at} castShadow><boxGeometry args={size}/><meshStandardMaterial color={c(id,color)} metalness={metal} roughness={metal?.3:.55}/></mesh>;
 const header=layout.elements.find(e=>e.name==='JP1')!;
 const pads=layout.packages['microbuilder:1X09_ROUND_70'].pad;
 return <group position={[-12.7,0,17.145]}>
  {part('gps-pcb',<mesh position={[0,-1.6,0]} rotation={[-Math.PI/2,0,0]} castShadow receiveShadow><extrudeGeometry args={[pcb,{depth:1.6,bevelEnabled:false,curveSegments:16}]}/><meshStandardMaterial color={c('gps-pcb','#125d89')} roughness={.47}/></mesh>)}
  {part('gps-tracks',<Tracks tracks={layout.tracks} scale={1} centreX={0} centreY={0} height={.026} color={c('gps-tracks','#17688e')}/>)}
  {pads.map(p=>{const net=Object.entries(layout.header).find(([,pin])=>pin===p.name)![0],id='gps-pin-'+net,x=header.x-p.x,z=-header.y;return part(id,<>
   <mesh position={[x,.025,z]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.5,.889,24]}/><meshStandardMaterial color={c(id,'#d5b765')} metalness={.8} roughness={.3}/></mesh>
   {box(id,[x,1.27,z],[2.5,2.54,2.5],'#25272f')}
   {box(id,[x,2,z],[.64,10,.64],'#cdb875',.8)}
   <Text font={font} position={[x,.05,z-2.1]} rotation={[-Math.PI/2,0,Math.PI/2]} fontSize={.85} color="white" anchorX="left">{net==='VBACKUP'?'VBAT':net==='ENABLE'?'EN':net==='1PPS'?'PPS':net}</Text>
  </>);})}
  {layout.elements.filter(e=>e.package==='MOUNTINGHOLE_2.5_PLATED').map(e=>part('gps-mount-'+e.name,<mesh position={[e.x,.025,-e.y]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[1.25,2.1,36]}/><meshStandardMaterial color={c('gps-mount-'+e.name,'#bca65c')} metalness={.8}/></mesh>))}
  {layout.elements.filter(e=>['0805-NO','SOD-323','SOT23-5','CHIPLED_0805'].includes(e.package)).map(e=>{
   const id='gps-'+e.name,p=layout.packages[e.library+':'+e.package as keyof typeof layout.packages],angle=Number((e.rot||'R0').replace('R',''))*Math.PI/180;
   return <group key={id} position={[e.x,0,-e.y]} rotation={[0,angle,0]}>{part(id,<>
    {p.smd.map((pad,i)=><mesh key={i} position={[pad.x,.12,-pad.y]}><boxGeometry args={[pad.dx,.24,pad.dy]}/><meshStandardMaterial color={c(id,'#c7c9c8')} metalness={.8} roughness={.3}/></mesh>)}
    {box(id,[0,.6,0],e.package==='SOT23-5'?[1.6,1.1,2.9]:[1.25,.65,1.7],e.name.startsWith('C')?'#c5ae87':'#303239')}
    {e.name==='LED1'&&<mesh position={[0,1,0]}><boxGeometry args={[.9,.3,1.2]}/><meshStandardMaterial color="#e94845" emissive="#ff3939" emissiveIntensity={statusOn?1.8:.02}/></mesh>}
   </>)}</group>;
  })}
  {part('gps-antenna',<group position={[12.192,0,-17.526]} rotation={[0,Math.PI/2,0]}>
   {box('gps-antenna',[0,1.3,0],[16,2.6,16],'#25472f')}
   {box('gps-antenna',[0,3.75,0],[15,2.3,15],'#e0d8b9')}
   {box('gps-antenna',[0,4.94,0],[13.8,.08,13.8],'#b6ae91',.35)}
   <mesh position={[.2,5.02,-.8]}><cylinderGeometry args={[1.25,1.25,.12,32]}/><meshStandardMaterial color={c('gps-antenna','#c6bd9f')} metalness={.6}/></mesh>
  </group>)}
  {part('gps-ufl',<group position={[18.923,0,-28.956]}>
   {box('gps-ufl',[0,.7,0],[3,1.4,3],'#dfded2')}
   <mesh position={[0,1.6,0]}><cylinderGeometry args={[1.2,1.2,.5,32,1,true]}/><meshStandardMaterial color={c('gps-ufl','#b9bdc1')} metalness={.95} roughness={.23}/></mesh>
   <mesh position={[0,1.55,0]}><cylinderGeometry args={[.17,.17,.4,16]}/><meshStandardMaterial color={c('gps-ufl','#d7b15b')} metalness={.85}/></mesh>
  </group>)}
  {part('gps-backup-holder',<group position={[12.7,-2.8,-27.051]}>
   <mesh><cylinderGeometry args={[6.65,6.65,2.4,48]}/><meshStandardMaterial color={c('gps-backup-holder','#222731')} roughness={.55}/></mesh>
   {box('gps-backup-holder',[0,-1.25,0],[13,.35,3.4],'#adb3b8',.85)}
   {[-8.22,8.22].map(x=>box('gps-backup-holder',[x,.6,0],[3.2,.4,3.2],'#bfc1c4',.8))}
  </group>)}
  <Text font={font} position={[9,.08,-31.6]} rotation={[-Math.PI/2,0,0]} fontSize={1.1} color="white">ULTIMATE GPS</Text>
 </group>;
}
