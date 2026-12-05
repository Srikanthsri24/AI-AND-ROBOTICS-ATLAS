import {lockerAllWireIds,lockerWireParts,type LockerWireMotions} from '../data/fingerprint-locker-wiring';
import {useFrame,useThree} from '@react-three/fiber';
import {useRef,type RefObject} from 'react';
import {lockerContactThreadIds,type LockerFactoryMotions} from '../data/fingerprint-locker-factory-thread';
import {lockerHarnessParts,lockerFeedthroughs} from '../data/fingerprint-locker-harness';
import {lockerElectronicParts} from '../data/fingerprint-locker-electronics';
import {lockerSupplyParts} from '../data/fingerprint-locker-supply';
import {lockerMechanicalParts} from '../data/fingerprint-locker-mechanics';
import {lockerAssemblyWireMotions,lockerShellAdvance,lockerShellPart,lockerShellSteps,lockerShellTargets,lockerShellReveals,lockerShellDoor,lockerGrommetCompression,lockerReaderWithdrawal,lockerFactoryAssemblyMotions,type LockerShellState} from '../data/fingerprint-locker-assembly';
/** Dedicated unpowered shell chapter. Actual model owners move; labels follow them. */
export default function FingerprintLockerShellAssembly({state,paused,onUpdate,motion,readerMotion,factoryMotions,wireMotions,priority=-.08}:{priority?:number;state:RefObject<LockerShellState>;paused:boolean;wireMotions?:RefObject<LockerWireMotions>;factoryMotions?:RefObject<LockerFactoryMotions>;readerMotion?:RefObject<number>;motion?:RefObject<{door:number;servo:number}>;onUpdate:(s:LockerShellState)=>void}){
 const{scene}=useThree(),bases=useRef(new Map<string,[number,number,number]>());useFrame((_,dt)=>{state.current=lockerShellAdvance(state.current,Math.min(dt*1000,50),paused);if(wireMotions)wireMotions.current=lockerAssemblyWireMotions(state.current);if(factoryMotions)factoryMotions.current=lockerFactoryAssemblyMotions(state.current);if(readerMotion)readerMotion.current=lockerReaderWithdrawal(state.current);if(motion)motion.current={door:lockerShellDoor(state.current),servo:20};const root=scene.getObjectByName('locker-guided-assembly')??scene.getObjectByName('fingerprint-locker-mechanical');if(!root)return;
 for(let i=0;i<lockerShellSteps.length;i++)for(const id of lockerShellTargets(i)){const o=root.getObjectByName(id);if(o)o.visible=false;}
 for(const p of [...lockerMechanicalParts,...lockerHarnessParts,...lockerElectronicParts,...lockerSupplyParts,...lockerWireParts(lockerAllWireIds)]){const o=root.getObjectByName(p.id);if(o)o.visible=p.id==='locker-cabinet-seams';}
 for(const id of lockerContactThreadIds){const boot=root.getObjectByName('locker-factory-wire-'+id+'-end-boot');if(boot)boot.visible=false;}
 for(let i=0;i<lockerShellSteps.length;i++){const pose=lockerShellPart(state.current,i);if(!pose.visible)continue;for(const id of lockerShellTargets(i)){const o=root.getObjectByName(id);if(!o)continue;if(!bases.current.has(id))bases.current.set(id,o.position.toArray());const base=bases.current.get(id)!;o.visible=true;o.position.set(...base.map((v,j)=>v+pose.offset[j]) as [number,number,number]);}for(const id of lockerShellReveals(i)){const o=root.getObjectByName(id);if(o)o.visible=true;}}

 for(const g of lockerFeedthroughs)for(const side of[-1,1]){const lip=root.getObjectByName(g.id+'-flange-'+side);if(lip){const scale=lockerGrommetCompression(state.current,g.id);lip.scale.set(scale,scale,1);}}

 onUpdate(state.current);
 },priority);return null;
}
