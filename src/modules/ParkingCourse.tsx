import type {ParkingCourse} from '../data/self-parking-world';
export default function Course({course,isolated,calibration=false,selected='',choose}:{course:ParkingCourse;isolated:boolean;calibration?:boolean;selected?:string;choose?:(id:string)=>void}){
 const key=(id:string)=>'parking-course-'+id,tag=(id:string)=>choose?{partId:key(id)}:{},color=(id:string,value:string)=>selected===key(id)?'#b78be8':value;
 return <group name="parking-course">
  <mesh name="parking-course-road" userData={tag('road')} position={[150,-1,-600]} receiveShadow onClick={e=>{e.stopPropagation();choose?.(key('road'));}}><boxGeometry args={[1050,2,2900]}/><meshStandardMaterial color={color('road','#354258')} roughness={.9}/></mesh>
  {!isolated&&course.targets.map(b=>b.id==='calibration-target'?<group key={b.id} name={b.id} userData={tag(b.id)} position={[(b.x0+b.x1)/2,0,(b.z0+b.z1)/2]} onClick={e=>{e.stopPropagation();choose?.(key(b.id));}}>
   <mesh position={[0,b.height/2,0]} castShadow receiveShadow><boxGeometry args={[b.x1-b.x0,b.height,b.z1-b.z0]}/>{Array.from({length:6},(_,i)=><meshStandardMaterial key={i} attach={'material-'+i} color={color(b.id,i===(b.x1-b.x0===20?1:b.z1<0?4:5)?'#e5dfd2':'#a98a63')} roughness={.8}/>)}</mesh>
   <mesh position={[0,4,0]} castShadow receiveShadow><boxGeometry args={[b.x1-b.x0===20?80:140,8,b.x1-b.x0===20?140:80]}/><meshStandardMaterial color="#8e7555" roughness={.85}/></mesh>
  </group>:<mesh key={b.id} name={b.id} userData={tag(b.id)} position={[(b.x0+b.x1)/2,b.height/2,(b.z0+b.z1)/2]} castShadow receiveShadow onClick={e=>{e.stopPropagation();choose?.(key(b.id));}}><boxGeometry args={[b.x1-b.x0,b.height,b.z1-b.z0]}/><meshStandardMaterial color={color(b.id,b.id==='bay-obstacle'?'#b26e66':b.id==='outer-bay-wall'?'#636685':'#8e7b69')} roughness={.85}/></mesh>)}
  {!calibration&&Array.from({length:15},(_,i)=><mesh key={i} position={[-170,.2,600-i*170]}><boxGeometry args={[6,.4,70]}/><meshStandardMaterial color="#d1c9b4" polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-1}/></mesh>)}
  {!calibration&&<mesh userData={tag('bay')} position={[340,.2,-course.gapMm/2]} onClick={e=>{e.stopPropagation();choose?.(key('bay'));}}><boxGeometry args={[420,.4,course.gapMm]}/><meshStandardMaterial color={color('bay','#4d4c6c')} polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-1}/></mesh>}
 </group>;
}
