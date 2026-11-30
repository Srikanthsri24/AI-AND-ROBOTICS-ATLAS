import {useLayoutEffect,useRef,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import type {Group} from 'three';
import Plug from './RefillDriverPlug';
import Signal from './RefillDriverSignal';
import SupplyLeads from './RefillSupplyLeads';
/** Plug and attached lead share one fitting phase; marker anchors use actual
 * moving mesh transforms or tube barycentric coordinates. */
export default function RefillDriverHarness({selected,choose,seated}:{selected:string;choose:(id:string)=>void;seated:boolean}){const [phase,setPhase]=useState(seated?1:0),root=useRef<Group>(null);useFrame((_,dt)=>setPhase(p=>{const step=Math.min(dt,.05)/.8,target=seated?1:0;return target>p?Math.min(target,p+step):Math.max(target,p-step);}));useLayoutEffect(()=>{if(root.current)root.current.userData.phase=phase;},[phase]);return <group ref={root} name="refill-driver-harness"><Plug {...{selected,choose,phase}}/><Signal {...{selected,choose,phase}}/><SupplyLeads {...{selected,choose,phase}}/></group>;}
