import type {ReactNode} from 'react';
import {gestureAssemblySteps,gestureAssemblyPartProgress,type GestureAssemblyState} from '../data/gesture-rover-assembly';
/** Move the actual source component in its own parent frame, without replacing
 * its selectable surfaces or modifying its authored board geometry. */
export default function GestureAssemblyPlacement({id,state,children}:{id:string;state:GestureAssemblyState|null;children:ReactNode}){
 const step=gestureAssemblySteps.find(s=>s.part===id),p=gestureAssemblyPartProgress(state,id),active=state&&step&&gestureAssemblySteps[state.index]?.part===id;
 const t=p*p*(3-2*p),offset=step?.offset??[0,0,0];
 // Keep the projecting gearbox neck below the pads during the forward approach.
 // Only lift once the neck is between the two pad stations.
 const motorFit=id==='gr-left-motor-fit'||id==='gr-right-motor-fit';
 const approach=Math.min(1,p/.7),lift=Math.max(0,(p-.7)/.3);
 const easedApproach=approach*approach*(3-2*approach),easedLift=lift*lift*(3-2*lift);
 const position:[number,number,number]=motorFit?[0,offset[1]*(1-easedLift),offset[2]*(1-easedApproach)]:[offset[0]*(1-t),offset[1]*(1-t),offset[2]*(1-t)];
 return <group name={id+'-motion'} visible={!state||p>0||!!active} position={position} userData={{assemblyProgress:p}}>{children}</group>;
}
