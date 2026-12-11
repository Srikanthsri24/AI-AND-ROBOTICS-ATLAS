import { useLayoutEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { PMREMGenerator } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
/** Local studio illumination: no remote environment map or changed sensor albedos. */
export default function Recycling82StudioLighting() {
  const { gl, scene } = useThree();
  useLayoutEffect(() => {
    const previous = scene.environment, intensity = scene.environmentIntensity;
    const room = new RoomEnvironment(), generator = new PMREMGenerator(gl), environment = generator.fromScene(room, .05);
    scene.environment = environment.texture; scene.environmentIntensity = .4;
    room.dispose(); generator.dispose();
    return () => { scene.environment = previous; scene.environmentIntensity = intensity; environment.dispose(); };
  }, [gl, scene]);
  return <>
    <hemisphereLight args={['#f0f3ff', '#424154', .55]} />
    <directionalLight castShadow position={[570, 800, 620]} intensity={1.9} color="#fff3e3" shadow-mapSize={[2048, 2048]} shadow-camera-left={-500} shadow-camera-right={500} shadow-camera-top={500} shadow-camera-bottom={-500} shadow-camera-near={1} shadow-camera-far={1800} shadow-bias={-.0001} shadow-normalBias={.08} />
    <directionalLight position={[-350, 400, -200]} color="#ddd8ff" intensity={.35} />
  </>;
}
