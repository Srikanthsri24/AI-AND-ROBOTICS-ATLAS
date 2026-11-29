import {useMemo,type ReactNode} from 'react';
import {Text} from '@react-three/drei';
import {Path,Shape} from 'three';
import Uno from './BluetoothCarUno';
import Mini from './BluetoothMiniBreadboard';
import Usb from './GreenhouseUsbParts';
import Board from './GpsAlertBoard';
import Button from './GpsAlertButton';
import {AirIndicator,AirResistor} from './AirMonitorCircuitParts';
import {gpsBench as at,gpsWires,gpsUnoMounts,type GpsPoint} from '../data/gps-alert-bench';
import {gpsWireCurve} from '../data/gps-alert-wire-motion';
import type {GpsAssembly} from '../data/gps-alert-assembly';
import type {GpsRuntime} from '../data/gps-alert-runtime';
const font=new URL('./fonts/NotoSans-Regular.ttf',document.baseURI).href;
type Props={selected:string;choose:(id:string)=>void;runtime:GpsRuntime;hold:(value:boolean)=>void;wireLift?:Readonly<Record<string,number>>;assembly?:GpsAssembly};
function Wire({wire,index,selected,choose,lift}:{wire:typeof gpsWires[number];index:number;selected:string;choose:(id:string)=>void;lift:number}){
 const female=useMemo(()=>{const s=new Shape();s.moveTo(-1.2,-1.2);s.lineTo(1.2,-1.2);s.lineTo(1.2,1.2);s.lineTo(-1.2,1.2);s.closePath();const h=new Path();h.moveTo(-.38,-.38);h.lineTo(-.38,.38);h.lineTo(.38,.38);h.lineTo(.38,-.38);h.closePath();s.holes.push(h);return s;},[]);
 const path=useMemo(()=>gpsWireCurve(index,lift),[index,lift]);
 const active=selected===wire.id;
 return <group name={wire.id} userData={{partId:wire.id}} onClick={e=>{e.stopPropagation();choose(wire.id);}}>
  <mesh castShadow><tubeGeometry args={[path,80,.65,10,false]}/><meshStandardMaterial color={active?'#bd92ff':wire.color} roughness={.47}/></mesh>
  {[wire.from,wire.to].map((p,i)=><group key={i} position={[p[0],p[1]+(i===1?lift:0),p[2]]}>
   {i===1&&wire.femaleEnd?<mesh position={[0,-2,0]} rotation={[-Math.PI/2,0,0]}><extrudeGeometry args={[female,{depth:8,bevelEnabled:false}]}/><meshStandardMaterial color={active?'#bd92ff':'#282d39'}/></mesh>:<>
    <mesh position={[0,.2,0]} castShadow><boxGeometry args={[.64,5,.64]}/><meshStandardMaterial color="#c4bd98" metalness={.8} roughness={.25}/></mesh>
    <mesh position={[0,5.8,0]} castShadow><boxGeometry args={[2.4,6.4,2.4]}/><meshStandardMaterial color={active?'#bd92ff':'#282d39'} roughness={.48}/></mesh>
   </>}
  </group>)}
 </group>;
}
export default function GpsAlertWorkbench({selected,choose,runtime,hold,wireLift={},assembly}:Props){
 const tag=(id:string,node:ReactNode)=><group name={id} key={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>{node}</group>;
 const box=(id:string,p:GpsPoint,size:GpsPoint,color:string,metal=0)=><mesh position={p} castShadow receiveShadow><boxGeometry args={size}/><meshStandardMaterial color={selected===id?'#c4a2ff':color} metalness={metal} roughness={metal?.32:.6}/></mesh>;
 const rows=runtime.rows.slice(-5).map(r=>r.text.length>57?r.text.slice(0,54)+'…':r.text);
 return <>
 {tag('gps-bench',<>{box('gps-bench',[-205,7.5,-45],[240,15,210],'#b6a083')}{box('gps-bench',[-205,15.2,-45],[234,.4,204],'#313b59')}<Text font={font} position={[-205,15.5,47]} rotation={[-Math.PI/2,0,0]} fontSize={4} color="#d6c2fb">GPS ALERT · CLASSROOM TEST</Text></>)}
 <group position={at.uno} scale={50}><Uno selected={selected} select={choose} powered={runtime.live} partPrefix="gps-" individualHeaders cpuGlyphs flatUsbContacts/></group>
 {tag('gps-uno-supports',<>{gpsUnoMounts.map(([x,z])=><group key={x+','+z}><mesh position={[x,22.2,z]}><cylinderGeometry args={[2.4,2.4,14,24]}/><meshStandardMaterial color={selected==='gps-uno-supports'?'#bd92ff':'#d6d0bf'}/></mesh><mesh position={[x,30,z]}><cylinderGeometry args={[1.4,1.4,3.2,24]}/><meshStandardMaterial color='#a7aeb6' metalness={.8}/></mesh><mesh position={[x,31.6,z]}><cylinderGeometry args={[2.3,2.3,1.2,24]}/><meshStandardMaterial color={selected==='gps-uno-supports'?'#bd92ff':'#a7aeb6'} metalness={.8}/></mesh></group>)}</>)}
 <group position={at.gps}><Board {...{selected,choose}} fix={runtime.logic.valid}/></group>
 {tag('gps-module-supports',<>{[-10.16,10.16].map(x=><mesh key={x} position={[at.gps[0]+x,21.7,at.gps[2]-14.605]}><cylinderGeometry args={[2,2,13.4,24]}/><meshStandardMaterial color={selected==='gps-module-supports'?'#bd92ff':'#d6d0bf'}/></mesh>)}</>)}
 <group position={at.breadboard}>
  {tag('gps-breadboard',<group scale={50}><Mini selected={selected==='gps-breadboard'} supplyLabel="Separate five-hole strips" returnLabel="2.54 mm grid" flatBase cpuGlyphs/></group>)}
  <group position={[-10.16,assembly?.travel['gps-button']??0,0]}><Button {...{selected,choose,hold}} pressed={runtime.input.pressed}/></group>
  <group position={[7.62,assembly?.travel['gps-resistor']??0,0]}><AirResistor id="gps-resistor" {...{selected,choose}}/></group>
  <group position={[8.89,assembly?.travel['gps-led']??0,0]}><AirIndicator id="gps-alert-led" {...{selected,choose}} tint="#ec3f58" on={runtime.lamp}/></group>
 </group>
 {gpsWires.map((wire,index)=><Wire key={wire.id} {...{wire,index,selected,choose}} lift={assembly?.travel[wire.id]??wireLift[wire.id]??0}/>)}
 <Usb {...{selected,choose}} powered={runtime.input.usbOn} heading="GPS · Consented test receiver" statusLabel={runtime.live?'USB · 115200 baud · invented coordinates':'USB disconnected · controller off'} rows={rows} idleMessage="Connect after wiring. Invented positions only."/>
 </>;
}
