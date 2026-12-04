import {useEffect,useMemo,useRef,memo} from 'react';
import {useFrame} from '@react-three/fiber';
import {Text} from '@react-three/drei';
import {Group,Shape,Path,ExtrudeGeometry} from 'three';
import SnakeHarness from './AndroidSnakeHarness';
import type {SnakeHarnessInsertion} from '../data/android-snake-harness';
import {snakeMount as mount} from '../data/android-snake-mount';
import {SnakePart} from './AndroidSnakePart';
import {snakeJointPoses,snakeLinkPoses,snakeMechanism as dims} from '../data/android-snake-mechanism';

export const snakeMechanicalParts = Array.from({length:4},(_,index)=>[
 {id:`link-${index}`,label:`${['Head','Second','Third','Tail'][index]} card link`,what:'A reinforced corrugated-card body carries the joint load while keeping moving mass low.',connection:index===0?'The first servo is fixed to this link. The head remains supported on the workbench.':`The preceding servo horn carries this link through a rigid drop bracket. Joint ${index} rotates the whole downstream chain.`},
 {id:`skids-${index}`,label:`Link ${index+1} felt skids`,what:'Two felt pads support the card at a shared height and let it slide as the joints turn.',connection:'The pads attach below the card. They carry vertical load; the servo horn provides the turning motion.'},
 ...(index<3?[
 {id:`servo-${index}`,label:`Joint ${index+1} servo · D${[5,6,9][index]}`,what:'A positional micro servo turns its output shaft toward the commanded angle using its internal geared feedback control.',connection:`Its body is fixed to link ${index+1}; its horn carries link ${index+2}. Orange signal goes to Uno D${[5,6,9][index]}, red to external regulated 5 V and brown to common ground.`},
 {id:`shaft-${index}`,label:`Joint ${index+1} output shaft`,what:'The geared output turns independently of the case. Its witness mark makes the shaft rotation visible while the horn is removed.',connection:'Centre the shaft at 90° before attaching the horn. The mark is an authored teaching detail, not a manufacturer spline reference.'},
 {id:`horn-${index}`,label:`Joint ${index+1} horn & drop bracket`,what:'The keyed horn and retaining screw transfer shaft torque into the next card link. The drop bracket keeps all four cards at the same height.',connection:`The horn rotates with joint ${index+1}. Two small fasteners retain the bracket on link ${index+2}; its near end remains clear of the preceding card.`},
 {id:`plate-fasteners-${index}`,label:`Joint ${index+1} saddle screws`,what:'Four screws secure the saddle to the reinforced card.',connection:'Fit the plate before tightening these screws. Keep their heads clear of the servo case opening.'},
 {id:`servo-retainers-${index}`,label:`Joint ${index+1} servo retaining screws`,what:'Two screws retain the fixed servo ears on the saddle.',connection:'The supported ear screws into the reinforced card; the overhanging ear uses the captive nut.'},
 {id:`horn-fasteners-${index}`,label:`Joint ${index+1} horn retaining screws`,what:'The centre screw retains the horn; two foot screws connect its drop bracket to the next card.',connection:'Fit only after centring the servo shaft and aligning the straight links. Keep the screws snug without crushing the card.'},
 {id:`mount-${index}`,label:`Joint ${index+1} mounting hardware`,what:'The open saddle supports the servo ears and keeps the case clear of the card.',connection:`The fixed mounting hardware stays on link ${index+1} while the horn turns. It must not clamp the moving horn.`},
 ]:[]),
]).flat();
type XYZ=[number,number,number];
type Props={offsets:readonly number[];selected:string;select:(id:string)=>void;assembled?:number;wires?:boolean;harnessMotion?:readonly SnakeHarnessInsertion[];shaftAngles?:readonly number[]};
function Solid({at,size,color,metal=0,fixedContrast=false}:{at:XYZ;size:XYZ;color:string;metal?:number;fixedContrast?:boolean}){
 return <mesh position={at} userData={{fixedContrast}} castShadow receiveShadow><boxGeometry args={size}/><meshStandardMaterial color={color} metalness={metal} roughness={metal?.32:.73}/></mesh>;
}
function BoredPlate({bounds,bottom,top,holes=[],opening,color}:{bounds:readonly[number,number,number,number];bottom:number;top:number;holes?:readonly(readonly[number,number])[];opening?:readonly[number,number,number,number];color:string}){
 const boundsKey=bounds.join(','),holesKey=JSON.stringify(holes),openingKey=opening?.join(',');
 const geometry=useMemo(()=>{
  const shape=new Shape(),[left,right,front,back]=bounds;
  shape.moveTo(left,front);shape.lineTo(right,front);shape.lineTo(right,back);shape.lineTo(left,back);shape.closePath();
  if(opening){const [l,r,f,b]=opening,hole=new Path();hole.moveTo(l,f);hole.lineTo(l,b);hole.lineTo(r,b);hole.lineTo(r,f);hole.closePath();shape.holes.push(hole);}
  holes.forEach(([x,z])=>{const hole=new Path();hole.absarc(x,z,mount.boreRadius,0,Math.PI*2,true);shape.holes.push(hole);});
  return new ExtrudeGeometry(shape,{depth:top-bottom,bevelEnabled:false,curveSegments:16});
 },[boundsKey,bottom,top,holesKey,openingKey]);
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 return <mesh geometry={geometry} rotation={[Math.PI/2,0,0]} position={[0,top,0]} castShadow receiveShadow><meshStandardMaterial color={color} metalness={.15} roughness={.5}/></mesh>;
}
function Ring({at,outer,inner,height,color,metal=.6}:{at:XYZ;outer:number;inner:number;height:number;color:string;metal?:number}){
 const geometry=useMemo(()=>{const shape=new Shape();shape.absarc(0,0,outer,0,Math.PI*2,false);const hole=new Path();hole.absarc(0,0,inner,0,Math.PI*2,true);shape.holes.push(hole);return new ExtrudeGeometry(shape,{depth:height,bevelEnabled:false,curveSegments:24});},[outer,inner,height]);
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 return <mesh geometry={geometry} position={at} rotation={[-Math.PI/2,0,0]} castShadow><meshStandardMaterial color={color} metalness={metal} roughness={.32}/></mesh>;
}
function Screw({at,length=5}:{at:XYZ;length?:number}){
 return <group name="snake-fastener" position={at}><mesh position={[0,-.7-length/2,0]}><cylinderGeometry args={[mount.shaftRadius,mount.shaftRadius,length,12]}/><meshStandardMaterial color="#adb3bc" metalness={.8} roughness={.3}/></mesh><mesh><cylinderGeometry args={[mount.headRadius,mount.headRadius,mount.headThickness,18]}/><meshStandardMaterial color="#bcc2cb" metalness={.8} roughness={.26}/></mesh><Solid at={[0,.72,0]} size={[2.4,.12,.36]} color="#333643"/><Solid at={[0,.73,0]} size={[.36,.12,2.4]} color="#333643"/></group>;
}
function Card({index,selected,select}:{index:number;selected:string;select:Props['select']}){
 const part={selected,select};
 return <>
 <SnakePart id={`link-${index}`} {...part}>
  <Solid at={[0,11.6,0]} size={[85,2.4,45]} color="#aa784e"/>
  <Solid at={[0,10.2,0]} size={[85,.4,45]} color="#c7a175"/>
  <Solid at={[0,12.8,0]} size={[85,.4,45]} color="#d7b88a"/>
  {[-30,30].map(x=><Solid key={x} at={[x,14.5,0]} size={[24,3,45]} color="#be966c"/>)}
  {[-22.5,22.5].map(z=><group key={z}>{Array.from({length:43},(_,i)=><mesh key={i} position={[-42+i*2,11.6,z]}><torusGeometry args={[.71,.16,4,9,Math.PI]}/><meshStandardMaterial color="#e3c397" roughness={.95}/></mesh>)}</group>)}
  <Text position={[0,13.05,-9]} rotation={[-Math.PI/2,0,0]} fontSize={4} color="#533b34" anchorX="center">{index===0?'HEAD':index===3?'TAIL':`LINK ${index+1}`}</Text>
 </SnakePart>
 <SnakePart id={`skids-${index}`} {...part}>{[-24,24].map(x=><Solid key={x} at={[x,dims.linkBottom-dims.skidThickness/2,0]} size={[dims.skidLength,dims.skidThickness,dims.skidWidth]} color="#3e4653"/>)}</SnakePart>
 </>;
}
function Servo({index,selected,select,shaftAngle}:{index:number;selected:string;select:Props['select'];shaftAngle:number}){
 const p={selected,select};
 return <>
 <SnakePart id={`mount-${index}`} {...p}>
  <BoredPlate bounds={[17,51,-11,11]} bottom={mount.plate.bottom} top={mount.plate.top} opening={[22,46,-6.5,6.5]} holes={[...mount.servoHoles.map(x=>[x,0] as const),...mount.cardHoles]} color="#a086aa"/>
  <Ring at={[48,14.8,0]} outer={1.8} inner={mount.boreRadius} height={1.2} color="#afb4c0"/>
 </SnakePart>
 <SnakePart id={`plate-fasteners-${index}`} {...p}>{mount.cardHoles.map(([x,z])=><Screw key={`${x}-${z}`} at={[x,mount.cardHeadY,z]} length={8}/>)}</SnakePart>
 <SnakePart id={`servo-retainers-${index}`} {...p}>{mount.servoHoles.map(x=><Screw key={x} at={[x,mount.servoHeadY,0]}/>)}</SnakePart>
 <SnakePart id={`servo-${index}`} {...p}>
  <Solid at={[34,26,0]} size={[23,18,12]} color="#2370b4"/>
  <Solid at={[34,35.8,0]} size={[23,1.6,12]} color="#4495cf"/>
  <BoredPlate bounds={[18,50,-6,6]} bottom={mount.servoTab.bottom} top={mount.servoTab.top} holes={mount.servoHoles.map(x=>[x,0] as const)} color="#23649b"/>
  <Solid at={[34,25,6.12]} size={[14,8,.25]} color="#e2e9e7"/>
  <Text position={[34,25,6.3]} fontSize={2.1} color="#233b57">MICRO SERVO</Text>

  <Solid at={[22.2,22,0]} size={[1.4,5,4]} color="#1b2537"/>
 </SnakePart>
 <SnakePart id={`shaft-${index}`} {...p}><group name={`snake-shaft-rotor-${index}`} position={[40,0,0]} rotation={[0,-(shaftAngle-90)*Math.PI/180,0]}><Ring at={[0,36,0]} outer={mount.horn.shaftRadius} inner={mount.boreRadius} height={2.4} color="#c5a34f"/><Solid at={[2.1,38.45,0]} size={[1.8,.1,.4]} color="#383246" fixedContrast/></group></SnakePart>
 </>;
}
function Horn({index,selected,select}:{index:number;selected:string;select:Props['select']}){
 return <><SnakePart id={`horn-${index}`} selected={selected} select={select}>
  <Ring at={[0,38,0]} outer={4} inner={mount.horn.socketRadius} height={.6} color="#ece8da" metal={0}/><Ring at={[0,38.6,0]} outer={4} inner={mount.horn.boreRadius} height={1.4} color="#ece8da" metal={0}/>
  <BoredPlate bounds={[3.3,21.5,-3,3]} bottom={38} top={40} color="#eee9dc"/>
  <Solid at={[19.5,28,0]} size={[3,20,12]} color="#a086aa"/>
  <BoredPlate bounds={[18,30,-8,8]} bottom={16} top={18.4} holes={[[26,-5],[26,5]]} color="#a086aa"/>
 </SnakePart><SnakePart id={`horn-fasteners-${index}`} selected={selected} select={select}>
  <Screw at={[0,mount.horn.headY,0]}/>{[-5,5].map(z=><Screw key={z} at={[26,19.1,z]}/>)}
 </SnakePart></>;
}
const CardPart=memo(Card),ServoPart=memo(Servo),HornPart=memo(Horn);
/** Four separate rigid bodies. Every horn shares its physical pivot with the downstream link. */
export default function AndroidSnakeMechanism({offsets,selected,select,assembled=1,wires=false,harnessMotion,shaftAngles}:Props){
 const links=useRef<(Group|null)[]>([]),horns=useRef<(Group|null)[]>([]);
 useFrame(()=>{
  const poses=snakeLinkPoses(offsets),joints=snakeJointPoses(offsets);
  poses.forEach((pose,index)=>{const group=links.current[index];if(!group)return;group.position.set(pose.center[0],(1-assembled)*(index+1)*35,pose.center[1]);group.rotation.y=-pose.heading;});
  joints.forEach((joint,index)=>{const group=horns.current[index];if(!group)return;group.position.set(joint.pivot[0],(1-assembled)*(index+2)*35,joint.pivot[1]);group.rotation.y=-joint.hornHeading;});
 },-.1);
 return <group name="android-snake-mechanism" scale={.01} position={[-1.44,0,0]}>
  {[0,1,2,3].map(index=><group key={index} ref={node=>{links.current[index]=node;}}><CardPart index={index} selected={selected} select={select}/>{index<3&&<ServoPart index={index} selected={selected} select={select} shaftAngle={shaftAngles?.[index]??90+offsets[index]}/>}</group>)}
  {[0,1,2].map(index=><group key={index} ref={node=>{horns.current[index]=node;}}><HornPart index={index} selected={selected} select={select}/></group>)}
  {wires&&<SnakeHarness motion={harnessMotion} offsets={offsets} selected={selected} select={select}/>}
 </group>;
}
