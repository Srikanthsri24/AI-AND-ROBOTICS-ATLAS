import {useMemo} from 'react';
import {Line,Text} from '@react-three/drei';
import {parkingPose,parkingSonar,parkingKit} from '../data/self-parking-world';
import {parkingCalibrationSteps,parkingCalibrationCourse} from '../data/self-parking-program';
const font=new URL('./fonts/NotoSans-Regular.ttf',document.baseURI).href;
export default function ParkingCalibrationRuler({index}:{index:number}){
 const geometry=useMemo(()=>{
  const t=parkingCalibrationSteps[index],r=parkingSonar(parkingPose(),t.sensor,parkingCalibrationCourse(index)),end={x:r.origin.x+r.direction.x*t.cm*10,z:r.origin.z+r.direction.z*t.cm*10},ticks:[number,number,number][]=[];
  for(let cm=0;cm<=t.cm;cm++){const x=r.origin.x+r.direction.x*cm*10,z=r.origin.z+r.direction.z*cm*10,half=cm%5===0?6:3;ticks.push([x-r.direction.z*half,parkingKit.sensorY,z+r.direction.x*half],[x+r.direction.z*half,parkingKit.sensorY,z-r.direction.x*half]);}
  return{t,r,end,ticks};
 },[index]);const {t,r,end,ticks}=geometry;
 return <group name="parking-calibration-ruler"><Line name="parking-measurement-line" points={[[r.origin.x,parkingKit.sensorY,r.origin.z],[end.x,parkingKit.sensorY,end.z]]} color="#ddd0f1" lineWidth={1.5}/><Line points={ticks} segments color="#cbb6e7" lineWidth={1}/><Text ref={t=>{if(t)t.gpuAccelerateSDF=false;}} position={[(r.origin.x+end.x)/2,parkingKit.sensorY+4,(r.origin.z+end.z)/2-18]} rotation={[-Math.PI/2,0,0]} font={font} fontSize={10} color="#ede5fa">{t.cm} cm · {t.name}</Text></group>;
}
