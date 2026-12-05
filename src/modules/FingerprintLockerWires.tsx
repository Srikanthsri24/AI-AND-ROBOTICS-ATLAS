import {memo,useMemo,useEffect,useRef,type ReactNode,type RefObject} from 'react';
import {useFrame} from '@react-three/fiber';
import {Group,Quaternion,Vector3,TubeGeometry} from 'three';
import {PortEnd} from './LightInterlockWires';
import {rewriteCubeSatTube} from './cubesat-tube-motion';
import {lockerWires,lockerDistributionWireIds,lockerPortAt,lockerPortConducts,type LockerWireId,type LockerWireMotion,type LockerWireMotions} from '../data/fingerprint-locker-wiring';
import {lockerWireCurve,lockerWireLengths} from '../data/fingerprint-locker-wire-routes';
const fitted={from:0,to:0},noop=()=>{};
function Wire({id,selected,choose,target,paused,onMotion,controlled}:{id:LockerWireId;selected:string;choose:(id:string)=>void;target:LockerWireMotion;controlled?:RefObject<LockerWireMotions>;paused:boolean;onMotion:(id:LockerWireId,m:LockerWireMotion)=>void}){
 const w=lockerWires.find(w=>w.id===id)!,root=useRef<Group>(null),from=useRef<Group>(null),to=useRef<Group>(null),actual=useRef({...controlled?.current[id]??target}),last=useRef(''),geometry=useMemo(()=>new TubeGeometry(lockerWireCurve(id,actual.current),320,.5,10,false),[id]),q=useMemo(()=>(['from','to'] as const).map(end=>new Quaternion().setFromUnitVectors(new Vector3(0,1,0),new Vector3(...w[end].axis))),[w]);useEffect(()=>()=>geometry.dispose(),[geometry]);
 useFrame((_,dt)=>{if(document.hidden)return;const p=actual.current,step=paused?0:Math.min(dt,.05)*12,next=controlled?.current[id]??{from:p.from+Math.sign(target.from-p.from)*Math.min(step,Math.abs(target.from-p.from)),to:p.to+Math.sign(target.to-p.to)*Math.min(step,Math.abs(target.to-p.to))};if(next.from!==p.from||next.to!==p.to)rewriteCubeSatTube(geometry,lockerWireCurve(id,next));actual.current=next;from.current?.position.copy(lockerPortAt(w.from,next.from));to.current?.position.copy(lockerPortAt(w.to,next.to));const path=geometry.userData.motionPath??geometry.parameters.path;if(root.current)root.current.userData={...next,busy:next.from!==target.from||next.to!==target.to,length:path.getLength(),nominal:lockerWireLengths[id]};const key=Math.round(next.from*10)+'/'+Math.round(next.to*10)+'/'+(next.from===0)+'/'+(next.to===0)+'/'+lockerPortConducts(w.from,next.from)+'/'+lockerPortConducts(w.to,next.to);if(key!==last.current){last.current=key;onMotion(id,{...next});}},controlled?-.06:-.1);
 const tag=(part:string,node:ReactNode)=><group key={part} name={part} userData={{partId:part}} onClick={e=>{e.stopPropagation();choose(part);}}>{node}</group>;
 return <group ref={root} name={'locker-wire-assembly-'+id}>
 {tag('locker-wire-'+id,<mesh name={'locker-wire-jacket-'+id} geometry={geometry} castShadow><meshStandardMaterial color={selected==='locker-wire-'+id?'#b78be8':w.color} roughness={.55}/></mesh>)}
 {(['from','to'] as const).map((end,i)=>{const part='locker-wire-'+id+'-'+end;return tag(part,<group name={part+'-mover'} ref={end==='from'?from:to} position={lockerPortAt(w[end],actual.current[end])} quaternion={q[i]}><PortEnd port={{...w[end],at:[...w[end].at],axis:[...w[end].axis]}} id={part} selected={selected}/></group>);})}
 </group>;
}
function FingerprintLockerWires({selected,choose,motions={},paused=false,onMotion=noop,ids=lockerDistributionWireIds,controlled}:{selected:string;choose:(id:string)=>void;motions?:LockerWireMotions;paused?:boolean;onMotion?:(id:LockerWireId,m:LockerWireMotion)=>void;ids?:readonly LockerWireId[];controlled?:RefObject<LockerWireMotions>}){return <group name="locker-distribution-wires">{ids.map(id=><Wire key={id} {...{id,selected,choose,paused,onMotion,controlled}} target={motions[id]??fitted}/>)}</group>;}
export default memo(FingerprintLockerWires);
