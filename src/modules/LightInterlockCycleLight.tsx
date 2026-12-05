import {useMemo} from 'react';
import {Object3D} from 'three';
/** Warm visible LED illumination in the authored millimetre scene. Intensity is
 * an illustrative rendering choice, not a measured photometric output. */
export default function LightInterlockCycleLight({lit}:{lit:boolean}){
 const target=useMemo(()=>{const o=new Object3D();o.position.set(0,20,0);return o;},[]);
 return <><primitive object={target}/><spotLight name="interlock-visible-led-light" position={[-91,50,20]} target={target} color="#ffe9bb" intensity={lit?22000:0} angle={.95} penumbra={.65} distance={200} decay={2} castShadow shadow-mapSize={[512,512]} shadow-bias={-.0005}/></>;
}
