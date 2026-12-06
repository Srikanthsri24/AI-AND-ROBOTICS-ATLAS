import {parkingRecessedFasteners,parkingSonarBaseXs,parkingUsbStrapLift} from '../data/parking-mechanical-layout';
import {parkingUsbSeated,type ParkingUsbPose} from '../data/self-parking-usb';
import {useRef,useLayoutEffect,useMemo,memo,type RefObject} from 'react';
import {useFrame} from '@react-three/fiber';
import {Group} from 'three';
import BoardMounts from './ParkingBoardMounts';import {parkingAssemblyInitial,parkingAssemblyLift,parkingAssemblyPoseMap,parkingAssemblyCarrier,type ParkingAssembly} from '../data/self-parking-assembly';
import Mechanics from './BluetoothCarMechanics';import Uno from './BluetoothCarUno';import Driver from './BluetoothWorkshopBoards';import Sonar from './ParkingSonar';import Harness from './ParkingHarness';import Usb from './ParkingUsb';import StartCarrier,{parkingStartMounts} from './ParkingStartCarrier';
import {bluetoothCarLayout,bluetoothCarMountPoints,bluetoothCarBreakoutScale,type CarPoint} from '../data/bluetooth-car-layout';
import type {ParkingLeadMotion} from '../data/self-parking-wiring';
import {parkingSensorBoards,type ParkingWorld} from '../data/self-parking-world';
const mounts=bluetoothCarMountPoints().filter(m=>!m.name.startsWith('bluefruit'));
const holes:CarPoint[]=parkingSensorBoards.flatMap(b=>parkingSonarBaseXs(b.key).map(x=>[(b.at[0]+x*Math.cos(b.yaw)-7*Math.sin(b.yaw))/50,0,(b.at[2]-x*Math.sin(b.yaw)-7*Math.cos(b.yaw))/50] as CarPoint));
for(const[x,z]of parkingStartMounts)holes.push([(25+x)/50,0,(12+z)/50]);
const prepared=parkingAssemblyInitial(),recessedFasteners={motorIndices:parkingRecessedFasteners.motorIndices,casterIndices:parkingRecessedFasteners.casterIndices,depth:parkingRecessedFasteners.recessDepth/50,radius:parkingRecessedFasteners.recessRadius/50,shaftLength:parkingRecessedFasteners.shaftLength/50};
const StableMechanics=memo(Mechanics),StableUno=memo(Uno),StableDriver=memo(Driver),StableSonar=memo(Sonar),StableStart=memo(StartCarrier),StableMounts=memo(BoardMounts);
function ParkingPreviewModel({world,selected,choose,motorPower,logicPower,harnessMotions,assembly=prepared,usbPose=parkingUsbSeated,visibleLeads,showUsb=true}:{world:RefObject<ParkingWorld>;selected:string;choose:(id:string)=>void;motorPower:boolean;logicPower:boolean;harnessMotions?:Readonly<Record<string,ParkingLeadMotion>>;assembly?:ParkingAssembly;usbPose?:ParkingUsbPose;visibleLeads?:readonly string[];showUsb?:boolean}){
 const body=useRef<Group>(null),poses=useMemo(()=>parkingAssemblyPoseMap(assembly),[assembly]),mechanicalPoses=useMemo(()=>Object.fromEntries(Object.entries(poses).map(([id,p])=>[id,{...p,offset:p.offset.map(v=>v/50) as CarPoint}])),[poses]);
 const unoPose=poses['parking-unit-uno'],driverPose=poses['parking-unit-driver'];
 useLayoutEffect(()=>{body.current?.traverse(o=>{if(o.userData.partId&&!o.name)o.name='parking-owner-'+o.userData.partId;});},[selected]);
 useFrame(()=>{const p=world.current.pose;if(!body.current)return;body.current.position.set(p.x,parkingAssemblyLift(assembly),p.z);body.current.rotation.y=p.yaw;for(const[id,a]of[['bluetooth-left-wheel-spin',p.leftAngle],['bluetooth-right-wheel-spin',p.rightAngle],['bluetooth-caster-roll',(p.leftAngle+p.rightAngle)/2*3.25]] as const){const o=body.current.getObjectByName(id);if(o)o.rotation.x=a;}},-.1);
 return <group ref={body} name="parking-preview-car"><group visible={!assembly.active}><Harness selected={selected} choose={choose} motions={harnessMotions} visibleLeads={visibleLeads}/>{showUsb&&<Usb selected={selected} choose={choose} pose={usbPose}/>}</group><StableMounts selected={selected} choose={choose} poses={poses}/><group scale={50} position={[0,-7,0]}>
 <StableMechanics stage={9} selected={selected} select={choose} aa={motorPower} usb={logicPower} mountsOverride={mounts} rearLabel="THREE-SONAR PARKING" frontLabelAt={[0,1.0,-1.95]} cpuGlyphs controlledAssembly partPoses={mechanicalPoses} drillPoints={holes} showBoardMounts={false} switchAperture usbMating recessedFasteners={recessedFasteners} usbStrapLift={parkingUsbStrapLift/50}/>
 <group name="parking-unit-uno" visible={unoPose.visible} position={unoPose.offset.map(v=>v/50) as CarPoint}><group position={bluetoothCarLayout.uno.at} rotation={[0,bluetoothCarLayout.uno.rotation,0]}><StableUno partPrefix="parking-" selected={selected} select={choose} powered={logicPower} individualHeaders cpuGlyphs exactContacts exactHeaders flatUsbContacts/></group></group>
 <group name="parking-unit-driver" visible={driverPose.visible} position={driverPose.offset.map(v=>v/50) as CarPoint}><group position={bluetoothCarLayout.driver.at} scale={bluetoothCarBreakoutScale}><StableDriver kind="tb6612" idPrefix="parking-driver" selected={selected} select={choose} powered={logicPower} individualHeaders cpuGlyphs flatHeaderPins/></group></group></group>
 {parkingSensorBoards.map(b=><group key={b.key} position={b.at} rotation={[0,b.yaw,0]}><StableSonar kind={b.key} selected={selected} select={choose} poses={poses} carrierZ={parkingAssemblyCarrier(b.key,assembly)}/></group>)}
 <StableStart selected={selected} choose={choose} poses={poses}/></group>;
}

export default memo(ParkingPreviewModel);
