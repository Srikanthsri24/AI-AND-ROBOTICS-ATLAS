import {useMemo,type ReactNode} from 'react';
import {Text} from '@react-three/drei';
import {Path,Shape} from 'three';
import {greenhouseSoilDimensions as soil,greenhouseSoilPins,greenhouseSoilPassives,greenhouseTmp36Dimensions as tmp,greenhouseTmp36Pins} from '../data/greenhouse-sensors';
const font=new URL('./fonts/NotoSans-Regular.ttf',document.baseURI).href;
type P=[number,number,number];type Props={selected:string;choose:(id:string)=>void};
function tools({selected,choose}:Props){
 const color=(id:string,value:string)=>selected===id?'#c4a2ff':value;
 const tag=(id:string,children:ReactNode)=><group name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>{children}</group>;
 const box=(id:string,p:P,size:P,c:string,metal=0)=><mesh key={id+':'+p.join(',')} position={p} castShadow receiveShadow><boxGeometry args={size}/><meshStandardMaterial color={color(id,c)} metalness={metal} roughness={metal?.35:.65}/></mesh>;
 return {color,tag,box};
}
function probeOutline(){const s=new Shape();const points=[[-6.5,0],[6.5,0],[11.5,6],[11.5,68],[9.5,70],[9.5,75],[11.5,77],[11.5,98],[-11.5,98],[-11.5,77],[-9.5,75],[-9.5,70],[-11.5,68],[-11.5,6]];points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return s;}
export function GreenhouseSoilProbe(props:Props){
 const {color,tag,box}=tools(props),pcb=useMemo(()=>{const s=probeOutline();for(const p of greenhouseSoilPins){const h=new Path();h.absarc(p.x,soil.connectorY,.45,0,Math.PI*2,true);s.holes.push(h);}return s;},[]);
 const connectorFloor=useMemo(()=>{const s=new Shape();s.moveTo(-4.15,-2.9);s.lineTo(4.15,-2.9);s.lineTo(4.15,2.9);s.lineTo(-4.15,2.9);s.closePath();for(const p of greenhouseSoilPins){const h=new Path();h.absarc(p.x,0,.4,0,Math.PI*2,true);s.holes.push(h);}return s;},[]);
 const blade=useMemo(()=>{const s=new Shape();s.moveTo(-6.5,0);s.lineTo(6.5,0);s.lineTo(11.5,6);s.lineTo(11.5,68);s.lineTo(-11.5,68);s.lineTo(-11.5,6);s.closePath();return s;},[]);
 return <group name="greenhouse-soil-probe">
 {tag('greenhouse-soil-pcb',<><mesh castShadow receiveShadow><extrudeGeometry args={[pcb,{depth:soil.thickness,bevelEnabled:false,curveSegments:18}]}/><meshStandardMaterial color={color('greenhouse-soil-pcb','#252c2c')} roughness={.72}/></mesh><Text position={[0,72,1.63]} font={font} fontSize={1.8} color="#d1d5c3">SEN0193</Text><Text position={[0,43,-.04]} rotation={[0,Math.PI,0]} font={font} fontSize={2.5} color="#d5d8c9">DFRobot</Text></>)}
 {tag('greenhouse-soil-blade',<>{[1.6,-.025].map(z=><mesh key={z} position={[0,0,z]} castShadow><extrudeGeometry args={[blade,{depth:.025,bevelEnabled:false}]}/><meshStandardMaterial color={color('greenhouse-soil-blade','#222a27')} roughness={.77}/></mesh>)}</>)}
 {tag('greenhouse-soil-mark',<>{[1.645,-.045].map(z=>box('greenhouse-soil-mark',[0,soil.depthMark,z],[23,.9,.04],'#c9af64'))}</>)}
 {tag('greenhouse-soil-connector',<group position={[0,soil.connectorY,1.6]}><mesh><extrudeGeometry args={[connectorFloor,{depth:.6,bevelEnabled:false,curveSegments:16}]}/><meshStandardMaterial color={color('greenhouse-soil-connector','#e1dfd2')} roughness={.65}/></mesh>{[-1,1].map(side=><group key={side}>{box('greenhouse-soil-connector',[side*3.9,0,2.9],[.5,5.8,5.2],'#e1dfd2')}{box('greenhouse-soil-connector',[0,side*2.65,2.9],[7.3,.5,5.2],'#e1dfd2')}</group>)}{box('greenhouse-soil-connector',[0,2.15,4.85],[4.6,.6,1.3],'#e1dfd2')}</group>)}
 {greenhouseSoilPins.map(p=>{const id='greenhouse-soil-pin-'+p.id;return <group key={p.pin}>{tag(id,<>{box(id,[p.x,soil.connectorY,2.45],[.5,.5,8.1],'#b8b8a0',.8)}<mesh position={[p.x,soil.connectorY,1.64]}><ringGeometry args={[.45,.75,24]}/><meshStandardMaterial color={color(id,'#b9a46f')} metalness={.75} roughness={.35}/></mesh><mesh position={[p.x,soil.connectorY,-.05]}><ringGeometry args={[.25,.75,24]}/><meshStandardMaterial color={color(id,'#bec1bf')} metalness={.8} roughness={.35} side={2}/></mesh><Text position={[p.x,97,1.64]} font={font} fontSize={.7} color={p.color}>{p.label}</Text></>)}</group>;})}
 {tag('greenhouse-soil-oscillator',<>{box('greenhouse-soil-oscillator',[0,80,2.3],[3.9,4.9,1.4],'#242b31')}{[-1,1].flatMap(side=>Array.from({length:4},(_,i)=>box('greenhouse-soil-oscillator',[side*2.5,80+(i-1.5)*1.27,1.86],[1.4,.43,.25],'#b8bec1',.8)))}<Text position={[0,80,3.02]} font={font} fontSize={.85} color="#c9cbd1">555</Text></>)}
 {tag('greenhouse-soil-regulator',<>{box('greenhouse-soil-regulator',[5.5,87,2.15],[2.9,1.3,1.1],'#29313a')}{[-.95,.95].map(x=>box('greenhouse-soil-regulator',[5.5+x,86,1.87],[.45,1,.25],'#bdc0c4',.8))}{box('greenhouse-soil-regulator',[5.5,88,1.87],[.45,1,.25],'#bdc0c4',.8)}</>)}
 {tag('greenhouse-soil-diode',<>{box('greenhouse-soil-diode',[-4.5,84,2.1],[2,1.2,1],'#30353b')}{[-1,1].map(side=>box('greenhouse-soil-diode',[-4.5+side*.95,84,2.1],[.4,1.25,1.05],'#bfc0be',.8))}{box('greenhouse-soil-diode',[-5,84,2.62],[.2,1.1,.04],'#c6c4bd')}</>)}
 {greenhouseSoilPassives.map(p=>{const id='greenhouse-soil-'+p.id;return <group key={id}>{tag(id,<>{box(id,[p.x,p.y,2],[1.6,.8,.7],p.kind==='capacitor'?'#bfa47e':'#343a3d')}{[-1,1].map(side=>box(id,[p.x+side*.68,p.y,2],[.28,.84,.75],'#bcc0c0',.8))}</>)}</group>;})}
 </group>;
}
export function GreenhouseTmp36(props:Props){
 const {color,tag,box}=tools(props),body=useMemo(()=>{const s=new Shape(),half=Math.sqrt(tmp.radius**2-tmp.flatZ**2),start=Math.atan2(-tmp.flatZ,half),end=Math.atan2(-tmp.flatZ,-half)+2*Math.PI;s.moveTo(-half,-tmp.flatZ);s.lineTo(half,-tmp.flatZ);s.absarc(0,0,tmp.radius,start,end,false);s.closePath();return s;},[]);
 return <group name="greenhouse-tmp36">
 {tag('greenhouse-tmp36-body',<><mesh position={[0,.08,0]} rotation={[-Math.PI/2,0,0]} castShadow><extrudeGeometry args={[body,{depth:tmp.height-.16,bevelEnabled:true,bevelSize:.08,bevelThickness:.08,bevelSegments:2,curveSegments:32}]}/><meshStandardMaterial color={color('greenhouse-tmp36-body','#293139')} roughness={.5}/></mesh><Text position={[0,2.8,tmp.flatZ+.085]} font={font} fontSize={.65} color="#d0d3cd">TMP36</Text><Text position={[0,1.6,tmp.flatZ+.085]} font={font} fontSize={.4} color="#b9c0bb">1    2    3</Text></>)}
 {greenhouseTmp36Pins.map(p=>{const id='greenhouse-tmp36-pin-'+p.pin;return <group key={p.pin}>{tag(id,box(id,[p.x,-tmp.leadLength/2+.15,tmp.leadZ],[tmp.leadWidth,tmp.leadLength+.3,tmp.leadThickness],'#bec3bf',.75))}</group>;})}
 </group>;
}
