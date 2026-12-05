import {useFrame,useThree} from '@react-three/fiber';
import type {RefObject} from 'react';
import {lockerMechanicalParts} from '../data/fingerprint-locker-mechanics';
import {lockerShellAdvance,lockerShellPart,lockerShellSteps,type LockerShellState} from '../data/fingerprint-locker-assembly';
/** Dedicated unpowered shell chapter. Actual model owners move; labels follow them. */
export default function FingerprintLockerShellAssembly({state,paused,onUpdate}:{state:RefObject<LockerShellState>;paused:boolean;onUpdate:(s:LockerShellState)=>void}){
 const{scene}=useThree();useFrame((_,dt)=>{state.current=lockerShellAdvance(state.current,Math.min(dt*1000,50),paused);const root=scene.getObjectByName('fingerprint-locker-mechanical');if(!root)return;
 for(const p of lockerMechanicalParts){const o=root.getObjectByName(p.id);if(!o)continue;const i=lockerShellSteps.findIndex(s=>s.id===p.id);if(p.id==='locker-cabinet-seams'){o.visible=true;continue;}if(i<0){o.visible=false;continue;}const pose=lockerShellPart(state.current,i);o.visible=pose.visible;o.position.set(...pose.offset);}
 onUpdate(state.current);
 },-.02);return null;
}
