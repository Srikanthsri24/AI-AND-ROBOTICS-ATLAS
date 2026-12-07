import type {} from '@react-three/fiber';

/** Presentation only: a non-selectable, shadow-receiving bench below the
 * millimetre assembly. It is outside the physical-parts inspection root. */
export default function MotionPickWorkbenchSurface(){return <group name="motion-study-work-surface" userData={{environmentOnly:true}}>
 <mesh name="motion-study-bench" position={[-100,-.2,230]} rotation={[-Math.PI/2,0,0]} receiveShadow raycast={()=>{}}><planeGeometry args={[1200,1200]}/><meshStandardMaterial color="#dfe5ef" roughness={.88} metalness={.02}/></mesh>
 <gridHelper name="motion-study-bench-grid" position={[-100,-.18,230]} args={[1200,48,'#8e94b0','#a9b4c7']} material-opacity={.23} material-transparent raycast={()=>{}}/>
 </group>;}
