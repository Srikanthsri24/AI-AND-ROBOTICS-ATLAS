import {memo,useMemo} from 'react';
import {Shape,Path,Matrix4,Vector3,Quaternion} from 'three';
import {bleArmHarnessHoles,bleArmHarnessGuide,bleArmHarnessRows,bleArmHarnessLayer} from '../data/ble-arm-harness';
const topOptions={depth:6,bevelEnabled:false},combOptions={depth:4,bevelEnabled:false},guideOptions={depth:12,bevelEnabled:false};
function rect(x:number,y:number,w:number,h:number){const s=new Shape();s.moveTo(x,y);s.lineTo(x+w,y);s.lineTo(x+w,y+h);s.lineTo(x,y+h);s.closePath();return s;}
function hole(s:Shape,x:number,y:number,r=.8){const p=new Path();p.absarc(x,y,r,0,Math.PI*2,true);s.holes.push(p);}
function BleArmHarnessBench({selected,choose}:{selected:string;choose:(id:string)=>void}){
 const shapes=useMemo(()=>{const top=rect(-465,-250,800,660);for(const p of bleArmHarnessHoles)hole(top,p.x,p.z);const comb=rect(114,-180,24,160);for(let ch=0;ch<6;ch++)for(const r of bleArmHarnessRows){const y=bleArmHarnessLayer(ch,r.id);hole(comb,130,y);hole(comb,122,y-12);}const guide=rect(-4,-4.3,8,8.6);for(const x of[-2,0,2])hole(guide,x,0);return{top,comb,guide};},[]);
 const id='ble-arm-harness-bench',tag={name:id,userData:{partId:id},onClick:(e:any)=>{e.stopPropagation();choose(id);}},mat=<meshStandardMaterial color={selected===id?'#c4a2ff':'#48536b'} roughness={.8}/>;
 return <group {...tag}>
 <mesh name="ble-arm-perforated-tabletop" position={[0,-12,0]} rotation={[Math.PI/2,0,0]} receiveShadow><extrudeGeometry args={[shapes.top,topOptions]}/>{mat}</mesh>
 {[-440,310].flatMap(x=>[-225,385].map(z=><mesh key={x+','+z} position={[x,-119,z]} castShadow><boxGeometry args={[14,202,14]}/>{mat}</mesh>))}
 <mesh position={[128,0,0]} rotation={[0,Math.PI/2,0]} castShadow><extrudeGeometry args={[shapes.comb,combOptions]}/>{mat}</mesh>
 {Array.from({length:6},(_,ch)=>{const g=bleArmHarnessGuide(ch,'power'),up=g.direction.clone().cross(g.rowAxis),q=new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(g.rowAxis,up,g.direction));return <group key={ch}>
 <mesh name={'ble-arm-harness-guide-'+ch} position={g.centre.clone().addScaledVector(g.direction,-6)} quaternion={q} castShadow><extrudeGeometry args={[shapes.guide,guideOptions]}/>{mat}</mesh>
 <mesh position={[g.centre.x+14,(g.centre.y-12)/2,g.centre.z]} castShadow><boxGeometry args={[5,g.centre.y+12,5]}/>{mat}</mesh>
 <mesh position={[g.centre.x+9,g.centre.y+4.3,g.centre.z]} castShadow><boxGeometry args={[18,2,5]}/>{mat}</mesh>
 <mesh name={'ble-arm-service-tray-'+ch} position={[0,-58-ch*22,-126]} receiveShadow><boxGeometry args={[256,2,248]}/><meshStandardMaterial color={selected===id?'#c4a2ff':'#58526c'} roughness={.85}/></mesh>
 </group>;})}
 <mesh position={[-65,-223,80]} receiveShadow><boxGeometry args={[900,6,780]}/><meshStandardMaterial color="#30394e" roughness={.95}/></mesh>
 </group>;
}

export default memo(BleArmHarnessBench);
