import type {ParkingCourse} from '../data/self-parking-world';
export default function Course({course,isolated,calibration=false}:{course:ParkingCourse;isolated:boolean;calibration?:boolean}){
 return <group name="parking-course">
  <mesh position={[150,-1,-600]} receiveShadow onClick={e=>e.stopPropagation()}><boxGeometry args={[1050,2,2900]}/><meshStandardMaterial color="#354258" roughness={.9}/></mesh>
  {!isolated&&course.targets.map(b=>b.id==='calibration-target'?<group key={b.id} name={b.id} position={[(b.x0+b.x1)/2,0,(b.z0+b.z1)/2]} onClick={e=>e.stopPropagation()}>
   <mesh position={[0,b.height/2,0]} castShadow receiveShadow><boxGeometry args={[b.x1-b.x0,b.height,b.z1-b.z0]}/>{Array.from({length:6},(_,i)=><meshStandardMaterial key={i} attach={'material-'+i} color={i===(b.x1-b.x0===20?1:b.z1<0?4:5)?'#e5dfd2':'#a98a63'} roughness={.8}/>)}</mesh>
   <mesh position={[0,4,0]} castShadow receiveShadow><boxGeometry args={[b.x1-b.x0===20?80:140,8,b.x1-b.x0===20?140:80]}/><meshStandardMaterial color="#8e7555" roughness={.85}/></mesh>
  </group>:<mesh key={b.id} name={b.id} position={[(b.x0+b.x1)/2,b.height/2,(b.z0+b.z1)/2]} castShadow receiveShadow onClick={e=>e.stopPropagation()}><boxGeometry args={[b.x1-b.x0,b.height,b.z1-b.z0]}/><meshStandardMaterial color={b.id==='bay-obstacle'?'#b26e66':b.id==='outer-bay-wall'?'#636685':'#8e7b69'} roughness={.85}/></mesh>)}
  {!calibration&&Array.from({length:15},(_,i)=><mesh key={i} position={[-170,.2,600-i*170]}><boxGeometry args={[6,.4,70]}/><meshStandardMaterial color="#d1c9b4" polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-1}/></mesh>)}
  {!calibration&&<mesh position={[340,.2,-course.gapMm/2]}><boxGeometry args={[420,.4,course.gapMm]}/><meshStandardMaterial color="#4d4c6c" polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-1}/></mesh>}
 </group>;
}
