import {useMemo,type ReactNode} from 'react';
import type {ThreeEvent} from '@react-three/fiber';
import {CatmullRomCurve3,Path,Shape,Vector3} from 'three';
import {roomExhaustPlate,roomExhaustBlade,roomExhaustHoles,roomExhaustSpec as S} from '../data/room-exhaust';
type Pick=(id:string,event?:ThreeEvent<MouseEvent>)=>void;
export default function RoomExhaustHardware({selected='',choose=()=>{},angle=0,guardLift=0,showLeads=true}:{selected?:string;choose?:Pick;angle?:number;guardLift?:number;showLeads?:boolean}){
 const shapes=useMemo(()=>{const washer=new Shape();washer.absarc(0,0,3.5,0,Math.PI*2,false);const h=new Path();h.absarc(0,0,1.7,0,Math.PI*2,true);washer.holes.push(h);const nut=new Shape();for(let i=0;i<6;i++){const a=i*Math.PI/3,x=3.2*Math.cos(a),y=3.2*Math.sin(a);if(!i)nut.moveTo(x,y);else nut.lineTo(x,y);}nut.closePath();const n=new Path();n.absarc(0,0,S.nutBoreRadius,0,Math.PI*2,true);nut.holes.push(n);return{frame:roomExhaustPlate(),guard:roomExhaustPlate(17),blade:roomExhaustBlade(),washer,nut};},[]);
 const leads=useMemo(()=>[0,1].map(i=>new CatmullRomCurve3([[18,-14-i*2,3],[23,-18-i*2,3],[28,-24-i*2,5],[37,-27-i*2,5],[46,-24-i*2,5]].map(p=>new Vector3(...p)))),[]);
 const mat=(id:string,c:string,metal=0)=>({color:selected===id?'#bc95fa':c,roughness:metal?.3:.5,metalness:metal});
 const part=(id:string,node:ReactNode)=><group key={id} name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id,e);}}>{node}</group>;
 const box=(id:string,p:[number,number,number],size:[number,number,number],c:string,metal=0)=><mesh position={p} castShadow receiveShadow><boxGeometry args={size}/><meshStandardMaterial {...mat(id,c,metal)}/></mesh>;
 const axial=(id:string,p:[number,number,number],radius:number,depth:number,c:string,metal=0)=><mesh position={p} rotation={[Math.PI/2,0,0]} castShadow><cylinderGeometry args={[radius,radius,depth,48]}/><meshStandardMaterial {...mat(id,c,metal)}/></mesh>;
 return <group name="room-exhaust-hardware">
 <group name="room-fan-body">
 {part('room-fan-case',<mesh castShadow receiveShadow><extrudeGeometry args={[shapes.frame,{depth:S.depth,bevelEnabled:false,curveSegments:48}]}/><meshStandardMaterial {...mat('room-fan-case','#303640')}/></mesh>)}
 {part('room-fan-motor',<>{axial('room-fan-motor',[0,0,1.7],5.2,3.4,'#373e45')}{[0,1,2,3].map(i=><group key={i} rotation={[0,0,i*Math.PI/2+.3]}>{box('room-fan-motor',[11.4,0,.8],[13,1.5,1.6],'#353b43')}</group>)}{axial('room-fan-motor',[0,0,-.055],4.3,.1,'#bbbfc6')}{box('room-fan-motor',[0,0,-.12],[4.5,.55,.03],'#59626b')}</>)}
 {part('room-fan-rotor',<group name="room-fan-rotating-group" rotation={[0,0,angle]}>{axial('room-fan-rotor',[0,0,5.5],5.5,4.2,'#48505a')}{Array.from({length:7},(_,i)=><mesh key={i} name={'room-fan-blade-'+i} position={[0,0,S.bladeBottom]} rotation={[0,0,i*Math.PI*2/7]} castShadow><extrudeGeometry args={[shapes.blade,{depth:S.bladeTop-S.bladeBottom,bevelEnabled:false,curveSegments:16}]}/><meshStandardMaterial {...mat('room-fan-rotor','#515c69')}/></mesh>)}{axial('room-fan-rotor',[0,0,7.65],3.4,.1,'#666f78')}</group>)}
 {showLeads&&leads.map((curve,i)=>{const id=i?'room-fan-black':'room-fan-red';return part(id,<><mesh name={id+'-insulation'} castShadow><tubeGeometry args={[curve,96,.65,8,false]}/><meshStandardMaterial {...mat(id,i?'#272d35':'#ce4b51')}/></mesh><mesh position={[47.5,-24-i*2,5]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.26,.26,3,12]}/><meshStandardMaterial {...mat(id,'#c29c68',.85)}/></mesh></>);})}
 </group>
 {part('room-fan-guard',<group position={[0,0,guardLift]}><mesh position={[0,0,11.8]} castShadow><extrudeGeometry args={[shapes.guard,{depth:1.4,bevelEnabled:false,curveSegments:48}]}/><meshStandardMaterial {...mat('room-fan-guard','#aab4c0',.7)}/></mesh>{[5,9,13,16.5].map(r=><mesh key={r} position={[0,0,S.guardZ]} castShadow><torusGeometry args={[r,.45,8,96]}/><meshStandardMaterial {...mat('room-fan-guard','#aab4c0',.7)}/></mesh>)}{[0,1,2].map(i=><group key={i} rotation={[0,0,i*Math.PI/3]}>{box('room-fan-guard',[0,0,S.guardZ],[34,.8,.8],'#aab4c0',.7)}</group>)}</group>)}
 {roomExhaustHoles.map(([x,y],i)=>{const id='room-fan-spacer-'+i;return part(id,<mesh position={[x,y,10]} castShadow><extrudeGeometry args={[shapes.washer,{depth:1.8,bevelEnabled:false,curveSegments:32}]}/><meshStandardMaterial {...mat(id,'#7c8796',.5)}/></mesh>);})}
 {roomExhaustHoles.map(([x,y],i)=>{const id='room-fan-screw-'+i;return part(id,<group position={[x,y,guardLift]}>{axial(id,[0,0,3.2],S.screwRadius,20,'#afb9c5',.85)}{axial(id,[0,0,13.9],2.8,1.4,'#afb9c5',.85)}{box(id,[0,0,14.61],[3.4,.5,.025],'#495360')}{box(id,[0,0,14.61],[.5,3.4,.025],'#495360')}</group>);})}
 {roomExhaustHoles.map(([x,y],i)=>{const id='room-fan-washer-'+i;return part(id,<mesh position={[x,y,-2.6]} castShadow><extrudeGeometry args={[shapes.washer,{depth:.6,bevelEnabled:false,curveSegments:32}]}/><meshStandardMaterial {...mat(id,'#aab4be',.8)}/></mesh>);})}
 {roomExhaustHoles.map(([x,y],i)=>{const id='room-fan-nut-'+i;return part(id,<mesh position={[x,y,-5]} castShadow><extrudeGeometry args={[shapes.nut,{depth:2.4,bevelEnabled:false,curveSegments:32}]}/><meshStandardMaterial {...mat(id,'#939fae',.8)}/></mesh>);})}

 </group>;
}
