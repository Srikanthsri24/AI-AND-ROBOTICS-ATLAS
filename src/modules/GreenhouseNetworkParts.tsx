import {memo,useMemo,type ReactNode} from 'react';
import {Quaternion,Vector3} from 'three';
import {greenhouseNetworkPorts,greenhouseNetworkPlug,greenhouseNetworkCable,type GreenhouseNetworkEnd} from '../data/greenhouse-network-fitting';
import type {GreenhouseNetworkFitting} from '../data/greenhouse-network';
type P=[number,number,number];
function GreenhouseNetworkParts({state,selected,choose}:{state:GreenhouseNetworkFitting;selected:string;choose:(id:string)=>void}){
 const curve=useMemo(()=>greenhouseNetworkCable(state),[state.host,state.shield]),color=(id:string,c:string)=>selected===id?'#c4a2ff':c;
 const tag=(id:string,node:ReactNode)=><group key={id} name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>{node}</group>;
 const box=(id:string,at:P,size:P,c:string,metal=0)=><mesh key={at.join(',')} position={at} castShadow><boxGeometry args={size}/>{id.endsWith('-plug')?<meshPhysicalMaterial color={color(id,c)} roughness={.2} clearcoat={1} transparent opacity={.8}/>:<meshStandardMaterial color={color(id,c)} metalness={metal} roughness={metal?.3:.5}/>}</mesh>;
 const beam=(id:string,a:P,b:P,width:number,depth:number,c:string,metal=0)=>{const av=new Vector3(...a),bv=new Vector3(...b),delta=bv.clone().sub(av),q=new Quaternion().setFromUnitVectors(new Vector3(0,1,0),delta.clone().normalize());return <mesh position={av.add(bv).multiplyScalar(.5)} quaternion={q} castShadow><boxGeometry args={[width,delta.length(),depth]}/>{id.endsWith('-plug')?<meshPhysicalMaterial color={color(id,c)} roughness={.2} clearcoat={1} transparent opacity={.8}/>:<meshStandardMaterial color={color(id,c)} metalness={metal} roughness={metal?.3:.5}/>}</mesh>;};
 const socket='greenhouse-network-host-',s=(id:string)=>socket+id;
 const plug=(end:GreenhouseNetworkEnd)=>{const prefix=`greenhouse-network-${end}-`,body=prefix+'plug',contacts=prefix+'contacts',clip=prefix+'clip',boot=prefix+'boot',phase=state[end],press=Math.min(1,phase/.1,(1-phase)/.1);return <group key={end} name={prefix+'assembly'} position={greenhouseNetworkPlug(end,state)} rotation={[0,greenhouseNetworkPorts[end].rotation,0]}>
 {tag(body,<>{box(body,[4.75,3.575,0],[15.5,1.45,11.6],'#c4d2dc')}{box(body,[-2,6.6,0],[2,8.2,11.6],'#c4d2dc')}{[-1,1].map(side=>box(body,[4.75,6.775,side*5.6],[15.5,7.85,.4],'#c4d2dc'))}{Array.from({length:9},(_,i)=>box(body,[6.75,6.3,(i-4)*1.02],[11.5,4,.35],'#c4d2dc'))}{Array.from({length:8},(_,i)=>{const z=(i-3.5)*1.02;return <group key={i}>{beam(body,[8,4.9+(8-3.318)*5.2/10.5-.62,z],[12,4.9+(12-3.318)*5.2/10.5-.62,z],.6,.75,'#c4d2dc')}</group>;})}</>)}
 {tag(contacts,<>{Array.from({length:8},(_,i)=>{const z=(i-3.5)*1.02;return <group key={i}>{beam(contacts,[8,4.9+(8-3.318)*5.2/10.5-.18,z],[12,4.9+(12-3.318)*5.2/10.5-.18,z],.28,.38,'#c8ad67',.85)}</group>;})}</>)}
 {tag(clip,<group position={[-7,10.8-press*1.2,0]} rotation={[0,0,-press*.08]}>{box(clip,[0,0,0],[8,.65,3],'#b4c5d5')}{box(clip,[3.8,.3,0],[.7,.8,3],'#b4c5d5')}</group>)}
 {tag(boot,<>{box(boot,[-11,6.4,0],[16,8.8,12.6],'#53668d')}<mesh position={[-23.5,6.4,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[2.4,4.4,9,32]}/><meshStandardMaterial color={color(boot,'#53668d')} roughness={.6}/></mesh>{[-18.5,-20,-21.5].map(x=>box(boot,[x,6.4,0],[.5,6.5,6.5],'#53668d'))}</>)}
 </group>;};
 return <group name="greenhouse-network-hardware">
 <group position={greenhouseNetworkPorts.host.at} rotation={[0,Math.PI/2,0]}>
 {tag(s('shell'),<>{box(s('shell'),[10.875,.18,0],[21.75,.36,15.5],'#b8bec5',.85)}{box(s('shell'),[10.875,13.15,0],[21.75,.4,15.5],'#b8bec5',.85)}{[-1,1].map(side=>box(s('shell'),[10.875,6.6,side*7.58],[21.75,12.9,.34],'#b8bec5',.85))}{box(s('shell'),[21.55,6.6,0],[.4,12.9,15.5],'#b8bec5',.85)}{box(s('shell'),[.175,12,0],[.35,2.3,15.5],'#c4c9ce',.65)}{box(s('shell'),[.175,1.35,0],[.35,2.7,15.5],'#c4c9ce',.65)}{[-1,1].map(side=>box(s('shell'),[.175,6.65,side*6.98],[.35,8.9,1.55],'#c4c9ce',.65))}</>)}
 {tag(s('insert'),<>{box(s('insert'),[17.4,6.65,0],[7.5,12.4,14.7],'#232b31')}{[-1,1].map(side=>box(s('insert'),[6.6,6.5,side*6.9],[13.2,11.8,1],'#232b31'))}{box(s('insert'),[6.6,1.3,0],[13.2,2,12.8],'#232b31')}{box(s('insert'),[6.6,12.3,0],[13.2,1,12.8],'#232b31')}</>)}
 {tag(s('springs'),<>{Array.from({length:8},(_,i)=>{const z=(i-3.5)*1.02;return <group key={i}>{beam(s('springs'),[3.318,4.9,z],[13.818,10.1,z],.34,.22,'#c8b068',.85)}</group>;})}</>)}
 </group>
 {plug('host')}{plug('shield')}
 {tag('greenhouse-network-cable',<mesh name="greenhouse-network-cable-jacket" castShadow><tubeGeometry args={[curve,480,2.4,16,false]}/><meshStandardMaterial color={color('greenhouse-network-cable','#7189b7')} roughness={.6}/></mesh>)}
 </group>;
}
export default memo(GreenhouseNetworkParts);
