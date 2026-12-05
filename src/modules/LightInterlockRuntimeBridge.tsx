import {useRef,type RefObject} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {interlockRuntimeAdvance,type InterlockRuntime,type InterlockPhysical} from '../data/light-interlock-runtime';
import {interlockWires,interlockCircuit,type InterlockMotions,type InterlockWireId} from '../data/light-interlock-wiring';
import {interlockContactClosed} from '../data/light-interlock-layout';
export type InterlockLive=InterlockPhysical&{angle:number;contactClosed:boolean;pressed:boolean;wiresBusy:boolean};
export default function LightInterlockRuntimeBridge({runtime,physical,onUpdate}:{runtime:RefObject<InterlockRuntime>;physical:RefObject<InterlockLive>;onUpdate:(s:InterlockRuntime,p:InterlockLive)=>void}){
 const {scene}=useThree(),last=useRef('');
 useFrame((_,dt)=>{
  if(document.hidden)return;
  const usb=scene.getObjectByName('interlock-usb-connection')?.userData.motion,hinge=scene.getObjectByName('interlock-lid-hinge'),cap=scene.getObjectByName('interlock-start-moving-cap'),angle=hinge?-hinge.rotation.x*180/Math.PI:105,pressed=!!cap&&cap.position.y<-.6,contactClosed=interlockContactClosed(angle),motions:InterlockMotions={},absent:InterlockWireId[]=[];
  for(const w of interlockWires){const m=scene.getObjectByName('interlock-wire-assembly-'+w.id)?.userData;if(m&&Number.isFinite(m.from)&&Number.isFinite(m.to))motions[w.id]={from:m.from,to:m.to};else absent.push(w.id);}
  const wiresBusy=interlockWires.some(w=>scene.getObjectByName('interlock-wire-assembly-'+w.id)?.userData.busy===true);
  const circuit=interlockCircuit({motions,absent,lidClosed:contactClosed,pressed});
  physical.current={usb:usb?.powered===true,usbBusy:usb?.busy??true,lidLow:circuit.lidLow,startLow:circuit.startLow,ledLoop:circuit.ledLoop,angle,contactClosed,pressed,wiresBusy};
  runtime.current=interlockRuntimeAdvance(runtime.current,physical.current,Math.min(dt,.05)*1000);
  const s=runtime.current,p=physical.current,key=JSON.stringify([s.programmed,s.uploading,Math.round(s.uploadMs/100),Math.round(s.elapsed/100),s.controller,s.notice,p]);
  if(key!==last.current){last.current=key;onUpdate(s,p);}
 },-.05);return null;
}
