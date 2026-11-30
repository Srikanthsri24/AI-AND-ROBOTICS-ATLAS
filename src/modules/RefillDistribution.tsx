import {useLayoutEffect,useRef} from 'react';
import {Group,InstancedMesh,Matrix4,Vector3,DoubleSide} from 'three';
import type {ThreeEvent} from '@react-three/fiber';
import Mini from './BluetoothMiniBreadboard';
import {carMiniHole,carMiniBreadboard as d} from '../data/bluetooth-mini-breadboard';
import {refillDistribution as at,refillDistributionStrips as strips} from '../data/tank-refill-distribution';
/** Replace only the two designated source instances with individually owned,
 * identically dimensioned metal meshes. Other Mini consumers are untouched. */
export default function RefillDistribution({selected,choose}:{selected:string;choose:(id:string)=>void}){
 const source=useRef<Group>(null);
 useLayoutEffect(()=>{source.current?.traverse(o=>{if(!(o instanceof InstancedMesh))return;const matrix=new Matrix4(),hide=(i:number)=>{o.getMatrixAt(i,matrix);matrix.scale(new Vector3(0,0,0));o.setMatrixAt(i,matrix);};for(const s of strips){const bankIndex=s.column*2+(s.bank<0?0:1);if(o.count===34)hide(bankIndex);if(o.count===170)for(let row=0;row<5;row++)hide(bankIndex*5+row);if(o.count===340)for(let row=0;row<5;row++)for(let side=0;side<2;side++)hide((bankIndex*5+row)*2+side);}o.instanceMatrix.needsUpdate=true;o.computeBoundingBox();o.computeBoundingSphere();});},[]);
 const choosePart=(id:string)=>(e:ThreeEvent<MouseEvent>)=>{e.stopPropagation();choose(id);};
 return <group name="refill-distribution-assembly" position={[...at]} scale={50}><group ref={source} name="refill-sensor-distribution" userData={{partId:'refill-sensor-distribution'}} onClick={choosePart('refill-sensor-distribution')}><Mini selected={selected==='refill-sensor-distribution'} flatBase cpuGlyphs/></group>{strips.map(s=>{const x=(s.column-8)*d.pitch,z=s.bank*(d.bankGap/2+2*d.pitch),color=selected===s.id?'#c4a2ff':'#b9ac80',material=<meshStandardMaterial color={color} metalness={.65} roughness={.4} side={DoubleSide}/>;return <group key={s.id} name={s.id} userData={{partId:s.id}} onClick={choosePart(s.id)}><mesh name={s.id+'-clip'} position={[x,.07,z]}><boxGeometry args={[.026,.010,.23]}/>{material}</mesh>{Array.from({length:5},(_,row)=>{const p=carMiniHole(s.column,s.bank,row);return <group key={row}><mesh name={s.id+'-ring-'+row} position={[p[0],.14,p[2]]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.009,.013,12]}/><meshStandardMaterial color={color} metalness={.65} roughness={.4} side={DoubleSide}/></mesh>{[-1,1].map(side=><mesh key={side} position={[p[0]+side*.008,.1075,p[2]]}><boxGeometry args={[.004,.065,.014]}/><meshStandardMaterial color={color} metalness={.65} roughness={.4}/></mesh>)}</group>;})}</group>;})}</group>;
}
