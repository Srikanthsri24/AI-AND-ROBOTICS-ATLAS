import TerminalLabels from './BleArmTerminalLabels';
import {useMemo,useEffect} from 'react';
import {RoundedBox} from '@react-three/drei';
import {CanvasTexture,Vector3,Quaternion,type Matrix4} from 'three';
import {bleArmCradleForks,bleArmFoamSize,bleArmGripFrame,bleArmPadGap,bleArmTransferStations,type BleArmTransfer} from '../data/ble-arm-transfer';
export const bleArmTransferParts=[
 {id:'ble-arm-transfer-foam',label:'Foam test block',description:'The two real pad faces must reach this aligned block before it follows the gripper. Its small illustrated compression follows their actual gap. Opening at the receiving forks leaves it supported there; opening away from either cradle releases it rather than teleporting it.'},
 ...bleArmTransferStations.flatMap(st=>[
  {id:`ble-arm-transfer-${st.id}-base`,label:st.label+' · magnetic fixture base',description:'This prepared teaching fixture sits on the steel tabletop. Its wide magnetic-style base supports the upright and angled fork head, keeping the target inside the arm’s source-controlled reach.'},
  {id:`ble-arm-transfer-${st.id}-post`,label:st.label+' · support column',description:'The upright connects the tabletop base to the fixed angled head. The foam target is raised to a reachable pose rather than placed at an impossible floor position.'},
  {id:`ble-arm-transfer-${st.id}-forks`,label:st.label+' · fork supports',description:'Two L-shaped supports hold the block at its front and rear edges, outside the central depth swept by the finger pads. Their rear crossbar clears the pads. The arm can close, lift free and later place the block onto the matching receiving supports.'},
 ]),
];
function pose(matrix:Matrix4){const position=new Vector3(),quaternion=new Quaternion();matrix.decompose(position,quaternion,new Vector3());return{position,quaternion};}
function Cradle({index,selected,choose}:{index:number;selected:string;choose:(id:string)=>void}){
 const st=bleArmTransferStations[index],p=useMemo(()=>pose(st.matrix),[st]),anchor=useMemo(()=>new Vector3(17.5,12,0).applyMatrix4(st.matrix),[st]),height=anchor.y+5,id=`ble-arm-transfer-${st.id}`,colour=(part:string,c:string)=>selected===part?'#c4a2ff':c;
 const tag=(part:string,node:React.ReactNode)=><group name={part} userData={{partId:part}} onClick={e=>{e.stopPropagation();choose(part);}}>{node}</group>;
 return <group name={id+'-complete'}>
  {tag(id+'-base',<><mesh position={[anchor.x,-10,anchor.z]} castShadow receiveShadow><boxGeometry args={[22,4,26]}/><meshStandardMaterial color={colour(id+'-base','#293449')} metalness={.45} roughness={.48}/></mesh><mesh position={[anchor.x,-8.5,anchor.z+13.02]}><boxGeometry args={[22,1.8,.15]}/><meshStandardMaterial color={colour(id+'-base',st.colour)} roughness={.5}/></mesh></>)}
  {tag(id+'-post',<><mesh position={[anchor.x,(anchor.y-11)/2,anchor.z]} castShadow><cylinderGeometry args={[3,3,height,32]}/><meshStandardMaterial color={colour(id+'-post','#a2adbc')} metalness={.75} roughness={.3}/></mesh><mesh position={[anchor.x,anchor.y-1.5,anchor.z]} castShadow><sphereGeometry args={[3.5,20,12]}/><meshStandardMaterial color={colour(id+'-post','#788799')} metalness={.7} roughness={.35}/></mesh></>)}
  <group position={p.position} quaternion={p.quaternion}>{tag(id+'-forks',<>{bleArmCradleForks.map((f,i)=><mesh key={i} name={id+'-fork-solid-'+i} position={f.at as [number,number,number]} castShadow><boxGeometry args={f.size as [number,number,number]}/><meshStandardMaterial color={colour(id+'-forks',st.colour)} metalness={.4} roughness={.4}/></mesh>)}</>)}</group>
 </group>;
}
export default function BleArmTransferParts({trial,selected,choose,showLabels=true}:{trial:BleArmTransfer;selected:string;choose:(id:string)=>void;showLabels?:boolean}){
 const texture=useMemo(()=>{const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const c=canvas.getContext('2d')!,pixels=c.createImageData(128,128);let seed=817;for(let i=0;i<pixels.data.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const n=170+(seed>>>27)*2;pixels.data.set([n,n,n,255],i);}c.putImageData(pixels,0,0);const t=new CanvasTexture(canvas);t.anisotropy=8;return t;},[]);useEffect(()=>()=>texture.dispose(),[texture]);
 const b=trial.block,id='ble-arm-transfer-foam',gap=bleArmPadGap(trial.bench.pose.angles),front=new Vector3(0,0,bleArmFoamSize[2]/2).applyQuaternion(new Quaternion(...b.rotation)).add(new Vector3(...b.position)),pad=new Vector3(gap/2+1.4/2,0,5).applyMatrix4(bleArmGripFrame(trial.bench.pose.angles));
 return <group name="ble-arm-transfer-fixtures"><Cradle index={0} {...{selected,choose}}/><Cradle index={1} {...{selected,choose}}/><group name={id} userData={{partId:id}} position={b.position} quaternion={b.rotation} scale={[b.compression,1,1]} onClick={e=>{e.stopPropagation();choose(id);}}><RoundedBox args={[...bleArmFoamSize]} radius={.6} smoothness={4} castShadow receiveShadow><meshStandardMaterial color={selected===id?'#c4a2ff':'#e0b56d'} map={texture} bumpMap={texture} bumpScale={.18} roughness={.96}/></RoundedBox></group><TerminalLabels kind="transfer" active={showLabels&&selected===id} points={[front,pad]} text={['Foam test block','Right grip pad · '+gap.toFixed(2)+' mm gap']}/></group>;
}
