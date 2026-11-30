import {Fragment,useMemo,useRef,useState,useLayoutEffect,type ReactNode} from 'react';
import {useFrame,type ThreeEvent} from '@react-three/fiber';
import {Shape,Path,Vector3,Quaternion,type Group} from 'three';
import Pump from './TapPeristalticPump';
import {refillPump as p,refillPumpFoot as f,refillPumpAnchors} from '../data/tank-refill-pump';
function Mechanism({running,cutaway,selected,choose,controlledPhase}:{running:boolean;cutaway:boolean;selected:string;choose:(id:string)=>void;controlledPhase?:number}){const[ownPhase,setPhase]=useState(0),clock=useRef(0),root=useRef<Group>(null),phase=controlledPhase??ownPhase;useFrame((_,dt)=>{if(controlledPhase!==undefined||!running)return;clock.current+=Math.min(.05,dt);if(clock.current>=1/30){const amount=clock.current;clock.current=0;setPhase(x=>x+amount*Math.PI*2);}});useLayoutEffect(()=>{if(root.current)root.current.userData.phase=phase;},[phase]);return <group ref={root} name="refill-pump-mechanism"><Pump {...{phase,cutaway,selected,choose}} partPrefix="refill-"/></group>;}
export default function RefillPumpParts({running,cutaway,selected,choose,controlledPhase}:{running:boolean;cutaway:boolean;selected:string;choose:(id:string)=>void;controlledPhase?:number}){
 const shapes=useMemo(()=>{const rect=(w:number,h:number)=>{const s=new Shape();s.moveTo(-w/2,-h/2);s.lineTo(w/2,-h/2);s.lineTo(w/2,h/2);s.lineTo(-w/2,h/2);s.closePath();return s;},bore=(s:Shape,x:number,y:number,r:number)=>{const h=new Path();h.absarc(x,y,r,0,Math.PI*2,true);s.holes.push(h);},ring=(outer:number,inner:number)=>{const s=new Shape();s.absarc(0,0,outer,0,Math.PI*2,false);bore(s,0,0,inner);return s;},bracket=rect(68,44),foot=rect(f.width,f.depth),nut=new Shape();bore(bracket,0,0,14.4);for(const x of[-25,25])bore(bracket,x,0,1.85);for(const a of refillPumpAnchors)bore(foot,a.x,f.z-a.z,1.8);for(let i=0;i<6;i++){const a=i*Math.PI/3;i?nut.lineTo(3.175*Math.cos(a),3.175*Math.sin(a)):nut.moveTo(3.175,0);}nut.closePath();bore(nut,0,0,1.55);return{bracket,foot,washer:ring(3.3,1.6),nut};},[]);
 const brace=useMemo(()=>{const a=new Vector3(0,30,-85),b=new Vector3(0,p[1]-23,p[2]-15),v=b.clone().sub(a);return{centre:a.clone().add(b).multiplyScalar(.5),length:v.length(),rotation:new Quaternion().setFromUnitVectors(new Vector3(0,1,0),v.normalize())};},[]);
 const material=(id:string,c:string,metalness=.7)=><meshStandardMaterial color={selected===id?'#c4a2ff':c} metalness={metalness} roughness={.35}/>;
 const part=(id:string,node:ReactNode)=><group key={id} name={id} userData={{partId:id}} onClick={(e:ThreeEvent<MouseEvent>)=>{e.stopPropagation();choose(id);}}>{node}</group>;
 const box=(id:string,at:[number,number,number],size:[number,number,number])=><mesh position={at} castShadow><boxGeometry args={size}/>{material(id,'#9b91ac')}</mesh>;
 return <>
 <group name="refill-pump-stand-assembly">
 {part('refill-pump-foot',<mesh name="refill-pump-foot-plate" position={[0,0,f.z]} rotation={[-Math.PI/2,0,0]} castShadow receiveShadow><extrudeGeometry args={[shapes.foot,{depth:4,bevelEnabled:false,curveSegments:32}]}/>{material('refill-pump-foot','#a59baf')}</mesh>)}
 {part('refill-pump-stand',<><mesh name="refill-pump-bracket-plate" position={[0,p[1],p[2]-15]} castShadow><extrudeGeometry args={[shapes.bracket,{depth:3,bevelEnabled:false,curveSegments:48}]}/>{material('refill-pump-stand','#9c92aa')}</mesh>{[-30,30].map(x=><group key={x}>{box('refill-pump-stand',[x,(p[1]-20)/2,-85],[4,p[1]-28,4])}{box('refill-pump-stand',[x,p[1]-23,(p[2]-99)/2],[4,2,p[2]+75])}<mesh position={[x,brace.centre.y,brace.centre.z]} quaternion={brace.rotation} castShadow><cylinderGeometry args={[1.5,1.5,brace.length,20]}/>{material('refill-pump-stand','#9b91ac')}</mesh></group>)}</>)}
 </group>
 <group name="refill-pump-assembly" position={[...p]}><Mechanism {...{running,cutaway,selected,choose,controlledPhase}}/>
 </group>
 {[-25,25].map((x,i)=>{const id='refill-pump-flange-'+i,nut=id+'-nut';return <Fragment key={id}>
 {part(id,<group position={[x,p[1],p[2]]}><mesh name={id+'-shank'} position={[0,0,-13]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[1.5,1.5,9,24]}/>{material(id,'#b8c1c5')}</mesh><mesh name={id+'-washer'} position={[0,0,-9]}><extrudeGeometry args={[shapes.washer,{depth:.5,bevelEnabled:false}]}/>{material(id,'#b8c1c5')}</mesh><mesh name={id+'-head'} position={[0,0,-7.5]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[2.75,2.75,2,32]}/>{material(id,'#b8c1c5')}</mesh></group>)}
 {part(nut,<mesh name={nut+'-body'} position={[x,p[1],p[2]-17]}><extrudeGeometry args={[shapes.nut,{depth:2,bevelEnabled:false}]}/>{material(nut,'#b8c1c5')}</mesh>)}
 </Fragment>;})}
 {refillPumpAnchors.map((a,i)=>{const id='refill-pump-anchor-'+i,nut=id+'-nut';return <Fragment key={id}>
 {part(id,<group position={[a.x,0,a.z]}><mesh name={id+'-shank'} position={[0,-1.5,0]}><cylinderGeometry args={[1.5,1.5,12,24]}/>{material(id,'#b8c1c5')}</mesh><mesh name={id+'-washer'} position={[0,4,0]} rotation={[-Math.PI/2,0,0]}><extrudeGeometry args={[shapes.washer,{depth:.5,bevelEnabled:false}]}/>{material(id,'#b8c1c5')}</mesh><mesh name={id+'-head'} position={[0,5.5,0]}><cylinderGeometry args={[2.75,2.75,2,32]}/>{material(id,'#b8c1c5')}</mesh></group>)}
 {part(nut,<mesh name={nut+'-body'} position={[a.x,-6.5,a.z]} rotation={[-Math.PI/2,0,0]}><extrudeGeometry args={[shapes.nut,{depth:2.5,bevelEnabled:false}]}/>{material(nut,'#b8c1c5')}</mesh>)}
 </Fragment>;})}
 </>;
}
