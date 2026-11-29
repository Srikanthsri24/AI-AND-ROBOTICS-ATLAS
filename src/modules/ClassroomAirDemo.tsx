import {RoundedBox}from'@react-three/drei';
import Workshop from './AirMonitorWorkshop';
type Point=[number,number,number];
function Box({at,size,color,metal=0}: {at:Point;size:Point;color:string;metal?:number}){
 return <RoundedBox position={at} args={size} radius={.021} smoothness={2}>
  <meshStandardMaterial color={color} metalness={metal} roughness={.57}/>
 </RoundedBox>;
}

export function ParticleBreakout({selected=false}: {selected?:boolean}){
 return <>
  <Box at={[0,.025,0]} size={[1.33,.05,.88]} color={selected?'#896f4d':'#28333e'}/>
  <Box at={[-.12,.193,0]} size={[.93,.28,.76]} color="#2678aa" metal={.60}/>
  <Box at={[-.12,.336,0]} size={[.85,.019,.68]} color="#4198c5" metal={.67}/>
  <Box at={[-.25,.364,.15]} size={[.42,.047,.39]} color="#3c444a" metal={.43}/>
  <Box at={[-.60,.194,0]} size={[.062,.188,.56]} color="#303a40"/>
  {[-.18,-.075,.075,.18].map(z=><Box key={z} at={[-.634,.203,z]} size={[.015,.115,.046]} color="#161e24"/>)}
  <Box at={[.29,.196,.295]} size={[.188,.108,.157]} color="#272e34"/>
  {[-.22,.22].map(z=><Box key={z} at={[.512,.095,z]} size={[.171,.122,.185]} color="#dddacb"/>)}
  {[-.48,.49].flatMap(x=>[-.365,.365].map(z=><mesh key={`${x}:${z}`} position={[x,.056,z]} rotation={[-Math.PI/2,0,0]}>
   <ringGeometry args={[.035,.053,18]}/><meshStandardMaterial color="#c0a374" metalness={.66}/>
  </mesh>))}
 </>;
}

export default function ClassroomAirDemo(){return <Workshop finishedDemo/>;}
