import {useLayoutEffect} from 'react';
import {useThree} from '@react-three/fiber';
import {PMREMGenerator} from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

/** Local studio reflections: no downloaded HDR, textures or network dependency. */
export default function ParkingStudioLighting(){
 const {gl,scene,invalidate}=useThree();
 useLayoutEffect(()=>{
  const previous=scene.environment,previousIntensity=scene.environmentIntensity;
  const room=new RoomEnvironment(),generator=new PMREMGenerator(gl);
  const target=generator.fromScene(room,.04);
  scene.environment=target.texture;
  scene.environmentIntensity=.8;
  room.dispose();generator.dispose();invalidate();
  return()=>{scene.environment=previous;scene.environmentIntensity=previousIntensity;target.dispose();};
 },[gl,scene,invalidate]);
 return <>
  <hemisphereLight args={['#eff4ff','#42455b',1.25]}/>
  <directionalLight position={[600,1200,-400]} intensity={2.4} color="#fff5e8"/>
  <directionalLight position={[-500,500,800]} intensity={1.25} color="#cbcaff"/>
 </>;
}
