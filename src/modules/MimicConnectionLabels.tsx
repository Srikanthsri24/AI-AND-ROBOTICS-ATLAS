import {useMemo,useLayoutEffect} from 'react';import {useFrame,useThree} from '@react-three/fiber';import {Vector3} from 'three';
import {mimicWires,mimicWireTerminalLabels} from '../data/mimic-hand-electrical';import {mimicFitStatus,type MimicFitState} from '../data/mimic-hand-assembly';import type {MimicPoint} from '../data/mimic-hand-mechanics';
function Endpoint({at,text,side}:{at:MimicPoint;text:string;side:'from'|'to'}){
 const s=useThree(),p=useMemo(()=>new Vector3(),[]),node=useMemo(()=>{const div=document.createElement('div');div.className='mimic-endpoint-label';div.dataset.mimicTerminal=side;div.appendChild(document.createElement('span'));return div;},[side]);
 useLayoutEffect(()=>{s.gl.domElement.parentElement?.appendChild(node);return()=>node.remove();},[s.gl,node]);
 useLayoutEffect(()=>{node.firstElementChild!.textContent=text;},[node,text]);
 useFrame(()=>{p.set(...at).project(s.camera);const visible=p.z>=-1&&p.z<=1&&Math.abs(p.x)<.98&&Math.abs(p.y)<.98;node.style.display=visible?'block':'none';if(!visible)return;
  const x=(p.x+1)*s.size.width/2,y=(1-p.y)*s.size.height/2,span=node.firstElementChild as HTMLElement;span.style.maxWidth=(s.size.width-16)+'px';
  const half=span.offsetWidth/2+8,shift=Math.max(half,Math.min(s.size.width-half,x))-x,below=side==='to'?y<s.size.height-60:y<60;
  node.style.transform=`translate(${x}px,${y}px)`;span.style.left=shift+'px';span.style.top=below?'14px':'-14px';span.style.transform=below?'translate(-50%,0)':'translate(-50%,-100%)';
 });return null;
}
export default function MimicConnectionLabels({selected,assembly}:{selected:string;assembly:MimicFitState}){
 const wire=mimicWires.find(w=>w.id===selected),labels=mimicWireTerminalLabels(selected),status=mimicFitStatus(assembly,selected);if(!wire||!labels||!status?.visible||status.progress===0)return null;
 return <><Endpoint at={wire.points[0]} text={labels[0]} side="from"/><Endpoint at={wire.points.at(-1)!} text={labels[1]} side="to"/></>;
}
