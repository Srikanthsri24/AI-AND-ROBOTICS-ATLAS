import {useEffect,useMemo} from 'react';
import {Shape,Path,ExtrudeGeometry,TubeGeometry} from 'three';
import {snakeLogicLeads,type SnakeElectricalPoint as Point} from '../data/android-snake-electronics';
import {snakeWireCurve,snakeWireFitted,snakeWireMovement,type SnakeWireState,type SnakeWireMotion} from '../data/android-snake-wiring';
import TerminalEnd from './AndroidSnakeTerminalEnd';
import {SnakePart} from './AndroidSnakePart';
export const snakeLogicWireParts=snakeLogicLeads.map(lead=>({id:'logic-wire-'+lead.id,label:lead.label,what:'A separate insulated jumper carries this connection; its two ends belong to the same conductor.',connection:lead.connection}));
function Boot({at,radio=false}:{at:Point;radio?:boolean}){
 const height=radio?6:5;
 const housing=useMemo(()=>{const shape=new Shape();shape.moveTo(-1.15,-1.15);shape.lineTo(1.15,-1.15);shape.lineTo(1.15,1.15);shape.lineTo(-1.15,1.15);shape.closePath();const hole=new Path();hole.absarc(0,0,.65,0,Math.PI*2,true);shape.holes.push(hole);return new ExtrudeGeometry(shape,{depth:height,bevelEnabled:false,curveSegments:12});},[height]);
 const contact=useMemo(()=>{const shape=new Shape();shape.absarc(0,0,.55,0,Math.PI*2,false);const hole=new Path();hole.absarc(0,0,.36,0,Math.PI*2,true);shape.holes.push(hole);return new ExtrudeGeometry(shape,{depth:4,bevelEnabled:false,curveSegments:16});},[]);
 useEffect(()=>()=>{housing.dispose();contact.dispose();},[housing,contact]);
 return <group position={[...at]}><mesh geometry={housing} position={[0,-height,0]} rotation={[-Math.PI/2,0,0]}><meshStandardMaterial color="#303440" roughness={.5}/></mesh>{radio?<mesh geometry={contact} position={[0,-6,0]} rotation={[-Math.PI/2,0,0]}><meshStandardMaterial color="#c6aa73" metalness={.8} roughness={.3}/></mesh>:<mesh position={[0,-6,0]}><boxGeometry args={[.64,6,.64]}/><meshStandardMaterial color="#c6aa73" metalness={.8} roughness={.3}/></mesh>}<mesh position={[0,radio?-1:-1.5,0]}><cylinderGeometry args={[.3,.3,radio?2:3,12]}/><meshStandardMaterial color="#c6aa73" metalness={.8} roughness={.3}/></mesh></group>;
}
function Lead({index,selected,select,motion=snakeWireFitted}:{index:number;selected:string;select:(id:string)=>void;motion?:SnakeWireMotion}){
 const lead=snakeLogicLeads[index],id='logic-wire-'+lead.id,geometry=useMemo(()=>new TubeGeometry(snakeWireCurve(id,motion),80,.55,7,false),[id,motion.fromWithdrawal,motion.toWithdrawal]);useEffect(()=>()=>geometry.dispose(),[geometry]);
 const fromRadio=lead.id==='radio-cts'||lead.id==='radio-uart',toRadio=lead.id==='radio-vin'||lead.id==='radio-ground',toUno=lead.id==='radio-cts'||lead.id==='radio-uart';
 return <SnakePart id={'logic-wire-'+lead.id} selected={selected} select={select}><mesh geometry={geometry} castShadow><meshStandardMaterial color={lead.color} roughness={.55}/></mesh><group name={`snake-wire:${id}:from`} position={snakeWireMovement(id,'from',motion)}><Boot at={lead.from} radio={fromRadio}/></group><group name={`snake-wire:${id}:to`} position={snakeWireMovement(id,'to',motion)}>{(toRadio||toUno)&&<Boot at={lead.to} radio={toRadio}/ >}{lead.id==='ground-reference'&&<TerminalEnd name="reference"/>}</group></SnakePart>;
}
export default function AndroidSnakeLogicWires(props:{selected:string;select:(id:string)=>void;wireState?:SnakeWireState}){return <group name="snake-logic-wires">{snakeLogicLeads.map((lead,index)=><Lead key={lead.id} index={index} motion={props.wireState?.['logic-wire-'+lead.id]} {...props}/>)}</group>;}
