import {memo,useMemo,useRef,useEffect,type ReactNode} from 'react';
import {useFrame,type ThreeEvent} from '@react-three/fiber';
import {Group,Shape,Path,TubeGeometry} from 'three';
import {rewriteCubeSatTube} from './cubesat-tube-motion';
import {roomDialWireSpecs,roomDialWirePorts,roomDialWireCurve,roomDialWireHook,type RoomDialWireKey,type RoomDialWireMotion} from '../data/room-dial-wires';
type Props={selected:string;choose:(id:string,e?:ThreeEvent<MouseEvent>)=>void;motion:{current:Record<RoomDialWireKey,RoomDialWireMotion>}};
const gripSettings={depth:6,bevelEnabled:false},bootSettings={depth:1,bevelEnabled:false,curveSegments:24};
const Wire=memo(function Wire({wire,selected,choose,motion}:{wire:typeof roomDialWireSpecs[number]}&Props){
 const mover=useRef<Group>(null),last=useRef(-1),geometry=useMemo(()=>new TubeGeometry(roomDialWireCurve(wire.key,motion.current[wire.key]),240,.45,10,false),[wire.key]),hook=useMemo(()=>new TubeGeometry(roomDialWireHook(wire.key),64,.22,10,false),[wire.key]);
 const shapes=useMemo(()=>{const grip=new Shape();grip.moveTo(-1.05,-1.05);grip.lineTo(1.05,-1.05);grip.lineTo(1.05,1.05);grip.lineTo(-1.05,1.05);grip.closePath();const h=new Path();h.moveTo(-.45,-.45);h.lineTo(-.45,.45);h.lineTo(.45,.45);h.lineTo(.45,-.45);h.closePath();grip.holes.push(h);const boot=new Shape();boot.absarc(0,0,.65,0,Math.PI*2,false);const b=new Path();b.absarc(0,0,.3,0,Math.PI*2,true);boot.holes.push(b);return {grip,boot};},[]);
 useEffect(()=>()=>{geometry.dispose();hook.dispose();},[geometry,hook]);
 useFrame(()=>{const m=motion.current[wire.key];if(last.current!==m.source){mover.current?.position.copy(roomDialWirePorts(wire.key,m).sourceTip);rewriteCubeSatTube(geometry,roomDialWireCurve(wire.key,m));last.current=m.source;}},-.3);
 const id='room-dial-wire-'+wire.key,p=roomDialWirePorts(wire.key,{source:0}),c=(owner:string,color:string)=>selected===owner?'#b78be8':color;
 const tag=(owner:string,node:ReactNode)=><group name={owner} userData={{partId:owner}} onClick={e=>{e.stopPropagation();choose(owner,e);}}>{node}</group>;
 return <group name={id+'-assembly'}>
 {tag(id,<mesh name={id+'-jacket'} geometry={geometry} castShadow><meshStandardMaterial color={c(id,wire.color)} roughness={.55}/></mesh>)}
 <group ref={mover} name={id+'-source-mover'} position={roomDialWirePorts(wire.key,motion.current[wire.key]).sourceTip}>
 {tag(id+'-source-contact',<><mesh name={id+'-source-shaft'} position={[0,3,0]}><boxGeometry args={[.64,6,.64]}/><meshStandardMaterial color={c(id+'-source-contact','#b9ac83')} metalness={.75} roughness={.3}/></mesh><mesh name={id+'-source-crimp'} position={[0,9.5,0]}><cylinderGeometry args={[.24,.24,7,24]}/><meshStandardMaterial color={c(id+'-source-contact','#b9ac83')} metalness={.75} roughness={.3}/></mesh></>)}
 {tag(id+'-source-grip',<><mesh name={id+'-source-housing'} position={[0,6,0]} rotation={[-Math.PI/2,0,0]} castShadow><extrudeGeometry args={[shapes.grip,gripSettings]}/><meshStandardMaterial color={c(id+'-source-grip','#293748')} roughness={.6}/></mesh><mesh name={id+'-source-boot'} position={[0,12,0]} rotation={[-Math.PI/2,0,0]}><extrudeGeometry args={[shapes.boot,bootSettings]}/><meshStandardMaterial color={c(id+'-source-grip',wire.color)} roughness={.6}/></mesh></>)}
 </group>
 {tag(id+'-joint',<><mesh name={id+'-copper-hook'} geometry={hook} castShadow><meshStandardMaterial color={c(id+'-joint','#bc8458')} roughness={.35} metalness={.8}/></mesh><mesh name={id+'-solder-fillet'} position={[p.eyelet.x,p.eyelet.y,p.eyelet.z+.65]} scale={[1.15,.9,.5]} castShadow><sphereGeometry args={[.8,24,16]}/><meshStandardMaterial color={c(id+'-joint','#b8bec7')} metalness={.8} roughness={.28}/></mesh></>)}
 </group>;
});
export default function RoomDialWires(props:Props){return <group name="room-dial-wires">{roomDialWireSpecs.map(wire=><Wire key={wire.key} wire={wire} {...props}/>)}</group>;}
