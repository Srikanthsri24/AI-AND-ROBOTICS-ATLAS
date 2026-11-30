import {useMemo,type ReactNode} from 'react';
import {Text} from '@react-three/drei';
import {Path,Shape} from 'three';
import type {CaseMetrology} from '../data/printed-case-metrology';
const font=new URL('./fonts/NotoSans-Regular.ttf',document.baseURI).href;
type P=[number,number,number];
/** Authored generic digital caliper in a teaching stand; dimensions in mm. */
export default function PrintedCaseCaliper({tools,width,selected,choose,onZero}:{tools:CaseMetrology;width:number;selected:string;choose:(id:string)=>void;onZero?:()=>void}){
 const origin=40-width/2,steel='#bdc5cd',c=(id:string,color:string)=>selected===id?'#c4a2ff':color;
 const clampBlock=useMemo(()=>{const s=new Shape();s.moveTo(-19,-2);s.lineTo(19,-2);s.lineTo(19,2);s.lineTo(-19,2);s.closePath();const h=new Path();h.absarc(0,0,.9,0,Math.PI*2,true);s.holes.push(h);return s;},[]);
 const tag=(id:string,node:ReactNode,action?:()=>void)=><group key={id} name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);action?.();}}>{node}</group>;
 const box=(id:string,p:P,size:P,color:string,metal=0)=><mesh position={p} castShadow><boxGeometry args={size}/><meshStandardMaterial color={c(id,color)} metalness={metal} roughness={metal?.3:.56}/></mesh>;
 return <group name="printed-case-measurement-station">
 {tag('case-gauge-cradle',<>{box('case-gauge-cradle',[51.8,22.8,40],[6,4,38],'#7c698c')}<mesh position={[57.6,22.8,40]} rotation={[0,Math.PI/2,0]} castShadow><extrudeGeometry args={[clampBlock,{depth:6,bevelEnabled:false,curveSegments:20}]}/><meshStandardMaterial color={c('case-gauge-cradle','#7c698c')}/></mesh>{box('case-gauge-cradle',[54.9,22.8,40],[.2,3,10],'#b2a7bd')}{box('case-gauge-cradle',[57.55,22.8,40],[.3,3,10],'#b2a7bd')}</>)}
 {tag('case-gauge-clamp',<><mesh position={[62,22.8,40]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.7,.7,8.6,20]}/><meshStandardMaterial color={c('case-gauge-clamp',steel)} metalness={.85} roughness={.3}/></mesh><mesh position={[67.2,22.8,40]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[1.9,1.9,1.8,32]}/><meshStandardMaterial color={c('case-gauge-clamp','#47506a')} roughness={.45}/></mesh>{Array.from({length:15},(_,i)=><mesh key={i} position={[58+i*.5,22.8,40]} rotation={[0,Math.PI/2,0]}><torusGeometry args={[.75,.08,5,20]}/><meshStandardMaterial color={c('case-gauge-clamp',steel)} metalness={.85} roughness={.3}/></mesh>)}</>)}
 {tag('case-caliper-stand',<>{box('case-caliper-stand',[94,22.8,145],[18,4,28],'#756585')}{box('case-caliper-stand',[94,51,145],[6,54,6],'#756585')}{box('case-caliper-stand',[82,75.5,145],[30,5,8],'#756585')}</>)}
 <group position={[0,0,origin]}>
 {tag('case-caliper-beam',<>{box('case-caliper-beam',[72,80,55],[8,4,150],steel,.85)}{Array.from({length:101},(_,i)=><mesh key={i} position={[69,82.04,i]}><boxGeometry args={[i%10===0?4:i%5===0?3:2,.05,.12]}/><meshStandardMaterial color="#465568"/></mesh>)}{[0,20,40,60,80,100].map(n=><Text key={n} font={font} position={[72,82.1,n]} rotation={[-Math.PI/2,0,Math.PI/2]} fontSize={1.6} color="#465568">{n}</Text>)}</>)}
 {tag('case-caliper-fixed-jaw',<>{box('case-caliper-fixed-jaw',[64,80,-2],[24,4,4],steel,.8)}{box('case-caliper-fixed-jaw',[56.2,72.5,-.8],[12,16,1.6],steel,.8)}</>)}
 <group name="case-caliper-moving-carriage" position={[0,0,tools.jawGap]}>
 {tag('case-caliper-slider',<>{box('case-caliper-slider',[72,80,4],[17,10,23],'#37415b')}{box('case-caliper-slider',[64,80,1.6],[24,4,3.2],steel,.8)}</>)}
 {tag('case-caliper-moving-jaw',box('case-caliper-moving-jaw',[56.2,72.5,.8],[12,16,1.6],steel,.8))}
 {tag('case-caliper-display',<>{box('case-caliper-display',[72,85.15,4],[14,.3,16],'#adbfb8')}<Text font={font} position={[72,85.37,4]} rotation={[-Math.PI/2,0,Math.PI/2]} fontSize={2.4} color="#223e3a">{tools.zeroed?tools.jawGap.toFixed(2):'—'}</Text><Text font={font} position={[77.4,85.4,10]} rotation={[-Math.PI/2,0,Math.PI/2]} fontSize={1.1} color="#223e3a">mm</Text></>)}
 {tag('case-caliper-zero',<><mesh position={[72,85.5,-6]}><cylinderGeometry args={[1.3,1.3,.7,24]}/><meshStandardMaterial color={c('case-caliper-zero','#a27ac3')}/></mesh><Text font={font} position={[72,85.9,-6]} rotation={[-Math.PI/2,0,Math.PI/2]} fontSize={.7} color="white">ZERO</Text></>,onZero)}
 {tag('case-caliper-wheel',<><mesh position={[82.5,78.5,8]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[3.2,3.2,3.2,40]}/><meshStandardMaterial color={c('case-caliper-wheel',steel)} metalness={.8} roughness={.32}/></mesh>{Array.from({length:20},(_,i)=><mesh key={i} position={[84.2,78.5+3.15*Math.cos(i*Math.PI/10),8+3.15*Math.sin(i*Math.PI/10)]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.18,.18,.15,6]}/><meshStandardMaterial color={c('case-caliper-wheel','#7c8796')} metalness={.7}/></mesh>)}</>)}
 </group></group>
 </group>;
}
