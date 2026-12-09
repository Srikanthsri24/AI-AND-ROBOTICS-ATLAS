import {useMemo,useRef,type ReactNode} from 'react';
import {useFrame,type ThreeEvent} from '@react-three/fiber';
import {Path,Shape,type Group,Vector3,Euler} from 'three';
import Battery from './LineBatteryHardware';import Logic from './LineLogicSource';
import {linePowerShelf as S,linePowerMounts} from '../data/line-power-layout';
import {linePowerActionForPart,linePowerPose,type LinePowerState} from '../data/line-power-assembly';
type Pick=(id:string,e?:ThreeEvent<MouseEvent>)=>void;
const option={depth:24,bevelEnabled:false,curveSegments:40},lower={depth:1.6,bevelEnabled:false,curveSegments:40},upper={depth:1.4,bevelEnabled:false,curveSegments:40},headOption={depth:.7,bevelEnabled:false,curveSegments:40};
function hole(s:Shape,x:number,y:number,r:number){const p=new Path();p.absarc(x,y,r,0,Math.PI*2,true);s.holes.push(p);}
function ring(r:number,bore=0,hex=false){const s=new Shape();if(hex){for(let i=0;i<6;i++){const a=i*Math.PI/3;i?s.lineTo(r*Math.cos(a),r*Math.sin(a)):s.moveTo(r,0);}s.closePath();}else s.absarc(0,0,r,0,Math.PI*2,false);if(bore)hole(s,0,0,bore);return s;}
/** Matched source components use the detailed four-AA/USB-source physical
 * families, in this robot's own supported rear layout. External wiring follows
 * later. Assembly is unpowered; source outputs alone do not imply continuity. */
export default function LinePowerHardware({selected='',choose=()=>{},state,motorOn=false,logicOn=false,onMotorToggle=()=>{},onLogicToggle=()=>{},inspectSwitch=false,inspectCells=false,inspectHolder=false,inspectLogic=false,inspectPad=null,inspectSpacers=false,usbContactPick=false}:{selected?:string;choose?:Pick;state?:{current:LinePowerState};motorOn?:boolean;logicOn?:boolean;onMotorToggle?:()=>void;onLogicToggle?:()=>void;inspectSwitch?:boolean;inspectCells?:boolean;inspectHolder?:boolean;inspectLogic?:boolean;inspectPad?:string|null;inspectSpacers?:boolean;usbContactPick?:boolean}){
 const root=useRef<Group>(null),bases=useRef(new Map<Group,{at:Vector3;rotation:Euler}>()),shapes=useMemo(()=>{const shelf=(radius:number)=>{const s=new Shape();s.moveTo(S.x-S.width/2,-S.z-S.length/2);s.lineTo(S.x+S.width/2,-S.z-S.length/2);s.lineTo(S.x+S.width/2,-S.z+S.length/2);s.lineTo(S.x-S.width/2,-S.z+S.length/2);s.closePath();for(const m of linePowerMounts)hole(s,m.x,-m.z,radius);return s;};const head=ring(1.9),cross=ring(1.9),cut=new Path();[[-.25,-1.2],[-.25,-.25],[-1.2,-.25],[-1.2,.25],[-.25,.25],[-.25,1.2],[.25,1.2],[.25,.25],[1.2,.25],[1.2,-.25],[.25,-.25],[.25,-1.2]].forEach(([x,y],i)=>i?cut.lineTo(x,y):cut.moveTo(x,y));cut.closePath();cross.holes.push(cut);return{post:ring(4/Math.sqrt(3),1.1,true),lower:shelf(1.1),upper:shelf(1.95),head,cross};},[]);
 useFrame(()=>{if(!root.current)return;root.current.traverse(o=>{if(!o.userData.partId)return;const g=o as Group,id=o.userData.partId,action=linePowerActionForPart.get(id);if(!action)return;if(!bases.current.has(g))bases.current.set(g,{at:g.position.clone(),rotation:g.rotation.clone()});const b=bases.current.get(g)!,p=state?linePowerPose(state.current,action):null;g.visible=p?.visible??true;g.position.copy(b.at);if(p){g.position.x+=p.offset[0];g.position.y+=p.offset[1];g.position.z+=p.offset[2];}if(!state){if(inspectCells&&/^lf-wheel-cell-/.test(id)){g.position.y+=28;g.position.x+=80;}if(inspectHolder&&id.startsWith('lf-wheel-')&&id!==inspectPad)g.position.y+=28;if(inspectLogic&&id.startsWith('lf-logic-')&&!id.includes('-spacer-')&&(!id.includes('-mount-')||inspectSpacers))g.position.y+=25;}g.rotation.copy(b.rotation);if(p?.turn)g.rotation.y+=p.turn;});},-.3);
 const mat=(id:string,color:string,metal=0)=><meshStandardMaterial color={selected===id?'#bd95f4':color} metalness={metal} roughness={metal?.34:.6}/>;
 const tag=(id:string,node:ReactNode,at:[number,number,number]=[0,0,0])=><group position={at} key={id} name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id,e);}}>{node}</group>;
 const screw=(id:string,x:number,y:number,z:number,up=false)=>tag(id,<group rotation={up?[Math.PI,0,0]:undefined}><mesh position={[0,-3,0]} castShadow><cylinderGeometry args={[1,1,6,32]}/>{mat(id,'#b6bec8',.8)}</mesh><mesh rotation={[-Math.PI/2,0,0]} castShadow><extrudeGeometry args={[shapes.head,headOption]}/>{mat(id,'#b6bec8',.8)}</mesh><mesh position={[0,.7,0]} rotation={[-Math.PI/2,0,0]} castShadow><extrudeGeometry args={[shapes.cross,headOption]}/>{mat(id,'#b6bec8',.8)}</mesh></group>,[x,y,z]);
 return <group ref={root} name="lf-power-hardware">
 {linePowerMounts.map(m=>tag(m.id+'-post',<mesh position={[m.x,S.postBottom,m.z]} rotation={[-Math.PI/2,0,0]} castShadow><extrudeGeometry args={[shapes.post,option]}/>{mat(m.id+'-post','#c9cbd1')}</mesh>))}
 {linePowerMounts.map(m=>screw(m.id+'-base-screw',m.x,30,m.z,true))}
 {tag('lf-power-shelf',<><mesh name="lf-power-shelf-lower-solid" position={[0,S.bottom,0]} rotation={[-Math.PI/2,0,0]} castShadow><extrudeGeometry args={[shapes.lower,lower]}/>{mat('lf-power-shelf','#58617b')}</mesh><mesh name="lf-power-shelf-upper-solid" position={[0,S.bottom+1.6,0]} rotation={[-Math.PI/2,0,0]} castShadow><extrudeGeometry args={[shapes.upper,upper]}/>{mat('lf-power-shelf','#58617b')}</mesh></>)}
 {linePowerMounts.map(m=>screw(m.id+'-top-screw',m.x,58.6,m.z))}
 <Battery {...{selected,choose}} on={motorOn} onToggle={onMotorToggle} switchCutaway={inspectSwitch}/>
 <Logic {...{selected,choose,usbContactPick}} on={logicOn} onToggle={onLogicToggle}/>
 </group>;
}
