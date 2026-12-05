import {useFrame,useThree} from '@react-three/fiber';
import type {RefObject} from 'react';
import {lockerMechanicalParts} from '../data/fingerprint-locker-mechanics';
import {lockerShellAdvance,lockerShellPart,lockerShellSteps,lockerShellTargets,lockerShellDoor,type LockerShellState} from '../data/fingerprint-locker-assembly';
/** Dedicated unpowered shell chapter. Actual model owners move; labels follow them. */
export default function FingerprintLockerShellAssembly({state,paused,onUpdate,motion}:{state:RefObject<LockerShellState>;paused:boolean;motion?:RefObject<{door:number;servo:number}>;onUpdate:(s:LockerShellState)=>void}){
 const{scene}=useThree();useFrame((_,dt)=>{state.current=lockerShellAdvance(state.current,Math.min(dt*1000,50),paused);if(motion)motion.current={door:lockerShellDoor(state.current),servo:20};const root=scene.getObjectByName('fingerprint-locker-mechanical');if(!root)return;
 for(const p of lockerMechanicalParts){const o=root.getObjectByName(p.id);if(o)o.visible=p.id==='locker-cabinet-seams';}
 for(let i=0;i<lockerShellSteps.length;i++){const pose=lockerShellPart(state.current,i);if(!pose.visible)continue;for(const id of lockerShellTargets(i)){const o=root.getObjectByName(id);if(!o)continue;o.visible=pose.visible;o.position.set(...pose.offset);}}

 onUpdate(state.current);
 },-.08);return null;
}
