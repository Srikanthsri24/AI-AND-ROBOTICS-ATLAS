import {useLayoutEffect,useRef,type ReactNode} from 'react';
import type {Group} from 'three';
import {gestureCasterInitial,gestureCasterAdvance} from '../data/gesture-rover-caster';
export default function GestureCasterMotion({phases,grounded,fork,wheel}:{phases?:[number,number];grounded:boolean;fork:ReactNode;wheel:ReactNode}){
 const swivel=useRef<Group>(null),rotor=useRef<Group>(null),state=useRef(gestureCasterInitial());
 const left=phases?.[0]??0,right=phases?.[1]??0;
 useLayoutEffect(()=>{state.current=gestureCasterAdvance(state.current,left,right,grounded&&!!phases);if(swivel.current)swivel.current.rotation.y=state.current.swivel;if(rotor.current)rotor.current.rotation.x=state.current.roll;},[left,right,grounded,!!phases]);
 return <group ref={swivel} name="gr-caster-swivel">{fork}<group position={[0,10,0]} ref={rotor} name="gr-caster-rolling-wheel">{wheel}</group></group>;
}
