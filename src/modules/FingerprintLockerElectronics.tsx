import {memo,useMemo,useLayoutEffect,useRef,type ReactNode} from 'react';
import {Text} from '@react-three/drei';
import {Shape,Path,Group} from 'three';
import Uno from './BluetoothCarUno';
import Breadboard from './BluetoothMiniBreadboard';
import Retainers from './SolarMeterBoardRetainers';
import {lockerElectronics as E,lockerUnoMounts,lockerDistribution,lockerBreadHole} from '../data/fingerprint-locker-electronics';
const omitted=lockerDistribution.map(s=>s.column+':'+s.bank);
const font=new URL('./fonts/NotoSans-Regular.ttf',document.baseURI).href;
function cpu(t:{gpuAccelerateSDF:boolean}|null){if(t)t.gpuAccelerateSDF=false;}
function FingerprintLockerElectronics({selected,choose,powered=false}:{selected:string;choose:(id:string)=>void;powered?:boolean}){
 const root=useRef<Group>(null);
 useLayoutEffect(()=>{root.current?.traverse(o=>{if(o.userData.partId&&!o.name)o.name=o.userData.partId;});},[]);
 const shapes=useMemo(()=>{const base=new Shape();base.moveTo(-41,-32.5);base.lineTo(41,-32.5);base.lineTo(41,32.5);base.lineTo(-41,32.5);base.closePath();for(const m of lockerUnoMounts){const h=new Path();h.absarc(m.at[0]-E.uno[0],-(m.at[2]-E.uno[2]),.8,0,Math.PI*2,true);base.holes.push(h);}const support=new Shape();support.absarc(0,0,2.5,0,Math.PI*2);const h=new Path();h.absarc(0,0,1.05,0,Math.PI*2,true);support.holes.push(h);return{base,support};},[]);
 const tag=(id:string,node:ReactNode)=><group key={id} name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>{node}</group>,color=(id:string,c:string)=>selected===id?'#b78be8':c;
 return <group ref={root} name="locker-electronics">
 {tag('locker-uno-base',<mesh name="locker-uno-base-solid" position={[E.uno[0],0,E.uno[2]]} rotation={[-Math.PI/2,0,0]} castShadow receiveShadow><extrudeGeometry args={[shapes.base,{depth:6,bevelEnabled:false,curveSegments:32}]}/><meshStandardMaterial color={color('locker-uno-base','#76618d')} roughness={.7}/></mesh>)}
 {tag('locker-uno-supports',<>{lockerUnoMounts.map((m,i)=><mesh key={i} name={'locker-uno-post-'+i} position={[m.at[0],6,m.at[2]]} rotation={[-Math.PI/2,0,0]} castShadow><extrudeGeometry args={[shapes.support,{depth:5.2,bevelEnabled:false,curveSegments:32}]}/><meshStandardMaterial color={color('locker-uno-supports','#e0d7e9')} roughness={.6}/></mesh>)}</>)}
 <Retainers {...{selected,choose}} retainers={lockerUnoMounts} name="locker-controller-retainers"/>
 <group name="locker-uno-unit" position={E.uno} scale={50}><Uno selected={selected} select={choose} powered={powered} partPrefix="locker-" individualHeaders cpuGlyphs flatUsbContacts exactContacts/></group>
 {tag('locker-breadboard',<group position={E.breadboard} scale={50}><Breadboard selected={selected==='locker-breadboard'} flatBase cpuGlyphs markStrips={false} omitStrips={omitted}/>
 {Array.from({length:17},(_,i)=>[-1,1].map(side=><Text key={i+':'+side} ref={cpu} position={[(i-8)*.0508,.201,side*.324]} rotation={[-Math.PI/2,0,0]} font={font} fontSize={.022} color="#5d506d" raycast={()=>{}}>{i+1}</Text>))}
 {([-1,1] as const).flatMap(bank=>Array.from({length:5},(_,row)=>{const p=lockerBreadHole(0,bank,row);return <Text key={bank+':'+row} ref={cpu} position={[-.45,.201,(p[2]-E.breadboard[2])/50]} rotation={[-Math.PI/2,0,0]} font={font} fontSize={.022} color="#5d506d" raycast={()=>{}}>{(bank<0?'ABCDE':'FGHIJ')[row]}</Text>;}))}
 </group>)}
 {lockerDistribution.map(strip=>{const centre=lockerBreadHole(strip.column,strip.bank,2),metal=color(strip.id,'#b9ac80');return tag(strip.id,<>
 <mesh name={strip.id+'-bar'} position={[centre[0],3.5,centre[2]]}><boxGeometry args={[1.3,.5,11.5]}/><meshStandardMaterial color={metal} metalness={.6} roughness={.43}/></mesh>
 {Array.from({length:5},(_,row)=>{const p=lockerBreadHole(strip.column,strip.bank,row);return <group key={row}><mesh name={strip.id+'-rim-'+row} position={[p[0],7,p[2]]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.45,.65,12]}/><meshStandardMaterial color={metal} side={2} metalness={.65} roughness={.4}/></mesh>{[-1,1].map(side=><mesh key={side} name={strip.id+'-spring-'+row+'-'+side} position={[p[0]+side*.4,5.375,p[2]]}><boxGeometry args={[.2,3.25,.7]}/><meshStandardMaterial color={metal} metalness={.65} roughness={.4}/></mesh>)}</group>;})}
 </>);})}
 </group>;
}
export default memo(FingerprintLockerElectronics);
