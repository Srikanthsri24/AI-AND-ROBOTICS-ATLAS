import{useMemo,useLayoutEffect,useRef,type ReactNode}from'react';import type{ThreeEvent}from'@react-three/fiber';import{Shape,Path,type Group}from'three';import Uno from'./BluetoothCarUno';import Driver from'./BluetoothWorkshopBoards';import Imu from'./Mpu6050Board';import{balanceBoards as B,balanceBoardMounts as mounts,balanceBoardOrder,balanceElectronicsAssembly as assembly,balanceElectronicsTravel}from'../data/balance-robot-electronics';
const spacerOptions={depth:5.2,bevelEnabled:false,curveSegments:48},washerOptions={depth:.5,bevelEnabled:false,curveSegments:48},nutOptions={depth:2,bevelEnabled:false,curveSegments:48};
function hole(s:Shape,r:number){const h=new Path();h.absarc(0,0,r,0,Math.PI*2,true);s.holes.push(h);return s;}
function ring(out:number){const s=new Shape();s.absarc(0,0,out,0,Math.PI*2,false);return hole(s,1.1);}
/** Three different real board families, with their own shelf-aligned bores and
 * separate insulating spacers / washers / shanks / retaining nuts. mm. */
export default function BalanceRobotElectronics({selected='',choose=()=>{},step=-1,progress=1,usb=false,imuPowered=false}:{selected?:string;choose?:(id:string)=>void;step?:number;progress?:number;usb?:boolean;imuPowered?:boolean}){
 const root=useRef<Group>(null);useLayoutEffect(()=>{root.current?.traverse(o=>{if(o.userData.partId&&!o.name)o.name=o.userData.partId;});});const shapes=useMemo(()=>{const n=new Shape();for(let i=0;i<6;i++){const a=i*Math.PI/3;i?n.lineTo(2.3*Math.cos(a),2.3*Math.sin(a)):n.moveTo(2.3*Math.cos(a),2.3*Math.sin(a));}n.closePath();return{spacer:ring(2.25),washer:ring(2),nut:hole(n,1.1)};},[]),mat=(id:string,nylon=false)=>({color:selected===id?'#c4a2ff':nylon?'#e3dfd2':'#a9b6c2',roughness:nylon?.6:.32,metalness:nylon?0:.7});
 const part=(id:string,node:ReactNode)=>{const index=assembly.findIndex(s=>s.parts.includes(id));return <group key={id} name={id} userData={{partId:id}} visible={step<0||index<=step} position={[0,balanceElectronicsTravel(id,step,progress),0]} onClick={(e:ThreeEvent<MouseEvent>)=>{e.stopPropagation();choose(id);}}>{node}</group>;};
 return <group ref={root} name="balance-robot-electronics">
  {balanceBoardOrder.map((board,i)=>{const at=B[board].at,id=assembly[i*5+1].parts[0],dy=balanceElectronicsTravel(id,step,progress);return <group key={board} name={'balance-'+board+'-placement'} visible={step<0||step>=i*5+1} position={[at[0],at[1]+dy,at[2]]}>
   {board==='uno'?<group scale={50}><Uno partPrefix="balance-" {...{selected}} select={choose} powered={usb} individualHeaders cpuGlyphs flatUsbContacts/></group>:board==='driver'?<group scale={1/.03}><Driver kind="tb6612" idPrefix="balance-driver" {...{selected}} select={choose} individualHeaders individualComponents cpuGlyphs flatHeaderPins/></group>:<Imu {...{selected,choose}} powered={imuPowered}/>}
  </group>;})}
  {mounts.map(m=>{const b=B[m.board],baseBottom=b.base-3,shankBottom=baseBottom-2.5,shankTop=b.padTop+1.5,id='balance-board-'+m.key;return <group key={m.key} position={[m.x,0,m.z]}>
   {part(id+'-spacer',<mesh name={id+'-spacer-solid'} position={[0,b.base,0]} rotation={[-Math.PI/2,0,0]} castShadow><extrudeGeometry args={[shapes.spacer,spacerOptions]}/><meshStandardMaterial {...mat(id+'-spacer',true)}/></mesh>)}
   {part(id+'-washer',<mesh name={id+'-washer-solid'} position={[0,b.padTop,0]} rotation={[-Math.PI/2,0,0]} castShadow><extrudeGeometry args={[shapes.washer,washerOptions]}/><meshStandardMaterial {...mat(id+'-washer')}/></mesh>)}
   {part(id+'-bolt',<><mesh name={id+'-bolt-shank'} position={[0,(shankTop+shankBottom)/2,0]} castShadow><cylinderGeometry args={[.95,.95,shankTop-shankBottom,24]}/><meshStandardMaterial {...mat(id+'-bolt')}/></mesh><mesh name={id+'-bolt-head'} position={[0,b.padTop+1,0]} castShadow><cylinderGeometry args={[1.8,1.8,1,6]}/><meshStandardMaterial {...mat(id+'-bolt')}/></mesh></>)}
   {part(id+'-nut',<mesh name={id+'-nut-solid'} position={[0,baseBottom-2,0]} rotation={[-Math.PI/2,0,0]} castShadow><extrudeGeometry args={[shapes.nut,nutOptions]}/><meshStandardMaterial {...mat(id+'-nut')}/></mesh>)}
  </group>;})}
 </group>;
}
