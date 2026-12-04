import {useEffect,useRef,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import type {Group} from 'three';
import Usb from './TapUsbParts';
import {tapUsbRequestedAdvance,tapUsbMated,type TapUsbMotion} from '../data/tap-usb';
import {snakeUsbPose as poseFor,snakeUsbHostFace as hostFace,snakeUsbComputerOffset as computerOffset} from '../data/android-snake-usb';
export default function AndroidSnakeUsbParts({requested,selected,choose,onPowerChange,onBusyChange,rows=[]}:{requested:boolean;selected:string;choose:(id:string)=>void;onPowerChange:(powered:boolean)=>void;onBusyChange?:(busy:boolean)=>void;rows?:readonly string[]}){
 const root=useRef<Group>(null),motion=useRef<TapUsbMotion>({unoWithdrawal:12,hostWithdrawal:12}),wasPowered=useRef(false),wasBusy=useRef(false),[powered,setPowered]=useState(false);
 useEffect(()=>{root.current?.traverse(o=>{if(o.userData.partId)o.name='snake-part:'+o.userData.partId;});},[]);
 useFrame((_,dt)=>{if(document.hidden)return;motion.current=tapUsbRequestedAdvance(motion.current,Math.min(dt,.05)*1000,requested);const next=tapUsbMated(requested,motion.current),target=requested?0:12,busy=motion.current.unoWithdrawal!==target||motion.current.hostWithdrawal!==target;if(root.current)root.current.userData.motion={...motion.current,powered:next,busy};if(busy!==wasBusy.current){wasBusy.current=busy;onBusyChange?.(busy);}if(next!==wasPowered.current){wasPowered.current=next;setPowered(next);onPowerChange(next);}},-.3);
 return <group ref={root} name="snake-usb-connection"><Usb {...{selected,choose,powered,rows,motion,poseFor,hostFace,computerOffset}} motionPriority={-.2} partPrefix="snake-" title="Snake · workshop inspection"/></group>;
}
