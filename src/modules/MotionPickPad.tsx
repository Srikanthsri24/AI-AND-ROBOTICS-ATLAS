import {useMemo,type ReactNode} from 'react';
import {Text} from '@react-three/drei';
import {Shape,Path} from 'three';
import Mpu6050Board from './Mpu6050Board';
import {mpuMounts} from '../data/mpu6050-board';
import {motionPadBoardAt,motionPadButtons,motionPadHoles,motionPadRotation} from '../data/motion-pick-pad';
import type {MotionRaw} from '../data/motion-pick-controller';
const padFont=new URL('./fonts/NotoSans-Regular.ttf',document.baseURI).href;
function padGlyph(t:{gpuAccelerateSDF:boolean}|null){if(t)t.gpuAccelerateSDF=false;}

/** Millimetre-scale project-specific pad. Connections are supplied separately
 * by the workshop assembly; this component never invents fitted jumpers. */
export default function MotionPickPad({raw=[0,0,16384],selected='',choose=()=>{},enabled=false,gripper=false,powered=false}:{raw?:MotionRaw;selected?:string;choose?:(id:string)=>void;enabled?:boolean;gripper?:boolean;powered?:boolean}){
 const shapes=useMemo(()=>{
  const card=new Shape();card.moveTo(-50,-35);card.lineTo(50,-35);card.lineTo(50,35);card.lineTo(-50,35);card.closePath();
  for(const h of motionPadHoles){const p=new Path();p.absarc(h.x,-h.z,h.r,0,Math.PI*2,true);card.holes.push(p);}
  const spacer=new Shape();spacer.absarc(0,0,2.6,0,Math.PI*2);const bore=new Path();bore.absarc(0,0,1.1,0,Math.PI*2,true);spacer.holes.push(bore);
  const nut=new Shape();for(let n=0;n<6;n++){const a=n*Math.PI/3;n?nut.lineTo(2.3*Math.cos(a),2.3*Math.sin(a)):nut.moveTo(2.3,0);}nut.closePath();const hole=new Path();hole.absarc(0,0,1.1,0,Math.PI*2,true);nut.holes.push(hole);return {card,spacer,nut};
 },[]);
 const orientation=useMemo(()=>{return motionPadRotation(raw);},[raw]);
 const color=(id:string,c:string)=>selected===id?'#bc95fa':c;
 const owner=(id:string,node:ReactNode)=><group key={id} name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>{node}</group>;
 const box=(id:string,p:[number,number,number],size:[number,number,number],c:string,metal=0)=><mesh position={p} castShadow><boxGeometry args={size}/><meshStandardMaterial color={color(id,c)} roughness={metal?.28:.62} metalness={metal}/></mesh>;
 return <group name="motion-handheld-pad" quaternion={orientation} userData={{units:'mm',axes:'PCB X:+X Y:-Z Z:+Y'}}>
  {owner('motion-pad-card',<mesh rotation={[-Math.PI/2,0,0]} position={[0,-2,0]} castShadow receiveShadow><extrudeGeometry args={[shapes.card,{depth:4,bevelEnabled:false,curveSegments:40}]}/><meshStandardMaterial color={color('motion-pad-card','#c9ad80')} roughness={.87}/></mesh>)}
  <group name="motion-pad-sensor-module" position={[...motionPadBoardAt]}><Mpu6050Board partPrefix="motion-pad-imu" selected={selected} choose={choose} powered={powered}/></group>
  {owner('motion-pad-spacers',<>{mpuMounts.map((m,i)=><mesh key={i} name={`motion-pad-spacer-${i}`} position={[m.x,2,m.z-10]} rotation={[-Math.PI/2,0,0]} castShadow><extrudeGeometry args={[shapes.spacer,{depth:6,bevelEnabled:false,curveSegments:40}]}/><meshStandardMaterial color={color('motion-pad-spacers','#e7dfcc')} roughness={.64}/></mesh>)}</>)}
  {owner('motion-pad-screws',<>{mpuMounts.map((m,i)=><group key={i} name={`motion-pad-screw-${i}`} position={[m.x,0,m.z-10]}><mesh position={[0,2.6,0]} castShadow><cylinderGeometry args={[.9,.9,14,24]}/><meshStandardMaterial color={color('motion-pad-screws','#b0b9c0')} metalness={.8} roughness={.3}/></mesh><mesh position={[0,10.2,0]} castShadow><cylinderGeometry args={[1.9,1.9,1.2,32]}/><meshStandardMaterial color={color('motion-pad-screws','#b0b9c0')} metalness={.8} roughness={.3}/></mesh>{[-1,1].map((d,j)=><mesh key={j} position={[0,10.807,0]} rotation={[0,d*Math.PI/4,0]}><boxGeometry args={[2.5,.025,.3]}/><meshStandardMaterial color="#48505c"/></mesh>)}</group>)}</>)}
  {owner('motion-pad-nuts',<>{mpuMounts.map((m,i)=><mesh key={i} name={`motion-pad-nut-${i}`} position={[m.x,-3.6,m.z-10]} rotation={[-Math.PI/2,0,0]} castShadow><extrudeGeometry args={[shapes.nut,{depth:1.6,bevelEnabled:false,curveSegments:40}]}/><meshStandardMaterial color={color('motion-pad-nuts','#b0b9c0')} metalness={.8} roughness={.3}/></mesh>)}</>)}
  {motionPadButtons.map(b=><group key={b.id} name={b.id+'-module'} position={[b.x,0,b.z]}>
   {owner(b.id,<>{box(b.id,[0,3.7,0],[6,3.4,6],'#30343d')}{box(b.id,[0,5.5,0],[6,.2,6],'#c0c4c8',.65)}<mesh position={[0,6.5-((b.id==='motion-pad-enable'?enabled:gripper)?.22:0),0]} castShadow><cylinderGeometry args={[1.8,1.8,1.8,32]}/><meshStandardMaterial color={color(b.id,b.id==='motion-pad-enable'?'#6d43b7':'#21a1b1')} roughness={.5}/></mesh></>)}
   {owner(b.id+'-leads',<>{[-3.81,3.81].flatMap(x=>[-2.54,2.54].map(z=><group key={x+':'+z}>{box(b.id+'-leads',[x,.5,z],[.64,7,.64],'#b7bdc3',.75)}{box(b.id+'-leads',[x*.9,3.5,z],[1.4,.4,.64],'#b7bdc3',.75)}</group>))}</>)}
   {owner(b.id+'-tabs',<group name={b.id+'-retaining-tabs'}>{[-1,1].map(side=><group key={side}>{box(b.id+'-tabs',[side*4,2.075,0],[2,.15,2],'#b6bac8')}{box(b.id+'-tabs',[side*3.075,2.8,0],[.15,1.6,2],'#b6bac8')}</group>)}</group>)}
   <Text ref={padGlyph} font={padFont} position={[0,2.06,9]} rotation={[-Math.PI/2,0,0]} fontSize={2.5} color="#30213e" raycast={()=>{}}>{b.label}</Text>
  </group>)}
 </group>;
}
