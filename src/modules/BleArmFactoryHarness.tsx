import {memo,useMemo} from 'react';
import {Shape,Path} from 'three';
import {bleArmCouplers,bleArmFactoryCurve,bleArmHarnessRows,bleArmHarnessRadius,bleArmServoFrames} from '../data/ble-arm-harness';
/** Private factory-lead geometry. Extension branches are deliberately separate;
 * this component does not assert an electrical connection to the distribution. */
const Lead=memo(function Lead({channel,selected,choose}:{channel:number;selected:string;choose:(id:string)=>void}){
 const curves=useMemo(()=>bleArmHarnessRows.map(r=>bleArmFactoryCurve(channel,r.id)),[channel]);
 return <>{bleArmHarnessRows.map((row,i)=>{const id=`ble-arm-servo-${channel}-${row.id}-factory`;return <group key={id} name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}><mesh castShadow><tubeGeometry args={[curves[i],480,bleArmHarnessRadius,10,false]}/><meshStandardMaterial color={selected===id?'#c4a2ff':row.colour} roughness={.48}/></mesh></group>;})}</>;
});
const Socket=memo(function Socket({channel,selected,choose}:{channel:number;selected:string;choose:(id:string)=>void}){
 const c=bleArmCouplers[channel],id=`ble-arm-servo-${channel}-factory-socket`,shape=useMemo(()=>{
  const s=new Shape();s.moveTo(-3.8,-1.65);s.lineTo(3.8,-1.65);s.lineTo(3.8,1.65);s.lineTo(-3.8,1.65);s.closePath();
  for(const z of[-2.54,0,2.54]){const p=new Path();p.moveTo(z-.875,-.75);p.lineTo(z-.875,.75);p.lineTo(z+.875,.75);p.lineTo(z+.875,-.75);p.closePath();s.holes.push(p);}return s;
 },[]);
 return <group name={id} position={[c.rearX,c.y,c.z]} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>
 <mesh rotation={[0,Math.PI/2,0]} castShadow><extrudeGeometry args={[shape,{depth:11.5,bevelEnabled:false}]}/><meshStandardMaterial color={selected===id?'#c4a2ff':'#2e3546'} roughness={.56}/></mesh>
 {bleArmHarnessRows.map(row=>[-1,1].map(side=><mesh key={row.id+side} position={[7.25,side*.39,row.row*2.54]} castShadow><boxGeometry args={[8.5,.16,1.35]}/><meshStandardMaterial color={selected===id?'#c4a2ff':'#c0a56a'} metalness={.8} roughness={.27}/></mesh>))}
 </group>;
});
export default function BleArmFactoryHarness({angles,selected,choose}:{angles:readonly number[];selected:string;choose:(id:string)=>void}){
 const frames=bleArmServoFrames(angles);
 return <group name="ble-arm-factory-harnesses">{frames.map((matrix,channel)=><group key={channel} name={'ble-arm-servo-'+channel+'-factory-frame'} matrix={matrix} matrixAutoUpdate={false}><Lead {...{channel,selected,choose}}/><Socket {...{channel,selected,choose}}/></group>)}</group>;
}
