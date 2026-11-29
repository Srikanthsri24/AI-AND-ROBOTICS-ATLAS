import{memo,useMemo,useEffect,type ReactNode}from'react';
import{Path,Shape,TubeGeometry}from'three';
import type{ThreeEvent}from'@react-three/fiber';
import{greenhouseSoilPins}from'../data/greenhouse-sensors';
import{greenhouseSoilLead,greenhouseSoilPlugPose,greenhouseSoilWithdrawal,greenhouseSoilHarnessOrigin as origin,greenhouseSoilDestinations,type GreenhouseSoilHarnessState}from'../data/greenhouse-soil-harness';
import{greenhouseLoomLead,greenhouseLoomCutLength}from'../data/greenhouse-loom-routing';
type P=[number,number,number];
function annulus(outer:number,inner:number){const s=new Shape();s.absarc(0,0,outer,0,Math.PI*2,false);const h=new Path();h.absarc(0,0,inner,0,Math.PI*2,true);s.holes.push(h);return s;}
function GreenhouseSoilHarness({state,selected,choose,loom=false,parkLoose=false}:{state:GreenhouseSoilHarnessState;selected:string;choose:(id:string)=>void;loom?:boolean;parkLoose?:boolean}){
 const shapes=useMemo(()=>{const s=new Shape();s.moveTo(-3.55,-2.3);s.lineTo(3.55,-2.3);s.lineTo(3.55,1.7);s.lineTo(-3.55,1.7);s.closePath();for(const pin of greenhouseSoilPins){const h=new Path();h.moveTo(pin.x-.425,-.425);h.lineTo(pin.x-.425,.425);h.lineTo(pin.x+.425,.425);h.lineTo(pin.x+.425,-.425);h.closePath();s.holes.push(h);}return{shell:s,crimp:annulus(.29,.175),grommet:annulus(3.35,3),flange:annulus(4.2,3)};},[]);
 const curves=useMemo(()=>greenhouseSoilPins.map(p=>loom?greenhouseLoomLead('soil',p.id,state.plug,state.ends[p.id],parkLoose).curve:greenhouseSoilLead(p.id,state,parkLoose)),[state.plug,state.ends.ground,state.ends.power,state.ends.signal,loom,parkLoose]);
 const wires=useMemo(()=>curves.map((curve,i)=>({jacket:new TubeGeometry(curve,loom?Math.ceil(greenhouseLoomCutLength('soil',greenhouseSoilPins[i].id)*3.5):600,.45,12,false),core:new TubeGeometry(curve,loom?Math.ceil(greenhouseLoomCutLength('soil',greenhouseSoilPins[i].id)*3.5):600,.18,10,false)})),[curves,loom]);useEffect(()=>()=>wires.forEach(g=>{g.jacket.dispose();g.core.dispose();}),[wires]);
 const c=(id:string,color:string)=>selected===id?'#c4a2ff':color;
 const tag=(id:string,node:ReactNode)=><group name={id} userData={{partId:id}} onClick={(e:ThreeEvent<MouseEvent>)=>{e.stopPropagation();choose(id);}}>{node}</group>;
 const box=(id:string,p:P,size:P,color:string,metal=0)=><mesh key={p.join(',')} position={p} castShadow><boxGeometry args={size}/><meshStandardMaterial color={c(id,color)} metalness={metal} roughness={metal?.32:.6}/></mesh>;
 const pose=greenhouseSoilPlugPose(state.plug,parkLoose),offset=pose.offset;
 return <group name="greenhouse-soil-harness">
 <group name="greenhouse-soil-plug-placement" position={[origin[0]+offset[0],origin[1]+offset[1],origin[2]+offset[2]]} rotation={[0,pose.rotationY,0]}>
 {tag('greenhouse-soil-plug',<mesh position={[0,0,2.4]}><extrudeGeometry args={[shapes.shell,{depth:8,bevelEnabled:false,curveSegments:16}]}/><meshStandardMaterial color={c('greenhouse-soil-plug','#e7e0ce')} roughness={.6}/></mesh>)}
 {tag('greenhouse-soil-plug-key',box('greenhouse-soil-plug-key',[0,2,8.5],[4.5,.6,2.2],'#ded6c1'))}
 {greenhouseSoilPins.map(pin=>{const id='greenhouse-soil-contact-'+pin.id;return <group key={id}>{tag(id,<>{[-1,1].map(side=>box(id,[pin.x,side*.285,5.7],[.56,.08,4.8],'#b9a86f',.8))}{box(id,[pin.x,0,8.4],[.56,.65,.6],'#b9a86f',.8)}<mesh position={[pin.x,0,8.7]}><extrudeGeometry args={[shapes.crimp,{depth:1.9,bevelEnabled:false,curveSegments:24}]}/><meshStandardMaterial color={c(id,'#b9a86f')} metalness={.8} roughness={.32}/></mesh><mesh position={[pin.x,0,9.65]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.18,.18,1.9,16]}/><meshStandardMaterial color={c(id,'#b97e4e')} metalness={.8} roughness={.32}/></mesh></>)}</group>;})}
 </group>
 {greenhouseSoilPins.map((pin,i)=>{const id='greenhouse-soil-lead-'+pin.id;return <group key={id}>{tag(id,<><mesh geometry={wires[i].jacket}><meshStandardMaterial color={c(id,pin.color)} roughness={.65}/></mesh><mesh geometry={wires[i].core}><meshStandardMaterial color={c(id,'#b77747')} metalness={.8} roughness={.3}/></mesh></>)}</group>;})}
 {greenhouseSoilPins.map(pin=>{const id='greenhouse-soil-end-'+pin.id,destination=greenhouseSoilDestinations[pin.id],tip=destination.tip+greenhouseSoilWithdrawal(state.ends[pin.id]);return <group key={id} name={id+'-placement'} position={[destination.at[0],tip,destination.at[2]]}>{tag(id,<>{box(id,[0,4,0],[.64,8,.64],'#b5a773',.8)}{box(id,[0,11,0],[.64,6,.64],'#b87e4c',.8)}{[-1,1].flatMap(side=>[box(id,[side*1.02,11,0],[.36,6,2.4],'#30343d'),box(id,[0,11,side*1.02],[1.68,6,.36],'#30343d')])}</>)}</group>;})}
 {tag('greenhouse-sensor-grommet',<>{[[18.5,1.5,shapes.grommet],[17.9,.6,shapes.flange],[20,.6,shapes.flange]].map(([x,depth,shape],i)=><mesh key={i} position={[x as number,150,-20]} rotation={[0,Math.PI/2,0]}><extrudeGeometry args={[shape as Shape,{depth:depth as number,bevelEnabled:false,curveSegments:40}]}/><meshStandardMaterial color={c('greenhouse-sensor-grommet','#3c3d48')} roughness={.9}/></mesh>)}</>)}
 </group>;
}

export default memo(GreenhouseSoilHarness);
