import{useLayoutEffect,useRef}from'react';
import{Canvas,useFrame}from'@react-three/fiber';
import{Bounds,Center,OrbitControls}from'@react-three/drei';
import type{Group,Mesh,Object3D}from'three';
import Uno from'./RoomUnoSourceBoard';
import Sensor from'./LineQtrHardware';
import Header from'./LineQtrConnectors';
import Driver from'./LineDriverHardware';
import Chassis from'./LineChassisHardware';
import Battery from'./LineBatteryHardware';
import Breadboard,{LineStartButton}from'./LineBreadboardHardware';
import Logic from'./LineLogicSource';
import Usb from'./LineUsbHardware';
import Course from'./LineDriveCourse';
import Lighting from'./MimicStudioLighting';
import{lineQtrFitInitial}from'../data/line-qtr-connectors';
import{lineTrackDefault}from'../data/line-workshop-plant';
import{lineFollower}from'../data/line-follower';
import type{LineUsbMotion}from'../data/line-usb';
const noop=()=>{};
function owner(object:Object3D|null):string{for(let p=object;p;p=p.parent)if(p.userData.partId)return p.userData.partId;return'';}
function MechanicalKit({motors}:{motors:boolean}){const root=useRef<Group>(null);useLayoutEffect(()=>{root.current?.traverse(o=>{const m=o as Mesh;if(m.isMesh)m.visible=motors?owner(m).startsWith('lf-drive-'):!owner(m).startsWith('lf-drive-');});},[motors]);return<group ref={root}><Chassis selected="" choose={noop}/></group>;}
function KitGeometry({index}:{index:number}){const prepared=useRef(lineQtrFitInitial()),usb=useRef<LineUsbMotion>({unoWithdrawal:16,bankWithdrawal:0});const track={...lineTrackDefault(),length:400,amplitude:0};switch(index){
 case 0:return<group scale={.045}><Uno selected="" choose={noop}/></group>;
 case 1:return<group scale={.11}><Sensor selected="" choose={noop}/><Header selected="" choose={noop} state={prepared} showSockets={false}/></group>;
 case 2:return<group scale={.09}><Driver selected="" choose={noop}/></group>;
 case 3:return<group scale={.025}><MechanicalKit motors/></group>;
 case 4:return<group scale={.025}><MechanicalKit motors={false}/></group>;
 case 5:return<group scale={.035}><Battery selected="" choose={noop} on={false}/></group>;
 case 6:return<group scale={.24}><LineStartButton selected="" choose={noop}/></group>;
 case 7:return<group scale={.055}><Breadboard selected="" choose={noop}/></group>;
 case 8:return<group scale={.035}><Logic selected="" choose={noop} on={false} onToggle={noop}/><Usb selected="" choose={noop} motion={usb}/></group>;
 case 9:return<group scale={.008}><Course track={track}/></group>;
 default:return null;
}}
function Expose({root,index}:{root:{current:Group|null};index:number}){useFrame(()=>{if(!root.current)return;const ids=new Set<string>();root.current.traverse(o=>{const m=o as Mesh;if(!m.isMesh||'text'in m)return;for(let p:Object3D|null=m;p;p=p.parent)if(!p.visible)return;ids.add(owner(m));});(window as any).__lineGuideKit={index,root:root.current,visibleOwners:[...ids]};});return null;}
function Kit({index}:{index:number}){const root=useRef<Group>(null);return<><group ref={root}><KitGeometry index={index}/></group><Expose {...{root,index}}/></>;}
export default function LineGuidePartView({index}:{index:number}){const name=lineFollower.parts[index]?.[0]??'Line follower kit';return<div className="gp-canvas" role="region" aria-label={'3D model of '+name} style={{height:360,position:'relative'}}><Canvas shadows dpr={[1,1.5]} camera={{position:[4,3.5,5],fov:38}}><color attach="background" args={['#f4f1fa']}/><Lighting/><OrbitControls makeDefault enablePan={false}/><Bounds key={index} fit clip observe margin={1.25}><Center><Kit index={index}/></Center></Bounds></Canvas></div>;}
