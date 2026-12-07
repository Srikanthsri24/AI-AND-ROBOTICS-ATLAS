import {DoubleSide} from 'three';
import {motionControlStrips} from '../data/motion-pick-driver-controls';
import {motionBreadboardHole} from '../data/motion-pick-rover-layout';
/** The two allocated strips replace, rather than overlap, the stock instances.
 * Every rim and spring keeps the original mini-board dimensions and position. */
export default function MotionPickLogicStrips({selected='',choose=()=>{}}:{selected?:string;choose?:(id:string)=>void}){
 return <group name="motion-logic-tie-strips">{motionControlStrips.map(s=>{const centre=motionBreadboardHole(s.column,s.bank,2),color=selected===s.id?'#bc95fa':'#b9ac80';return <group key={s.id} name={s.id} userData={{partId:s.id}} onClick={e=>{e.stopPropagation();choose(s.id);}}>
 <mesh name={s.id+'-bar'} position={[centre[0],42.3,centre[2]]}><boxGeometry args={[1.3,.5,11.5]}/><meshStandardMaterial color={color} metalness={.6} roughness={.43}/></mesh>
 {[0,1,2,3,4].map(row=>{const p=motionBreadboardHole(s.column,s.bank,row);return <group key={row}>
 <mesh name={s.id+'-hole-'+row+'-rim'} userData={{contactRow:row}} position={[p[0],45.8,p[2]]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.45,.65,12]}/><meshStandardMaterial color={color} side={DoubleSide} metalness={.65} roughness={.4}/></mesh>
 {[-1,1].map(side=><mesh key={side} name={s.id+'-hole-'+row+'-spring-'+side} userData={{contactRow:row,contactSide:side}} position={[p[0]+side*.4,44.175,p[2]]}><boxGeometry args={[.2,3.25,.7]}/><meshStandardMaterial color={color} metalness={.65} roughness={.4}/></mesh>)}
 </group>;})}</group>;})}</group>;
}
