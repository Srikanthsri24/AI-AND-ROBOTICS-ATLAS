import type {ReactNode} from 'react';
import {gestureAssemblySteps,gestureAssemblyPartProgress,type GestureAssemblyState} from '../data/gesture-rover-assembly';
/** Move the actual source component in its own parent frame, without replacing
 * its selectable surfaces or modifying its authored board geometry. */
export default function GestureAssemblyPlacement({id,state,children}:{id:string;state:GestureAssemblyState|null;children:ReactNode}){
 const step=gestureAssemblySteps.find(s=>s.part===id),p=gestureAssemblyPartProgress(state,id),active=state&&step&&gestureAssemblySteps[state.index]?.part===id;
 const t=p*p*(3-2*p),offset=step?.offset??[0,0,0];
 return <group name={id+'-motion'} visible={!state||p>0||!!active} position={[offset[0]*(1-t),offset[1]*(1-t),offset[2]*(1-t)]} userData={{assemblyProgress:p}}>{children}</group>;
}
