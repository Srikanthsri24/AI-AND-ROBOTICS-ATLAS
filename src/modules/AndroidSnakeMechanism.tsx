import {useRef, type ReactNode} from 'react';
import {useFrame, type ThreeEvent} from '@react-three/fiber';
import {Text} from '@react-three/drei';
import {Group} from 'three';
import {snakeJointPoses,snakeLinkPoses,snakeMechanism as dims} from '../data/android-snake-mechanism';

export const snakeMechanicalParts = Array.from({length:4},(_,index)=>[
 {id:`link-${index}`,label:`${['Head','Second','Third','Tail'][index]} card link`,what:'A reinforced corrugated-card body carries the joint load while keeping moving mass low.',connection:index===0?'The first servo is fixed to this link. The head remains supported on the workbench.':`The preceding servo horn carries this link through a rigid drop bracket. Joint ${index} rotates the whole downstream chain.`},
 {id:`skids-${index}`,label:`Link ${index+1} felt skids`,what:'Two felt pads support the card at a shared height and let it slide as the joints turn.',connection:'The pads attach below the card. They carry vertical load; the servo horn provides the turning motion.'},
 ...(index<3?[
 {id:`servo-${index}`,label:`Joint ${index+1} servo · D${[5,6,9][index]}`,what:'A positional micro servo turns its output shaft toward the commanded angle using its internal geared feedback control.',connection:`Its body is fixed to link ${index+1}; its horn carries link ${index+2}. Orange signal goes to Uno D${[5,6,9][index]}, red to external regulated 5 V and brown to common ground.`},
 {id:`horn-${index}`,label:`Joint ${index+1} horn & drop bracket`,what:'The keyed horn and retaining screw transfer shaft torque into the next card link. The drop bracket keeps all four cards at the same height.',connection:`The horn rotates with joint ${index+1}. Two small fasteners retain the bracket on link ${index+2}; its near end remains clear of the preceding card.`},
 {id:`mount-${index}`,label:`Joint ${index+1} mounting hardware`,what:'A reinforced mounting plate and retained screws stop the servo body twisting against the card.',connection:`The fixed mounting hardware stays on link ${index+1} while the horn turns. It must not clamp the moving horn.`},
 ]:[]),
]).flat();
type XYZ=[number,number,number];
type Props={offsets:readonly number[];selected:string;select:(id:string)=>void;assembled?:number};
function Solid({at,size,color,metal=0}:{at:XYZ;size:XYZ;color:string;metal?:number}){
 return <mesh position={at} castShadow receiveShadow><boxGeometry args={size}/><meshStandardMaterial color={color} metalness={metal} roughness={metal?.32:.73}/></mesh>;
}
function Screw({at}:{at:XYZ}){
 return <group position={at}><mesh position={[0,-2,0]}><cylinderGeometry args={[.8,.8,5,12]}/><meshStandardMaterial color="#adb3bc" metalness={.8} roughness={.3}/></mesh><mesh><cylinderGeometry args={[1.9,1.9,1.4,18]}/><meshStandardMaterial color="#bcc2cb" metalness={.8} roughness={.26}/></mesh><Solid at={[0,.72,0]} size={[2.4,.12,.36]} color="#333643"/><Solid at={[0,.73,0]} size={[.36,.12,2.4]} color="#333643"/></group>;
}
function Part({id,selected,select,children}:{id:string;selected:string;select:Props['select'];children:ReactNode}){
 const group=useRef<Group>(null);
 useFrame(()=>{if(!group.current)return;group.current.traverse(object=>{if(!('material' in object))return;const materials=Array.isArray(object.material)?object.material:[object.material];for(const material of materials){if(!material?.emissive)continue;material.emissive.set(selected===id?'#7c3aed':'#000000');material.emissiveIntensity=selected===id?.38:0;}});});
 return <group ref={group} name={`snake-part:${id}`} onClick={(event:ThreeEvent<MouseEvent>)=>{event.stopPropagation();select(id);}}>{children}</group>;
}
function Card({index,selected,select}:{index:number;selected:string;select:Props['select']}){
 const part={selected,select};
 return <>
 <Part id={`link-${index}`} {...part}>
  <Solid at={[0,11.6,0]} size={[85,2.4,45]} color="#aa784e"/>
  <Solid at={[0,10.2,0]} size={[85,.4,45]} color="#c7a175"/>
  <Solid at={[0,12.8,0]} size={[85,.4,45]} color="#d7b88a"/>
  {[-30,30].map(x=><Solid key={x} at={[x,14.5,0]} size={[24,3,45]} color="#be966c"/>)}
  {[-22.5,22.5].map(z=><group key={z}>{Array.from({length:43},(_,i)=><mesh key={i} position={[-42+i*2,11.6,z]}><torusGeometry args={[.71,.16,4,9,Math.PI]}/><meshStandardMaterial color="#e3c397" roughness={.95}/></mesh>)}</group>)}
  <Text position={[0,13.05,-9]} rotation={[-Math.PI/2,0,0]} fontSize={4} color="#533b34" anchorX="center">{index===0?'HEAD':index===3?'TAIL':`LINK ${index+1}`}</Text>
 </Part>
 <Part id={`skids-${index}`} {...part}>{[-24,24].map(x=><Solid key={x} at={[x,5,0]} size={[dims.skidLength,10,dims.skidWidth]} color="#3e4653"/>)}</Part>
 </>;
}
function Servo({index,selected,select}:{index:number;selected:string;select:Props['select']}){
 const p={selected,select};
 return <>
 <Part id={`mount-${index}`} {...p}><Solid at={[34,17,0]} size={[34,2,22]} color="#a086aa"/>{[21,47].map(x=><Screw key={x} at={[x,20,0]}/>)}</Part>
 <Part id={`servo-${index}`} {...p}>
  <Solid at={[34,26,0]} size={[23,18,12]} color="#2370b4"/>
  <Solid at={[34,35.8,0]} size={[23,1.6,12]} color="#4495cf"/>
  <Solid at={[34,18.8,0]} size={[32,2,12]} color="#23649b"/>
  <Solid at={[34,25,6.12]} size={[14,8,.25]} color="#e2e9e7"/>
  <Text position={[34,25,6.3]} fontSize={2.1} color="#233b57">MICRO SERVO</Text>
  <mesh position={[40,37.2,0]}><cylinderGeometry args={[3.2,3.2,2.4,24]}/><meshStandardMaterial color="#c5a34f" metalness={.7} roughness={.3}/></mesh>
  <Solid at={[22.2,22,0]} size={[1.4,5,4]} color="#1b2537"/>
 </Part>
 </>;
}
function Horn({index,selected,select}:{index:number;selected:string;select:Props['select']}){
 return <Part id={`horn-${index}`} selected={selected} select={select}>
  <mesh position={[0,39,0]}><cylinderGeometry args={[4,4,2,24]}/><meshStandardMaterial color="#ece8da" roughness={.42}/></mesh>
  <Solid at={[10,39,0]} size={[23,2,6]} color="#eee9dc"/>
  <Screw at={[0,40.1,0]}/>
  <Solid at={[19.5,28,0]} size={[3,20,12]} color="#a086aa"/>
  <Solid at={[24,17.2,0]} size={[12,2.4,16]} color="#a086aa"/>
  {[-5,5].map(z=><Screw key={z} at={[26,19.2,z]}/>)}
 </Part>;
}
/** Four separate rigid bodies. Every horn shares its physical pivot with the downstream link. */
export default function AndroidSnakeMechanism({offsets,selected,select,assembled=1}:Props){
 const links=useRef<(Group|null)[]>([]),horns=useRef<(Group|null)[]>([]);
 useFrame(()=>{
  const poses=snakeLinkPoses(offsets),joints=snakeJointPoses(offsets);
  poses.forEach((pose,index)=>{const group=links.current[index];if(!group)return;group.position.set(pose.center[0],(1-assembled)*(index+1)*35,pose.center[1]);group.rotation.y=-pose.heading;});
  joints.forEach((joint,index)=>{const group=horns.current[index];if(!group)return;group.position.set(joint.pivot[0],(1-assembled)*(index+2)*35,joint.pivot[1]);group.rotation.y=-joint.hornHeading;});
 });
 return <group name="android-snake-mechanism" scale={.01} position={[-1.44,0,0]}>
  {[0,1,2,3].map(index=><group key={index} ref={node=>{links.current[index]=node;}}><Card index={index} selected={selected} select={select}/>{index<3&&<Servo index={index} selected={selected} select={select}/>}</group>)}
  {[0,1,2].map(index=><group key={index} ref={node=>{horns.current[index]=node;}}><Horn index={index} selected={selected} select={select}/></group>)}
 </group>;
}
