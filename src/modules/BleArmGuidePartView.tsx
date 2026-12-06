import './ble-arm-assembly.css';
import {useState,useRef,useEffect} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import {Vector3,type Group,type Object3D} from 'three';
import Scene from './BleArmGuideKitScene';
import {bleArmGuideReferences} from '../data/ble-arm-guide-kits';
import {bleArmWorkshopParts} from '../data/ble-arm-workshop-parts';
import {bleArmTransferParts} from './BleArmTransferParts';
import {bleArm} from '../data/ble-arm';
import Label from './TrackerPartLabel';
import {trackerSurfaceAnchor} from './tracker-surface-anchor';
import {trackerPointerEvents} from './tracker-pointer-events';
function Caption({selected}:{selected:string}){const anchor=useRef<Group>(null),root=useRef<Object3D|null>(null);useFrame(({scene})=>{root.current=null;scene.traverse(o=>{if(!root.current&&o.userData.partId===selected)root.current=o;});const at=root.current?trackerSurfaceAnchor(root.current):null;if(anchor.current){anchor.current.visible=!!at;if(at)anchor.current.position.copy(at??new Vector3());}});return <group ref={anchor}><Label anchor={anchor} text={[...bleArmWorkshopParts,...bleArmTransferParts].find(p=>p.id===selected)?.label??''}/></group>;}
export default function BleArmGuidePartView({index}:{index:number}){return <Part key={index} index={index}/>;}
function Part({index}:{index:number}){useEffect(()=>()=>{if((window as any).__bleArmGuidePart?.index===index)delete(window as any).__bleArmGuidePart;},[index]);const[selected,choose]=useState(''),[ready,setReady]=useState(false),ref=bleArmGuideReferences[index],part=[...bleArmWorkshopParts,...bleArmTransferParts].find(p=>p.id===selected);if(!ref)return null;return <div className="baf-part-reference" data-ble-guide-part={index} data-ready={ready}><div className="baf-part-canvas"><Canvas shadows events={trackerPointerEvents} camera={{fov:35,near:.1,far:5000}} dpr={[1,1.5]}><Scene mode={ref.id} {...{selected,choose}} interactive onReady={api=>{if(!ready)setReady(true);(window as any).__bleArmGuidePart={...api,index,selected,parts:new Map([...bleArmWorkshopParts,...bleArmTransferParts].map(p=>[p.id,p]))};}}/><Caption selected={selected}/><OrbitControls makeDefault minDistance={8} maxDistance={2200}/></Canvas></div><article><strong>{part?.label??bleArm.parts[index][0]}</strong><p>{part?.description??'Rotate this workshop component and click its actual surfaces to highlight them and learn their roles. The 2D reference below uses the same model.'}</p></article></div>;}
