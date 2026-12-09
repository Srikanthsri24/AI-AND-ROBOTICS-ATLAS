import {useEffect,useMemo,useRef} from 'react';
import {useFrame,type ThreeEvent} from '@react-three/fiber';
import {TubeGeometry} from 'three';
import {lineHarnessWires,lineHarnessCurve,lineHarnessLengths} from '../data/line-harness';
import {rewriteCubeSatTube} from './cubesat-tube-motion';
type Pick=(id:string,e?:ThreeEvent<MouseEvent>)=>void;
type Props={selected?:string;choose?:Pick;getFit:(id:string)=>readonly[number,number]};
export const lineHarnessJacketParts=new Map(lineHarnessWires.map((w,i)=>{const id='lf-harness-'+w.id+'-jacket';return[id,{id,label:w.label,description:w.why+' This '+lineHarnessLengths[i]+' mm prepared jacket follows its own route. Inspect both named contacts before enabling power.'}]}));
function Jacket({wire,selected='',choose=()=>{},getFit}:Props&{wire:typeof lineHarnessWires[number]}){
 const id='lf-harness-'+wire.id+'-jacket',geometry=useMemo(()=>new TubeGeometry(lineHarnessCurve(wire.index,getFit(wire.id)),240,wire.radius,10,false),[wire.id]),last=useRef(getFit(wire.id).join(':'));
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 useFrame(()=>{const fit=getFit(wire.id),key=fit.join(':');if(last.current===key)return;rewriteCubeSatTube(geometry,lineHarnessCurve(wire.index,fit));last.current=key;},-.3);
 return <group name={id} userData={{partId:id,wireId:wire.id,nodes:wire.nodes}} onClick={e=>{e.stopPropagation();choose(id,e);}}><mesh name={id+'-solid'} geometry={geometry} castShadow><meshStandardMaterial color={selected===id?'#bd95f4':wire.color} roughness={.55}/></mesh></group>;
}
/** The fixed-length jackets share endpoint coordinates with the actual fitted
 * contacts. Geometry is retained during withdrawal; no straight replacement
 * line or count-based continuity flag substitutes for the physical wire. */
export default function LineHarnessJackets(props:Props){return <group name="lf-complete-23-jacket-harness">{lineHarnessWires.map(wire=><Jacket key={wire.id} {...props} wire={wire}/>)}</group>;}
