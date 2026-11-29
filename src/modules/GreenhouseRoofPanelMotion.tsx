import {useEffect,useRef,type RefObject} from 'react';
import {useFrame} from '@react-three/fiber';
import type {Group,Object3D} from 'three';
import {greenhouseRoofPanelLift} from '../data/greenhouse-roof-panel';
/** Translate the actual labelled acrylic panel, retaining its geometry,
 * transparent material, picking owner and roof-clip notch relationships. */
export default function GreenhouseRoofPanelMotion({world,fit}:{world:RefObject<Group|null>;fit:number}){
 const owned=useRef<{part:Object3D;original:number;written:number}|null>(null);
 useFrame(()=>{const part=world.current?.getObjectByName('greenhouse-panel-roof');if(!part)return;if(owned.current?.part!==part)owned.current={part,original:part.position.y,written:part.position.y};const record=owned.current;record.written=record.original+greenhouseRoofPanelLift(fit);part.position.y=record.written;},-1.5);
 useEffect(()=>()=>{const record=owned.current;if(record&&record.part.position.y===record.written)record.part.position.y=record.original;},[]);
 return null;
}
