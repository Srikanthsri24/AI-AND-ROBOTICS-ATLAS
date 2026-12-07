import {useMemo,useRef,useLayoutEffect,type ReactNode} from 'react';
import {Shape,Path,type Group} from 'three';
import Uno from './BluetoothCarUno';
import Driver from './BluetoothWorkshopBoards';
import Breadboard from './BluetoothMiniBreadboard';
import LogicStrips from './MotionPickLogicStrips';
const logicOmissions=['0:-1','16:1'];
import {motionBoards as P,motionBoardMounts,motionBoardPadTop,motionUnoProgrammingRotations} from '../data/motion-pick-rover-layout';
import type {MotionPoint} from '../data/motion-pick-mechanism';

function ring(outer:number,inner:number,hex=false){const s=new Shape();if(hex){for(let n=0;n<6;n++){const a=n*Math.PI/3;n?s.lineTo(outer*Math.cos(a),outer*Math.sin(a)):s.moveTo(outer,0);}s.closePath();}else s.absarc(0,0,outer,0,Math.PI*2);const h=new Path();h.absarc(0,0,inner,0,Math.PI*2,true);s.holes.push(h);return s;}
/** Bare fitted electronics. No automatic jumpers, hidden PWM expander or
 * electrical continuity is invented by placing these boards on the deck. */
export default function MotionPickElectronics({selected='',choose=()=>{},logicPower=false,logicStrips=false}:{selected?:string;choose?:(id:string)=>void;logicPower?:boolean;logicStrips?:boolean}){
 const root=useRef<Group>(null);useLayoutEffect(()=>{root.current?.traverse(o=>{if(o.userData.partId&&!o.name)o.name=o.userData.partId;});});
 const shapes=useMemo(()=>({spacer:ring(2.25,1.1),washer:ring(2,1.1),nut:ring(2.3,1.1,true)}),[]);
 const mat=(id:string,color:string,metalness=0)=>({color:selected===id?'#bc95fa':color,metalness,roughness:.5});
 const owner=(id:string,node:ReactNode)=><group key={id} name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>{node}</group>;
 const extrude=(id:string,shape:Shape,p:MotionPoint,depth:number,color:string,metalness=0)=><mesh position={[...p]} rotation={[-Math.PI/2,0,0]} castShadow><extrudeGeometry args={[shape,{depth,bevelEnabled:false,curveSegments:40}]}/><meshStandardMaterial {...mat(id,color,metalness)}/></mesh>;
 return <group ref={root} name="motion-rover-electronics" userData={{units:'mm',project:'directory-75'}}>
  <group name="motion-uno-board-assembly" position={[...P.uno]} scale={50}><Uno selected={selected} select={choose} powered={logicPower} partPrefix="motion-" individualHeaders cpuGlyphs flatUsbContacts exactContacts programmingRotations={motionUnoProgrammingRotations}/></group>
  <group name="motion-driver-board-assembly" position={[...P.driver]} scale={1/.03}><Driver kind="tb6612" idPrefix="motion-driver" selected={selected} select={choose} individualHeaders individualComponents cpuGlyphs flatHeaderPins/></group>
  {(['uno','driver'] as const).map(board=>owner(`motion-${board}-standoffs`,<>{motionBoardMounts.filter(m=>m.board===board).map(m=><group key={m.key}>{extrude(`motion-${board}-standoffs`,shapes.spacer,[m.x,38,m.z],5.2,'#e0dfd7')}</group>)}</>))}
  {(['uno','driver'] as const).map(board=>{const id=`motion-${board}-fasteners`,top=motionBoardPadTop[board];return owner(id,<>{motionBoardMounts.filter(m=>m.board===board).map(m=><group key={m.key} position={[m.x,0,m.z]}><group name={`motion-${board}-screws`}><mesh position={[0,(33+top+.5)/2,0]} castShadow><cylinderGeometry args={[.95,.95,top+.5-33,24]}/><meshStandardMaterial {...mat(id,'#a9b6c2',.65)}/></mesh><mesh position={[0,top+1,0]} castShadow><cylinderGeometry args={[1.8,1.8,1,6]}/><meshStandardMaterial {...mat(id,'#a9b6c2',.65)}/></mesh>{extrude(id,shapes.washer,[0,top,0],.5,'#a9b6c2',.65)}</group><group name={`motion-${board}-nuts`}>{extrude(id,shapes.nut,[0,33,0],2,'#a9b6c2',.65)}</group></group>)}</>);})}
  {owner('motion-breadboard-mount',<mesh position={[P.breadboard[0],38.4,P.breadboard[2]]}><boxGeometry args={[43,.8,31]}/><meshStandardMaterial {...mat('motion-breadboard-mount','#66616b')}/></mesh>)}
  {owner('motion-breadboard',<group position={[...P.breadboard]} scale={50}><Breadboard selected={selected==='motion-breadboard'} flatBase cpuGlyphs omitStrips={logicStrips?logicOmissions:undefined} supplyLabel="LOGIC 5V" returnLabel="REF GND"/></group>)}
  {logicStrips&&<LogicStrips {...{selected,choose}}/>}
 </group>;
}
