import {useRef,type RefObject} from 'react';
import {useFrame} from '@react-three/fiber';
import {interlockBuildAdvance,interlockBuildPose,type InterlockBuildState} from '../data/light-interlock-build';
import type {InterlockAssemblyState} from '../data/light-interlock-assembly';
import type {InterlockConnectionPose} from '../data/light-interlock-connections';
import type {InterlockContactId} from '../data/light-interlock-contact-thread';
import type {InterlockThreadMotion} from './LightInterlockContactThread';
export default function LightInterlockBuildDirector({state,mechanical,transport,connections,active,onUpdate}:{state:RefObject<InterlockBuildState>;mechanical:RefObject<InterlockAssemblyState>;transport:RefObject<Record<InterlockContactId,InterlockThreadMotion>>;connections:RefObject<InterlockConnectionPose>;active:boolean;onUpdate:(s:InterlockBuildState)=>void}){
 const last=useRef('');useFrame((_,dt)=>{
  if(!active)return;
  if(!document.hidden)state.current=interlockBuildAdvance(state.current,Math.min(dt,.05)*1000);
  const p=interlockBuildPose(state.current);mechanical.current=p.mechanical;transport.current=p.transport;connections.current={...p.connections,moving:state.current.playing&&p.chapter==='terminals'};
  const s=state.current,key=s.step+'/'+Math.round(s.progress*1000)+'/'+s.playing;
  if(last.current!==key){last.current=key;onUpdate({...s});}
 },-.3);return null;
}
