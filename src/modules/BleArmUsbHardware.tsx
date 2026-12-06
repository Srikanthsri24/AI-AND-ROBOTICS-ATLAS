import {memo,useMemo,useLayoutEffect} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {Vector3} from 'three';
import UsbParts from './RoverArmUsbParts';
import {bleArmUsbCurve,bleArmUsbPose,type BleArmUsbFit} from '../data/ble-arm-usb';
export default memo(function BleArmUsbHardware({fit,host,selected,choose}:{fit:BleArmUsbFit;host:boolean;selected:string;choose:(id:string)=>void}){
 const cableCurve=useMemo(()=>bleArmUsbCurve(fit),[fit[0],fit[1]]);
 return <group name="ble-arm-usb-complete"><group name="ble-arm-host-support" userData={{partId:'ble-arm-host-support'}} onClick={e=>{e.stopPropagation();choose('ble-arm-host-support');}}><mesh position={[-285,-6,-150]} receiveShadow castShadow><boxGeometry args={[156,12,106]}/><meshStandardMaterial color={selected==='ble-arm-host-support'?'#c4a2ff':'#716780'} roughness={.8}/></mesh></group><UsbParts selected={selected} select={choose} unoWithdrawal={fit[0]} hostWithdrawal={fit[1]} usb={host} cableCurve={cableCurve}/></group>;
});
export function BleArmUsbLabels({fit,selected}:{fit:BleArmUsbFit;selected:string}){
 const s=useThree(),nodes=useMemo(()=>[0,1].map(end=>{const n=document.createElement('div');n.className='ba-end-label';n.dataset.baUsbEnd=String(end);const span=document.createElement('span');span.textContent=end?'USB-A · Computer host':'USB-B · Uno logic';const leader=document.createElement('i');leader.style.cssText='position:absolute;left:0;top:0;height:1px;background:#b49acb;transform-origin:0 0;pointer-events:none';n.append(leader,span);return n;}),[]);
 useLayoutEffect(()=>{const parent=s.gl.domElement.parentElement;nodes.forEach(n=>parent?.appendChild(n));return()=>nodes.forEach(n=>n.remove());},[s.gl,nodes]);
 useFrame(()=>{
  const active=selected.startsWith('ra-arm-usb-')||selected==='ra-arm-computer-usb-port',pose=bleArmUsbPose(fit),labels=[pose.uno,pose.host].map((at,end)=>{
   const p=at.clone().project(s.camera),node=nodes[end],visible=active&&Math.abs(p.x)<.98&&Math.abs(p.y)<.98&&p.z>=-1&&p.z<=1;node.style.display=visible?'block':'none';if(!visible)return null;
   const span=node.lastElementChild as HTMLElement,x=(p.x+1)*s.size.width/2,y=(1-p.y)*s.size.height/2;span.style.maxWidth=(s.size.width-16)+'px';const w=span.offsetWidth,h=span.offsetHeight,cx=Math.max(w/2+8,Math.min(s.size.width-w/2-8,x));return{node,span,x,y,w,h,cx,top:0};
  }).filter((v):v is NonNullable<typeof v>=>v!==null).sort((a,b)=>a.y-b.y);
  labels.forEach((p,i)=>{p.top=Math.max(8,Math.min(s.size.height-p.h-8,i===0?p.y-p.h-14:p.y+14));});
  if(labels.length===2){const[a,b]=labels,horizontal=Math.abs(a.cx-b.cx)<(a.w+b.w)/2+8;if(horizontal&&a.top+a.h+8>b.top){a.top=Math.max(8,Math.min(a.top,b.top-a.h-8));b.top=Math.max(b.top,a.top+a.h+8);if(b.top+b.h>s.size.height-8){b.top=s.size.height-b.h-8;a.top=b.top-a.h-8;}}}
  labels.forEach(p=>{const dx=p.cx-p.x,dy=p.top-p.y+(p.top<p.y?p.h:0),leader=p.node.firstElementChild as HTMLElement;p.node.style.transform=`translate(${p.x}px,${p.y}px)`;p.span.style.left=dx+'px';p.span.style.top=p.top-p.y+'px';p.span.style.transform='translate(-50%,0)';leader.style.width=Math.hypot(dx,dy)+'px';leader.style.transform=`rotate(${Math.atan2(dy,dx)}rad)`;});
 });return null;
}
