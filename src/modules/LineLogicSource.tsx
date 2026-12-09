import{useMemo,type ReactNode}from'react';import{Text}from'@react-three/drei';import type{ThreeEvent}from'@react-three/fiber';import{Shape,Path}from'three';import{lineLogicSource as P}from'../data/line-power-layout';
function rect(w:number,h:number){const s=new Shape();s.moveTo(-w/2,-h/2);s.lineTo(w/2,-h/2);s.lineTo(w/2,h/2);s.lineTo(-w/2,h/2);s.closePath();return s;}
function cut(s:Shape,w:number,h:number){const p=new Path();p.moveTo(-w/2,-h/2);p.lineTo(-w/2,h/2);p.lineTo(w/2,h/2);p.lineTo(w/2,-h/2);p.closePath();s.holes.push(p);return s;}
const font=new URL('./fonts/NotoSans-Regular.ttf',document.baseURI).href;
const wallOptions={depth:1,bevelEnabled:false},shieldOptions={depth:10,bevelEnabled:false};
/** Project-specific rear-outlet source, with real shell openings and contacts.
 * Source output is distinct from cable continuity and downstream logic power. */
export default function LineLogicSource({selected,choose,on,onToggle}:{selected:string;choose:(id:string,e?:ThreeEvent<MouseEvent>)=>void;on:boolean;onToggle:()=>void}){const shapes=useMemo(()=>({wall:cut(rect(58,12),13,5.6),shield:cut(rect(12.8,5.4),12.1,4.7)}),[]),mat=(id:string,color:string,metalness=0)=>({color:selected===id?'#bd95f4':color,metalness,roughness:metalness?.32:.6}),box=(id:string,at:readonly[number,number,number],size:readonly[number,number,number],color:string,metal=0)=><mesh position={[...at]} castShadow><boxGeometry args={[...size]}/><meshStandardMaterial {...mat(id,color,metal)}/></mesh>,part=(id:string,node:ReactNode,toggle=false)=><group key={id} name={id} userData={{partId:id}}  onClick={e=>{e.stopPropagation();choose(id,e);if(toggle)onToggle();}}>{node}</group>;
 return <group name="lf-logic-source" position={[...P.at]}>
  {[0,1].map(i=>part('lf-logic-spacer-'+i,box('lf-logic-spacer-'+i,[i?18:-18,-2.8,0],[8,4,24],'#777d8b')))}
  {[0,1].map(i=>part('lf-logic-mount-'+i,box('lf-logic-mount-'+i,[i?18:-18,-.4,0],[8,.8,24],'#555660')))}
  {part('lf-logic-case',<><Text ref={m=>{if(m)m.gpuAccelerateSDF=false;}} raycast={()=>{}} font={font} position={[-6,12.02,0]} rotation={[-Math.PI/2,0,0]} fontSize={2} color="#e6e4f0">USB · 5 V</Text>{[.5,11.5].map(y=><group key={y}>{box('lf-logic-case',[0,y,0],[58,1,30],'#29334c')}</group>)}{[-1,1].map(side=><group key={side}>{box('lf-logic-case',[side*28.5,6,0],[1,10,28],'#29334c')}</group>)}{box('lf-logic-case',[0,6,14.5],[58,10,1],'#29334c')}<mesh position={[0,6,-15]}><extrudeGeometry args={[shapes.wall,wallOptions]}/><meshStandardMaterial {...mat('lf-logic-case','#394262')}/></mesh></>)}
  {part('lf-logic-port',<group position={[0,6,-15]}><mesh><extrudeGeometry args={[shapes.shield,shieldOptions]}/><meshStandardMaterial {...mat('lf-logic-port','#b8c2cd',.8)}/></mesh>{box('lf-logic-port',[0,-1.2,4.5],[10,1.2,9],'#d6cdb7')}{[-3.75,-1.25,1.25,3.75].map(x=><group key={x}>{box('lf-logic-port',[x,-.55,3.25],[.8,.1,4.5],'#c6b27a',.8)}</group>)}</group>)}
  {part('lf-logic-switch',box('lf-logic-switch',[20,12.3,0],[8,.6,6],on?'#9562d4':'#69748a'),true)}
  {part('lf-logic-led',<mesh position={[10,12.1,0]}><boxGeometry args={[2,.2,1]}/><meshStandardMaterial color={selected==='lf-logic-led'?'#bd95f4':on?'#71d6b0':'#344a48'} emissive={on?'#42b58b':'#000000'} emissiveIntensity={on?.7:0}/></mesh>)}
 </group>;
}
