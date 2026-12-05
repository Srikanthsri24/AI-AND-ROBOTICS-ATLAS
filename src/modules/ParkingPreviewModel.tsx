import {useRef,useLayoutEffect,type RefObject} from 'react';
import {useFrame} from '@react-three/fiber';
import {Group} from 'three';
import Mechanics from './BluetoothCarMechanics';import Uno from './BluetoothCarUno';import Driver from './BluetoothWorkshopBoards';import Sonar from './ParkingSonar';import Harness from './ParkingHarness';
import {bluetoothCarLayout,bluetoothCarMountPoints,bluetoothCarBreakoutScale,type CarPoint} from '../data/bluetooth-car-layout';
import {parkingSensorBoards,type ParkingWorld} from '../data/self-parking-world';
const mounts=bluetoothCarMountPoints().filter(m=>!m.name.startsWith('bluefruit'));
const holes:CarPoint[]=parkingSensorBoards.flatMap(b=>[-17.5,17.5].map(x=>[(b.at[0]+x*Math.cos(b.yaw)-7*Math.sin(b.yaw))/50,0,(b.at[2]-x*Math.sin(b.yaw)-7*Math.cos(b.yaw))/50] as CarPoint));
const poses={'aa-strap':{visible:true,offset:[0,0,0] as CarPoint,progress:1},'usb-strap':{visible:true,offset:[0,0,0] as CarPoint,progress:1}};
export default function ParkingPreviewModel({world,selected,choose,motorPower,logicPower}:{world:RefObject<ParkingWorld>;selected:string;choose:(id:string)=>void;motorPower:boolean;logicPower:boolean}){
 const body=useRef<Group>(null);
 useLayoutEffect(()=>{body.current?.traverse(o=>{if(o.userData.partId&&!o.name)o.name='parking-owner-'+o.userData.partId;});},[selected]);
 useFrame(()=>{const p=world.current.pose;if(!body.current)return;body.current.position.set(p.x,0,p.z);body.current.rotation.y=p.yaw;for(const[id,a]of[['bluetooth-left-wheel-spin',p.leftAngle],['bluetooth-right-wheel-spin',p.rightAngle],['bluetooth-caster-roll',(p.leftAngle+p.rightAngle)/2*3.25]] as const){const o=body.current.getObjectByName(id);if(o)o.rotation.x=a;}},-.1);
 const color=(id:string,normal:string)=>selected===id?'#b78be8':normal;
 return <group ref={body} name="parking-preview-car"><Harness selected={selected} choose={choose}/><group scale={50} position={[0,-7,0]}>
 <Mechanics stage={9} selected={selected} select={choose} aa={motorPower} usb={logicPower} mountsOverride={mounts} rearLabel="THREE-SONAR PARKING" frontLabelAt={[0,1.0,-1.95]} cpuGlyphs controlledAssembly partPoses={poses} drillPoints={holes}/>
 <group position={bluetoothCarLayout.uno.at} rotation={[0,bluetoothCarLayout.uno.rotation,0]}><Uno partPrefix="parking-" selected={selected} select={choose} powered={logicPower} individualHeaders cpuGlyphs exactContacts/></group>
 <group position={bluetoothCarLayout.driver.at} scale={bluetoothCarBreakoutScale}><Driver kind="tb6612" idPrefix="parking-driver" selected={selected} select={choose} powered={logicPower} individualHeaders cpuGlyphs flatHeaderPins/></group></group>
 {parkingSensorBoards.map(b=><group key={b.key} position={b.at} rotation={[0,b.yaw,0]}><Sonar kind={b.key} selected={selected} select={choose}/></group>)}
 <group name="parking-start-panel" position={[25,49,12]}>
 <group name="parking-start-board" userData={{partId:'parking-start-board'}} onClick={e=>{e.stopPropagation();choose('parking-start-board');}}><mesh><boxGeometry args={[14,1.6,14]}/><meshStandardMaterial color={color('parking-start-board','#27676c')}/></mesh>{[-5.5,5.5].flatMap(x=>[-5.5,5.5].map(z=><mesh key={x+','+z} position={[x,-3.65,z]}><cylinderGeometry args={[1.6,1.6,5.7,16]}/><meshStandardMaterial color={color('parking-start-board','#d5cbb5')}/></mesh>))}</group>
 <group name="parking-start-body" userData={{partId:'parking-start-body'}} onClick={e=>{e.stopPropagation();choose('parking-start-body');}}><mesh position={[0,2.4,0]}><boxGeometry args={[6,3.2,6]}/><meshStandardMaterial color={color('parking-start-body','#25343c')}/></mesh><mesh position={[0,4.1,0]}><boxGeometry args={[6.1,.4,6.1]}/><meshStandardMaterial color={color('parking-start-body','#b9c3c7')} metalness={.7} roughness={.35}/></mesh></group>
 <group name="parking-start-actuator" userData={{partId:'parking-start-actuator'}} onClick={e=>{e.stopPropagation();choose('parking-start-actuator');}}><mesh position={[0,5.1,0]}><cylinderGeometry args={[1.6,1.6,1.6,24]}/><meshStandardMaterial color={color('parking-start-actuator','#493e58')}/></mesh></group>
 <group name="parking-start-contacts" userData={{partId:'parking-start-contacts'}} onClick={e=>{e.stopPropagation();choose('parking-start-contacts');}}>{[-1,1].flatMap(side=>[-2.3,2.3].map(z=><mesh key={side+','+z} position={[side*3.6,1.1,z]}><boxGeometry args={[1.3,.5,.65]}/><meshStandardMaterial color={color('parking-start-contacts','#c6bb95')} metalness={.7}/></mesh>))}</group>
 </group></group>;
}
