import {memo,useMemo,type ReactNode} from 'react';
import {Shape,Path,Vector3,Quaternion} from 'three';
import {bleArmMovingRetainers,bleArmRetainerLocalFrame,bleArmCouplers} from '../data/ble-arm-harness';
const bodyOptions={depth:6,bevelEnabled:true,bevelSize:.12,bevelThickness:.12,bevelSegments:2},jawOptions={depth:2.2,bevelEnabled:false};
function rectangle(w:number,h:number){const s=new Shape();s.moveTo(-w/2,-h/2);s.lineTo(w/2,-h/2);s.lineTo(w/2,h/2);s.lineTo(-w/2,h/2);s.closePath();return s;}
function BleArmMovingRetainer({ch,selected,choose}:{ch:number;selected:string;choose:(id:string)=>void}){
 const r=bleArmMovingRetainers.find(r=>r.channel===ch),shape=useMemo(()=>{const body=rectangle(9,7),jaw=rectangle(8,4);for(const row of[-1,0,1]){const h=new Path();h.absarc(row*2.54,0,.8,0,Math.PI*2,true);body.holes.push(h);}const hole=new Path();hole.absarc(-1,0,.8,0,Math.PI*2,true);jaw.holes.push(hole);return{body,jaw};},[]);if(!r)return null;
 const root='ble-arm-servo-'+ch+'-retainer',c=bleArmCouplers[ch],top=r.at.clone().addScaledVector(c.up,4),tag=(suffix:string,node:ReactNode)=>{const id=root+suffix;return <group key={id} name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>{node}</group>;},mat=(suffix:string,base:string,metal=0)=><meshStandardMaterial color={selected===root+suffix?'#c4a2ff':base} metalness={metal} roughness={metal?.32:.6}/>;
 const rodPoints=[new Vector3(45,-17.8,-13.5),new Vector3(90,-17.8,-13.5),ch===3?new Vector3(90,r.at.y,-13.5):new Vector3(90,-17.8,r.at.z),ch===3?new Vector3(90,r.at.y,r.at.z):new Vector3(90,top.y,r.at.z),top];
 return <>
 {tag('',<group matrix={bleArmRetainerLocalFrame(ch)} matrixAutoUpdate={false}><mesh position={[-3,0,0]} rotation={[0,Math.PI/2,0]} castShadow><extrudeGeometry args={[shape.body,bodyOptions]}/>{mat('','#625872')}</mesh></group>)}
 {tag('-clamp',<><mesh name={root+'-lower-jaw'} position={[40.5,-20.1,-13.5]} castShadow><boxGeometry args={[8,2.2,4]}/>{mat('-clamp','#80889b',.7)}</mesh><mesh name={root+'-upper-jaw'} position={[40.5,-14.4,-13.5]} rotation={[Math.PI/2,0,0]} castShadow><extrudeGeometry args={[shape.jaw,jawOptions]}/>{mat('-clamp','#80889b',.7)}</mesh><mesh name={root+'-clamp-web'} position={[44,-17.8,-13.5]} castShadow><boxGeometry args={[2,6.8,4]}/>{mat('-clamp','#80889b',.7)}</mesh></>)}
 {tag('-screw',<><mesh name={root+'-screw-shank'} position={[39.5,-15.5,-13.5]} castShadow><cylinderGeometry args={[.7,.7,2.2,20]}/>{mat('-screw','#b8becb',.8)}</mesh><mesh name={root+'-screw-head'} position={[39.5,-13.7,-13.5]} castShadow><cylinderGeometry args={[1.5,1.5,1.4,6]}/>{mat('-screw','#b8becb',.8)}</mesh></>)}
 {tag('-arm',<>{rodPoints.slice(1).map((end,i)=>{const start=rodPoints[i],delta=end.clone().sub(start),q=new Quaternion().setFromUnitVectors(new Vector3(0,1,0),delta.clone().normalize());return <mesh key={i} position={start.clone().add(end).multiplyScalar(.5)} quaternion={q} castShadow><cylinderGeometry args={[1.1,1.1,delta.length(),16]}/>{mat('-arm','#8992a6',.65)}</mesh>;})}{rodPoints.slice(1,-1).map((p,i)=><mesh key={i} position={p} castShadow><sphereGeometry args={[1.1,16,10]}/>{mat('-arm','#8992a6',.65)}</mesh>)}</>)}
 </>;
}
export default memo(BleArmMovingRetainer);
