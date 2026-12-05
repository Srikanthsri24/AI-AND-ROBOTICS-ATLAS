import {useMemo,useRef,useEffect} from 'react';
import {useFrame} from '@react-three/fiber';
import {Group,TubeGeometry} from 'three';
import {PortEnd} from './LightInterlockWires';
import {rewriteCubeSatTube} from './cubesat-tube-motion';
import {trackerTetherLeads,trackerTetherCurve,trackerTetherPorts,trackerTetherAdvance,trackerTetherInitial,type TrackerTetherMotions,type TrackerTetherKey,type TrackerTetherMotion} from '../data/solar-tracker-tether';
import type {InterlockPort} from '../data/light-interlock-wiring';
type Props={pan:number;tilt:number;target:TrackerTetherMotions;selected:string;choose:(id:string)=>void;paused?:boolean;controlled?:boolean;onBoundary?:(key:TrackerTetherKey,motion:TrackerTetherMotion,busy:boolean)=>void};
function Lead({lead,pan,tilt,target,selected,choose,paused=false,controlled=false,onBoundary}:Omit<Props,'target'>&{lead:typeof trackerTetherLeads[number];target:TrackerTetherMotion}){
 const actual=useRef({...target}),root=useRef<Group>(null),head=useRef<Group>(null),board=useRef<Group>(null),lastPose=useRef(''),lastNotice=useRef('');
 const geometry=useMemo(()=>new TubeGeometry(trackerTetherCurve(lead.key,pan,tilt,actual.current),240,.45,8,false),[lead.key]);
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 const initial=trackerTetherPorts(lead.key,pan,tilt,actual.current),id='tracker-tether-'+lead.key;
 useFrame((_,dt)=>{
  const all=trackerTetherInitial(0),dest=trackerTetherInitial(0);all[lead.key]=actual.current;dest[lead.key]=target;
  const next=controlled?{...target}:trackerTetherAdvance(all,dest,Math.min(100,dt*1000),paused||document.hidden)[lead.key],signature=[pan,tilt,next.head,next.board].join('/');
  if(signature!==lastPose.current){const ports=trackerTetherPorts(lead.key,pan,tilt,next);head.current?.position.copy(ports.head);head.current?.quaternion.copy(ports.headQuaternion);board.current?.position.copy(ports.board);board.current?.quaternion.copy(ports.boardQuaternion);rewriteCubeSatTube(geometry,trackerTetherCurve(lead.key,pan,tilt,next));lastPose.current=signature;}
  actual.current=next;const busy=next.head!==target.head||next.board!==target.board;
  if(root.current)root.current.userData={...next,pan,tilt,busy,nominalLength:350};
  const notice=[next.head<3.9-1e-9,next.board<2.5-1e-9,busy].join('/');if(notice!==lastNotice.current){lastNotice.current=notice;onBoundary?.(lead.key,{...next},busy);}
 },-.1);
 const part=(suffix:string,children:React.ReactNode)=><group name={id+suffix} userData={{partId:id+suffix}} onClick={e=>{e.stopPropagation();choose(id+suffix);}}>{children}</group>;
 const port=(kind:'male'|'female'):InterlockPort=>({label:lead.key,node:lead.key,at:[0,0,0],axis:[0,1,0],kind});
 return <group ref={root} name={id+'-assembly'}>
 {part('',<mesh name={id+'-jacket'} geometry={geometry} castShadow><meshStandardMaterial color={selected===id?'#b78be8':lead.color} roughness={.55}/></mesh>)}
 {part('-head',<group ref={head} position={initial.head} quaternion={initial.headQuaternion}><PortEnd port={port('female')} id={id+'-head'} selected={selected}/></group>)}
 {part('-board',<group ref={board} position={initial.board}><PortEnd port={port('male')} id={id+'-board'} selected={selected}/></group>)}
 </group>;
}
export default function TrackerTether(props:Props){return <group name="tracker-five-lead-tether">{trackerTetherLeads.map(lead=><Lead key={lead.key} {...props} lead={lead} target={props.target[lead.key]}/>)}</group>;}
