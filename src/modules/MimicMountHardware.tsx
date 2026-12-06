import type {MimicPoint} from '../data/mimic-hand-mechanics';
export function MimicScrew({at,color='#aeb6bc',radius=1.7,length=5}:{at:MimicPoint;color?:string;radius?:number;length?:number}){return <group position={at}>
 <mesh position={[0,-length/2,0]} castShadow><cylinderGeometry args={[radius*.45,radius*.45,length,12]}/><meshStandardMaterial color={color} metalness={.75} roughness={.32}/></mesh>
 <mesh position={[0,.45,0]} castShadow><cylinderGeometry args={[radius,radius,.9,24]}/><meshStandardMaterial color={color} metalness={.75} roughness={.3}/></mesh>
 {[0,Math.PI/2].map(rotation=><mesh key={rotation} position={[0,.91,0]} rotation={[0,rotation,0]}><boxGeometry args={[radius*1.25,.08,radius*.22]}/><meshStandardMaterial color="#3c4352"/></mesh>)}
 </group>;}
export function MimicWasher({at,color='#adb6ba',outer=2.7,inner=1.1}:{at:MimicPoint;color?:string;outer?:number;inner?:number}){return <mesh position={at} rotation={[-Math.PI/2,0,0]} castShadow><ringGeometry args={[inner,outer,32]}/><meshStandardMaterial color={color} metalness={.7} roughness={.35}/></mesh>;}
