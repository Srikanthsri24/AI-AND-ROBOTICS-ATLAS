import {useEffect,useRef,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import type {Group} from 'three';
import Usb from './TapUsbParts';
import {tapUsbRequestedAdvance,type TapUsbMotion} from '../data/tap-usb';
import {interlockUsbPose as poseFor,interlockUsbHostFace as hostFace,interlockUsbComputerOffset as computerOffset} from '../data/light-interlock-usb';
export default function LightInterlockUsbParts({requested,paused=false,selected,choose,onPowerChange,onBusyChange,rows=[]}:{requested:boolean;paused?:boolean;selected:string;choose:(id:string)=>void;onPowerChange:(powered:boolean)=>void;onBusyChange?:(busy:boolean)=>void;rows?:readonly string[]}){
 const root=useRef<Group>(null),motion=useRef<TapUsbMotion>({unoWithdrawal:12,hostWithdrawal:12}),wasPowered=useRef(false),wasBusy=useRef(false),[powered,setPowered]=useState(false);
 useEffect(()=>{root.current?.traverse(o=>{if(o.userData.partId)o.name=o.userData.partId;});},[]);
 useFrame((_,dt)=>{
  if(document.hidden)return;if(!paused)motion.current=tapUsbRequestedAdvance(motion.current,Math.min(dt,.05)*1000,requested);
  const next=motion.current.unoWithdrawal===0&&motion.current.hostWithdrawal===0,target=requested?0:12,busy=motion.current.unoWithdrawal!==target||motion.current.hostWithdrawal!==target;
  if(root.current)root.current.userData.motion={...motion.current,powered:next,busy,paused};
  if(busy!==wasBusy.current){wasBusy.current=busy;onBusyChange?.(busy);}
  if(next!==wasPowered.current){wasPowered.current=next;setPowered(next);onPowerChange(next);}
 },-.3);
 return <group ref={root} name="interlock-usb-connection"><Usb {...{selected,choose,powered,rows,motion,poseFor,hostFace,computerOffset}} motionPriority={-.2} partPrefix="interlock-" title="Interlock · simulated Serial Monitor"/></group>;
}
