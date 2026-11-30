import{Environment,Lightformer}from'@react-three/drei';
/** Offline neutral studio fill keeps real metallic shells legible from every
 * orbit angle. The environment is procedural; no remote HDR file is fetched. */
export default function PiClimateStudio(){return <Environment resolution={128} frames={1}><color attach="background" args={['#5c6575']}/><Lightformer form="rect" intensity={2.5} color="#fffaf1" position={[-2,5,1]} rotation={[Math.PI/2,0,0]} scale={[6,4,1]}/><Lightformer form="rect" intensity={1.8} color="#f6f1ff" position={[4,1,0]} rotation={[0,-Math.PI/2,0]} scale={[4,3,1]}/><Lightformer form="rect" intensity={1.3} color="#ffffff" position={[-4,0,-1]} rotation={[0,Math.PI/2,0]} scale={[5,3,1]}/></Environment>}
