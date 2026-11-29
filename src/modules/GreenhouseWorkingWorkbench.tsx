import {greenhouseWiringStepCount} from '../data/greenhouse-wiring-workflow';
import {useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import type {Group,Mesh,MeshStandardMaterial} from 'three';
import Bench from './GreenhouseBench';
import Loom from './GreenhouseCableLoom';
import Soil from './GreenhouseSoilHarness';
import Temperature from './GreenhouseTemperatureHarness';
import Jumpers from './GreenhouseReferenceJumpers';
import DriverHarness from './GreenhouseDriverHarness';
import PumpLeads from './GreenhousePumpLeads';
import FanOutput from './GreenhouseFanOutput';
import Supply from './GreenhouseLoadSupply';
import Feeds from './GreenhouseLoadFeeds';
import Usb from './GreenhouseUsbParts';
import Network from './GreenhouseNetworkParts';
import RoofRetention from './GreenhouseRoofRetention';
import SoilSurface from './GreenhouseSoilSurface';
import ProbeRest from './GreenhouseProbeRest';
import SoilPlugRest from './GreenhouseSoilPlugRest';
import {greenhouseWorkingStatus,type GreenhouseWorkingTrial,type GreenhouseWorkingInput} from '../data/greenhouse-working-trial';
import {greenhouseNetworkMated} from '../data/greenhouse-network';
import {greenhousePumpClampPress} from '../data/greenhouse-pump-leads';
import {greenhouseFanOutputPress} from '../data/greenhouse-fan-output';
import {greenhouseSupplyClampRelease} from '../data/greenhouse-load-supply';
import {greenhouseSoilWithdrawal} from '../data/greenhouse-soil-harness';
import {greenhouseReceiverPose,type GreenhouseReceiverPose} from '../data/greenhouse-receiver-fitting';
import {greenhouseProbePose,type GreenhouseProbePose} from '../data/greenhouse-probe-fitting';
import {floodOwner,floodSurfaceAnchor,type FloodAnchor} from '../data/flood-surface';
type Props={wiringStage?:number;state:GreenhouseWorkingTrial;input:GreenhouseWorkingInput;selected:string;choose:(id:string)=>void;receiverPose?:GreenhouseReceiverPose;probePose?:GreenhouseProbePose;opening?:number;pumpCutaway?:boolean;roofClipFit?:readonly[number,number];linkSpeedMbps?:10|100;onSurfacePick?:(anchor:FloodAnchor)=>void};
/** Same authored physical components as the fitting lesson. Dynamics use the
 * operation's real water/rotor state; source indicators use retained connectors.
 * Link/activity are a teaching view of the powered bench peer and page packets,
 * not a frame-level PHY negotiation or carrier-traffic simulation. */
export default function GreenhouseWorkingWorkbench({state,input,selected,choose,receiverPose,probePose,opening=0,pumpCutaway=false,roofClipFit,linkSpeedMbps=100,onSurfacePick,wiringStage}:Props){
 if(wiringStage!==undefined&&(!Number.isFinite(wiringStage)||wiringStage<0||wiringStage>greenhouseWiringStepCount))throw new RangeError('Invalid greenhouse wiring stage');
 const present=(start:number)=>wiringStage===undefined||wiringStage>=start;
 const root=useRef<Group>(null),motion=useRef(input.usb);motion.current=input.usb;
 const {operation,telemetry}=state,pose=receiverPose??greenhouseReceiverPose(operation.fluid.receiver==='pot'?12:0),probe=probePose??greenhouseProbePose(operation.fluid.receiver==='pot'?7:0),finalProbe=greenhouseProbePose(7),same=(a:readonly number[],b:readonly number[])=>a.length===3&&a.every((v,i)=>Math.abs(v-b[i])<=1e-6);
 if(input.fittings.soil.plug===1&&(!same(probe.position,finalProbe.position)||!same(probe.rotation,finalProbe.rotation)))throw new Error('Unplug the probe harness before moving the probe away from its fitted cable position');
 const status=greenhouseWorkingStatus(state,input),f=input.fittings,logicPowered=status.circuit.logic,pumpOutputPress=greenhousePumpClampPress(f.pump),fanOutputPress=greenhouseFanOutputPress(f.fan),clampRelease=greenhouseSupplyClampRelease(f.supply),linked=logicPowered&&greenhouseNetworkMated(input.network),activity=linked&&telemetry.fresh&&telemetry.receivedAtMs!==null&&telemetry.clockMs-telemetry.receivedAtMs<160;
 useFrame(()=>{
  const world=root.current;if(!world)return;
  const cover=world.getObjectByName('greenhouse-pump-cover');if(cover)cover.visible=!pumpCutaway;
  const rotor=world.getObjectByName('greenhouse-fan-rotor');if(rotor)rotor.rotation.z=operation.fanPhase;
  for(const [name,on]of [['LINK1',linked],['100M1',linked&&linkSpeedMbps===100],['ACT',activity]]as const)world.getObjectByName('greenhouse-ethernet-component-'+name)?.traverse(o=>{const mesh=o as Mesh;if(!mesh.isMesh)return;const geometry=mesh.geometry as Mesh['geometry']&{parameters?:{height?:number}};if(geometry.parameters?.height!==.16)return;const material=mesh.material as MeshStandardMaterial;material.emissive.set(on?'#4fbf6a':'#000000');material.emissiveIntensity=on?1.5:0;});
  world.updateWorldMatrix(true,true);
 },-1);
 return <group ref={root} name="greenhouse-working-world" scale={.01} onPointerDown={e=>{if(!floodOwner(e.object))return;const anchor=floodSurfaceAnchor(e.object,e.point,e.face,e.instanceId);if(anchor){e.stopPropagation();onSurfacePick?.(anchor);}}}><Bench {...{selected,choose,logicPowered,pumpOutputPress,fanOutputPress,opening}} fluid={operation.fluid} receiverPose={pose} probePose={probe}/><Loom {...{selected,choose}}/><Soil {...{selected,choose}} state={f.soil} loom parkLoose/>{present(4)&&<Temperature {...{selected,choose}} state={f.temperature} loom/>}{present(7)&&<Jumpers {...{selected,choose}} state={f.references}/>}{present(13)&&<DriverHarness {...{selected,choose}} state={f.drivers}/>}{present(21)&&<PumpLeads {...{selected,choose}} state={f.pump}/>}{present(25)&&<FanOutput {...{selected,choose}} state={f.fan}/>}{present(28)&&<Supply {...{selected,choose,clampRelease}} withdrawal={greenhouseSoilWithdrawal(f.supply.barrel)*4/3}/>}{present(28)&&<Feeds {...{selected,choose}} state={f.supply}/>}{present(33)&&<Usb {...{selected,choose,motion}} powered={logicPowered}/>}{present(35)&&<Network {...{selected,choose}} state={input.network}/>}<RoofRetention world={root} {...{selected,choose}} fit={roofClipFit}/><ProbeRest {...{selected,choose}}/><SoilPlugRest {...{selected,choose}}/><SoilSurface world={root} potMl={operation.fluid.potMl} selected={selected}/></group>;
}
