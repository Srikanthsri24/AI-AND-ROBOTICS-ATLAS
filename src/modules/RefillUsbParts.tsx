import {useRef,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import type {Group} from 'three';
import Usb from './TapUsbParts';
import {tapUsbRequestedAdvance,tapUsbMated,type TapUsbMotion} from '../data/tap-usb';
import {refillUsbPose as poseFor,refillUsbHostFace as hostFace,refillUsbComputerOffset as computerOffset} from '../data/tank-refill-usb';
export default function RefillUsbParts({requested,selected,choose,onPowerChange,rows=[]}:{requested:boolean;selected:string;choose:(id:string)=>void;onPowerChange:(powered:boolean)=>void;rows?:readonly string[]}){const motion=useRef<TapUsbMotion>({unoWithdrawal:12,hostWithdrawal:12}),root=useRef<Group>(null),wasPowered=useRef(false),[powered,setPowered]=useState(false);useFrame((_,dt)=>{motion.current=tapUsbRequestedAdvance(motion.current,Math.min(dt,.05)*1000,requested);const next=tapUsbMated(requested,motion.current);if(next!==wasPowered.current){wasPowered.current=next;setPowered(next);onPowerChange(next);}if(root.current)root.current.userData.motion={...motion.current,powered:next};},-3);return <group ref={root} name="refill-usb-connection"><Usb {...{selected,choose,powered,rows,motion,poseFor,hostFace,computerOffset}} partPrefix="refill-" title="Tank refill · Serial Monitor"/></group>;}
