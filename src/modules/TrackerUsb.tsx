import {useRef,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import type {Group} from 'three';
import Usb from './TapUsbParts';
import {tapUsbRequestedAdvance,type TapUsbMotion} from '../data/tap-usb';
import {trackerUsbPose,trackerUsbComputerOffset,trackerUsbHostFace} from '../data/solar-tracker-usb';
export default function TrackerUsb({requested,paused=false,selected,choose,onBoundary,rows=[]}:{requested:boolean;paused?:boolean;selected:string;choose:(id:string)=>void;onBoundary?:(powered:boolean,busy:boolean)=>void;rows?:readonly string[]}){
 const root=useRef<Group>(null),motion=useRef<TapUsbMotion>({unoWithdrawal:12,hostWithdrawal:12}),notice=useRef(''),[powered,P]=useState(false);
 useFrame((_,dt)=>{if(!document.hidden&&!paused)motion.current=tapUsbRequestedAdvance(motion.current,Math.min(dt,.1)*1000,requested);const m=motion.current,next=m.unoWithdrawal===0&&m.hostWithdrawal===0,target=requested?0:12,busy=m.unoWithdrawal!==target||m.hostWithdrawal!==target;if(root.current)root.current.userData={...m,powered:next,busy,paused};const signature=next+'/'+busy;if(signature!==notice.current){notice.current=signature;P(next);onBoundary?.(next,busy);}},-.3);
 return <group ref={root} name="tracker-usb-connection"><Usb selected={selected} choose={choose} powered={powered} rows={rows} motion={motion} poseFor={trackerUsbPose} hostFace={trackerUsbHostFace} computerOffset={trackerUsbComputerOffset} partPrefix="tracker-" title="Tracker · simulated Serial Monitor" motionPriority={-.2} cableSegments={240}/></group>;
}
