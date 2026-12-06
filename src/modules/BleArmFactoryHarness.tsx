import CrimpBarrel from './BleArmCrimpBarrel';
import {rewriteCubeSatTube} from './cubesat-tube-motion';
import {memo,useMemo,useRef,useLayoutEffect} from 'react';
import {Shape,Path,Matrix4,Vector3,Quaternion,DoubleSide,type Mesh,type TubeGeometry} from 'three';
import {bleArmCouplers,bleArmCouplerLocalFrame,bleArmFactoryCurve,bleArmHarnessRows,bleArmHarnessRadius,bleArmServoFrames,type BleArmHarness} from '../data/ble-arm-harness';
const socketOptions={depth:11.5,bevelEnabled:false};
/** Private factory-lead geometry. Extension branches are deliberately separate;
 * this component does not assert an electrical connection to the distribution. */
const Lead=memo(function Lead({channel,withdrawal,selected,choose}:{channel:number;withdrawal:number;selected:string;choose:(id:string)=>void}){
 const c=bleArmCouplers[channel];const curves=useMemo(()=>bleArmHarnessRows.map(r=>bleArmFactoryCurve(channel,r.id,withdrawal)),[channel,withdrawal]);
 const initial=useRef(curves).current,tubes=useRef<(Mesh<TubeGeometry>|null)[]>([]);
 useLayoutEffect(()=>{curves.forEach((c,i)=>{if(tubes.current[i])rewriteCubeSatTube(tubes.current[i]!.geometry,c);});},[curves]);
 return <>{bleArmHarnessRows.map((row,i)=>{const id=`ble-arm-servo-${channel}-${row.id}-factory`;return <group key={id} name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}><mesh ref={m=>{tubes.current[i]=m as Mesh<TubeGeometry>|null;}} castShadow><tubeGeometry args={[initial[i],480,bleArmHarnessRadius,10,false]}/><meshStandardMaterial color={selected===id?'#c4a2ff':row.colour} roughness={.48}/></mesh><mesh position={new Vector3(c.rearX,c.y,c.z).addScaledVector(c.axis,-withdrawal).addScaledVector(c.rowAxis,row.row*2.54)} quaternion={new Quaternion().setFromUnitVectors(new Vector3(0,0,1),c.axis)}><ringGeometry args={[.27,.45,24]}/><meshStandardMaterial color={selected===id?'#c4a2ff':row.colour} side={DoubleSide}/></mesh></group>;})}</>;
});
const Socket=memo(function Socket({channel,withdrawal,selected,choose}:{channel:number;withdrawal:number;selected:string;choose:(id:string)=>void}){
 const c=bleArmCouplers[channel],id=`ble-arm-servo-${channel}-factory-socket`,shape=useMemo(()=>{
  const s=new Shape();s.moveTo(-3.8,-1.65);s.lineTo(3.8,-1.65);s.lineTo(3.8,1.65);s.lineTo(-3.8,1.65);s.closePath();
  for(const z of[-2.54,0,2.54]){const p=new Path();p.moveTo(z-.875,-.75);p.lineTo(z-.875,.75);p.lineTo(z+.875,.75);p.lineTo(z+.875,-.75);p.closePath();s.holes.push(p);}return s;
 },[]);
 return <group name={id} matrix={bleArmCouplerLocalFrame(channel).multiply(new Matrix4().makeTranslation(-withdrawal,0,0))} matrixAutoUpdate={false} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>
 <mesh rotation={[0,Math.PI/2,0]} castShadow><extrudeGeometry args={[shape,socketOptions]}/><meshStandardMaterial color={selected===id?'#c4a2ff':'#2e3546'} roughness={.56}/></mesh>
 {bleArmHarnessRows.map(row=>[-1,1].map(side=><mesh key={row.id+side} position={[7.25,side*.39,row.row*2.54]} castShadow><boxGeometry args={[8.5,.16,1.35]}/><meshStandardMaterial color={selected===id?'#c4a2ff':'#c0a56a'} metalness={.8} roughness={.27}/></mesh>))}
 <group name={id+'-crimps'}>{bleArmHarnessRows.map(row=><group key={row.id}><mesh name={id+'-'+row.id+'-core'} position={[1.25,0,row.row*2.54]} rotation={[0,0,-Math.PI/2]} castShadow><cylinderGeometry args={[.27,.27,4.5,24]}/><meshStandardMaterial color={selected===id?'#c4a2ff':'#b78960'} metalness={.8} roughness={.3}/></mesh><CrimpBarrel name={id+'-'+row.id+'-barrel'} at={[1,0,row.row*2.54]} rotation={[0,Math.PI/2,0]} colour={selected===id?'#c4a2ff':'#c0a56a'}/></group>)}</group>
 </group>;
});
export default function BleArmFactoryHarness({angles,fit,selected,choose}:{angles:readonly number[];fit:BleArmHarness;selected:string;choose:(id:string)=>void}){
 const frames=bleArmServoFrames(angles);
 return <group name="ble-arm-factory-harnesses">{frames.map((matrix,channel)=><group key={channel} name={'ble-arm-servo-'+channel+'-factory-frame'} matrix={matrix} matrixAutoUpdate={false}><Lead {...{channel,selected,choose}} withdrawal={fit.female[channel]}/><Socket {...{channel,selected,choose}} withdrawal={fit.female[channel]}/></group>)}</group>;
}
