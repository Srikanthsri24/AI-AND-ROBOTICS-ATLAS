import{memo,useMemo,type ReactNode}from'react';
import type{ThreeEvent}from'@react-three/fiber';
import{Shape,Path}from'three';
import{lineBatteryCircuitPaths}from'../data/line-battery-circuit';
const backOptions={depth:.2,bevelEnabled:false};
/** Authored, inspectable contact illustration. Coordinates are holder-local. */
function LineBatteryCircuit({selected,choose,on,cutaway=false,onToggle}:{selected:string;choose:(id:string,e?:ThreeEvent<MouseEvent>)=>void;on:boolean;cutaway?:boolean;onToggle?:()=>void}){
 const back=useMemo(()=>{const s=new Shape();s.moveTo(-6,5);s.lineTo(6,5);s.lineTo(6,13);s.lineTo(-6,13);s.closePath();for(const x of[-3,3]){const h=new Path();h.absarc(x,11.5,.5,0,Math.PI*2,true);s.holes.push(h);}return s;},[]);
 const mat=(id:string,color:string,metalness=0)=>({color:selected===id?'#bd95f4':color,metalness,roughness:.45}),tag=(id:string,node:ReactNode,toggle=false)=><group key={id} name={id} userData={{partId:id}} onClick={(e:ThreeEvent<MouseEvent>)=>{e.stopPropagation();choose(id,e);if(toggle)onToggle?.();}}>{node}</group>,box=(id:string,name:string,p:[number,number,number],size:[number,number,number],color:string,metalness=0)=><mesh key={name} name={name} position={p}><boxGeometry args={size}/><meshStandardMaterial {...mat(id,color,metalness)}/></mesh>,switchId='lf-wheel-battery-switch';
 return <group name="lf-wheel-battery-internal-circuit">
 {lineBatteryCircuitPaths.map((curve,i)=>{const id=i?'lf-wheel-battery-switched-return':'lf-wheel-battery-feed';return tag(id,<><mesh name={id+'-insulation'}><tubeGeometry args={[curve,180,.4,12,false]}/><meshStandardMaterial {...mat(id,i?'#b86155':'#d38a54')}/></mesh>{(i?[{p:[3,9.35,32.6],r:[0,0,0],length:.7},{p:[-26.5,8.7,21.625],r:[Math.PI/2,0,0],length:1.25}]:[{p:[-26.0,11.4,22.25],r:[0,0,Math.PI/2],length:.8},{p:[-3,9.35,32.6],r:[0,0,0],length:.7}]).map((c,n)=><mesh key={n} name={id+'-core-'+n} position={c.p as [number,number,number]} rotation={c.r as [number,number,number]}><cylinderGeometry args={[.2,.2,c.length,12]}/><meshStandardMaterial {...mat(id,'#bca66e',.8)}/></mesh>)}</>);})}
 {tag(switchId,<><mesh position={[0,0,32]}><extrudeGeometry args={[back,backOptions]}/><meshStandardMaterial {...mat(switchId,'#1d2432')}/></mesh>{[-1,1].map(side=><group key={side}>{box(switchId,'lf-switch-side-'+side,[side*5.5,9,33.1],[1,8,1.8],'#1d2432')}{box(switchId,'lf-switch-edge-'+side,[0,9+side*3.5,33.1],[10,1,1.8],'#1d2432')}</group>)}<group name="lf-switch-illustrative-cover" position={[0,0,cutaway?15:0]}>{box(switchId,'lf-switch-front',[0,9,33.9],[10,6,.2],'#1d2432')}{box(switchId,'lf-switch-slider',[on?2:-2,9,34.3],[5,5,.6],on?'#9062c8':'#5c6576')}</group></>,true)}
 {tag('lf-wheel-battery-fixed-contacts',<>{[-3,3].map((x,i)=><group key={x}><mesh name={'lf-switch-pin-'+i} position={[x,9,32.9]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.25,.25,1,20]}/><meshStandardMaterial {...mat('lf-wheel-battery-fixed-contacts','#bca66e',.8)}/></mesh><mesh name={'lf-switch-fixed-'+i} position={[x,9,33.2]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.5,.5,.8,24]}/><meshStandardMaterial {...mat('lf-wheel-battery-fixed-contacts','#bca66e',.8)}/></mesh></group>)}</>)}
 {tag('lf-wheel-battery-contact-bridge',box('lf-wheel-battery-contact-bridge','lf-switch-moving-bridge',[0,on?9:10.8,33.65],[7,1,.3],'#bec2c6',.8))}
 </group>;
}
export default memo(LineBatteryCircuit);
