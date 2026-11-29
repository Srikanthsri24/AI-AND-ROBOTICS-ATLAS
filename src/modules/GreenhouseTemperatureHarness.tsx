import {memo,useEffect,useMemo,type ReactNode} from 'react';
import {Path,Shape,TubeGeometry} from 'three';
import type {ThreeEvent} from '@react-three/fiber';
import {greenhouseBench as b} from '../data/greenhouse-bench-layout';
import {greenhouseSoilWithdrawal} from '../data/greenhouse-soil-harness';
import {greenhouseTemperaturePins as pins,greenhouseTemperatureJoint as joint,greenhouseTemperatureLead,greenhouseTemperatureDestinations as destinations,type GreenhouseTemperatureHarnessState,type GreenhouseTemperatureChannel} from '../data/greenhouse-temperature-harness';

import {greenhouseLoomLead,greenhouseLoomCutLength} from '../data/greenhouse-loom-routing';
type Props={state:GreenhouseTemperatureHarnessState;selected:string;choose:(id:string)=>void;inspectJoints?:boolean;loom?:boolean};
type P=[number,number,number];
function ellipse(rx:number,ry:number){const shape=new Shape();shape.absellipse(0,0,rx,ry,0,2*Math.PI,false,0);return shape;}
function annulus(outer:number,inner:number){const shape=ellipse(outer,outer),hole=new Path();hole.absarc(0,0,inner,0,2*Math.PI,true);shape.holes.push(hole);return shape;}
function Lead({channel,phase,selected,choose,loom}:{channel:GreenhouseTemperatureChannel;phase:number;selected:string;choose:Props['choose'];loom:boolean}){
 const geometry=useMemo(()=>{const curve=loom?greenhouseLoomLead('temperature',channel,1,phase).curve:greenhouseTemperatureLead(channel,phase);return {jacket:new TubeGeometry(curve,loom?Math.ceil(greenhouseLoomCutLength('temperature',channel)*3.5):1000,joint.jacketRadius,12,false),core:new TubeGeometry(curve,loom?Math.ceil(greenhouseLoomCutLength('temperature',channel)*3.5):1000,joint.coreRadius,10,false)};},[channel,phase,loom]);
 useEffect(()=>()=>{geometry.jacket.dispose();geometry.core.dispose();},[geometry]);
 const id='greenhouse-temperature-lead-'+channel,color=selected===id?'#c4a2ff':pins.find(p=>p.id===channel)!.color;
 return <group name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>
  <mesh geometry={geometry.jacket}><meshStandardMaterial color={color} roughness={.65}/></mesh>
  <mesh geometry={geometry.core}><meshStandardMaterial color={selected===id?'#c4a2ff':'#b8794f'} metalness={.8} roughness={.3}/></mesh>
 </group>;
}
function GreenhouseTemperatureHarness({state,selected,choose,inspectJoints=false,loom=false}:Props){
 const shapes=useMemo(()=>{
  const solder=ellipse(.43,.47),leg=new Path();leg.moveTo(-.215,.1275-.235);leg.lineTo(-.215,.1275+.235);leg.lineTo(.215,.1275+.235);leg.lineTo(.215,.1275-.235);leg.closePath();solder.holes.push(leg);
  const copper=new Path();copper.absarc(0,-.24,joint.coreRadius,0,2*Math.PI,true);solder.holes.push(copper);
  const sleeve=ellipse(.55,.72),inside=new Path();inside.absellipse(0,0,.45,.60,0,2*Math.PI,true,0);sleeve.holes.push(inside);
  return {solder,sleeve,grommet:annulus(3.35,3),flange:annulus(4.2,3)};
 },[]);
 const c=(id:string,color:string)=>selected===id?'#c4a2ff':color;
 const tag=(id:string,children:ReactNode)=><group name={id} userData={{partId:id}} onClick={(e:ThreeEvent<MouseEvent>)=>{e.stopPropagation();choose(id);}}>{children}</group>;
 const box=(id:string,at:P,size:P,color:string,metal=0)=><mesh key={at.join(',')} position={at}><boxGeometry args={size}/><meshStandardMaterial color={c(id,color)} metalness={metal} roughness={metal?.32:.6}/></mesh>;
 return <group name="greenhouse-temperature-harness">
  {pins.map(pin=>{const id='greenhouse-temperature-joint-'+pin.id;return <group key={id}>{tag(id,<>
   <mesh position={[b.temperature[0]+pin.x,joint.solderBottom,joint.sleeveCentreZ]} rotation={[-Math.PI/2,0,0]}><extrudeGeometry args={[shapes.solder,{depth:joint.solderTop-joint.solderBottom,bevelEnabled:false,curveSegments:32}]}/><meshStandardMaterial color={c(id,'#b9b8ae')} metalness={.85} roughness={.35}/></mesh>
   <mesh position={[b.temperature[0]+pin.x,(joint.coreBottom+joint.coreTop)/2,b.temperature[2]+joint.coreZ]}><cylinderGeometry args={[joint.coreRadius,joint.coreRadius,joint.coreTop-joint.coreBottom,16]}/><meshStandardMaterial color={c(id,'#bc8051')} metalness={.8} roughness={.3}/></mesh>
  </>)}</group>;})}
  {!inspectJoints&&pins.map(pin=>{const id='greenhouse-temperature-sleeve-'+pin.id;return <group key={id}>{tag(id,<mesh position={[b.temperature[0]+pin.x,joint.sleeveBottom,joint.sleeveCentreZ]} rotation={[-Math.PI/2,0,0]}><extrudeGeometry args={[shapes.sleeve,{depth:joint.sleeveTop-joint.sleeveBottom,bevelEnabled:false,curveSegments:32}]}/><meshStandardMaterial color={c(id,pin.color)} roughness={.8}/></mesh>)}</group>;})}
  {pins.map(pin=><Lead key={pin.id} channel={pin.id} phase={state[pin.id]} {...{selected,choose,loom}}/>)}
  {pins.map(pin=>{const id='greenhouse-temperature-end-'+pin.id,d=destinations[pin.id],tip=d.tip+greenhouseSoilWithdrawal(state[pin.id]);return <group key={id} name={id+'-placement'} position={[d.at[0],tip,d.at[2]]}>{tag(id,<>
   {box(id,[0,4,0],[.64,8,.64],'#b7a778',.8)}{box(id,[0,11,0],[.64,6,.64],'#bd8051',.8)}
   {[-1,1].flatMap(side=>[box(id,[side*1.02,11,0],[.36,6,2.4],'#30343d'),box(id,[0,11,side*1.02],[1.68,6,.36],'#30343d')])}
  </>)}</group>;})}
  {tag('greenhouse-temperature-grommet',<>{[[18.5,1.5,shapes.grommet],[17.9,.6,shapes.flange],[20,.6,shapes.flange]].map(([x,depth,shape],i)=><mesh key={i} position={[x as number,150,-40]} rotation={[0,Math.PI/2,0]}><extrudeGeometry args={[shape as Shape,{depth:depth as number,bevelEnabled:false,curveSegments:40}]}/><meshStandardMaterial color={c('greenhouse-temperature-grommet','#3c3d48')} roughness={.9}/></mesh>)}</>)}
 </group>;
}

export default memo(GreenhouseTemperatureHarness);
