import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { recycling82ApplyServoPose } from './recycling82-servo-actuation';
export type R82ManualPoseRequest = { serial:number; hold?:number; swivel?:number };
/** Explicit hand/reset poses must also reach objects previously animated in
 * the render loop, even if their old React props already equal the new value. */
export default function Recycling82ManualPose({request,onApplied,onFailure}:{
  request:{current:R82ManualPoseRequest};onApplied:(hold:number,swivel:number)=>void;onFailure:()=>void;
}){
  const seen=useRef(-1);
  useFrame(({scene})=>{
    const next={...request.current};
    if(next.serial===seen.current)return;
    const root=scene.getObjectByName('rv82-mechanical-kit');
    if(!root)return;
    seen.current=next.serial;
    delete request.current.hold;delete request.current.swivel;
    if(next.hold===undefined&&next.swivel===undefined)return;
    const gate=root.getObjectByName('rv82-hold-gate'),trough=root.getObjectByName('rv82-swivel');
    const hold=next.hold??(gate?gate.rotation.x*180/Math.PI:NaN),swivel=next.swivel??(trough?trough.rotation.y*180/Math.PI:NaN);
    if(recycling82ApplyServoPose(root,hold,swivel))onApplied(hold,swivel);else onFailure();
  },-.05);
  return null;
}
