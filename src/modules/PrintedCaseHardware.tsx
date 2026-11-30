import {useCallback,useMemo,useRef,type ReactNode} from 'react';
import {useFrame,useLoader} from '@react-three/fiber';
import {STLLoader} from 'three/examples/jsm/loaders/STLLoader.js';
import {Group,Quaternion,Vector3,Euler,type Mesh,type MeshStandardMaterial} from 'three';
import Uno from './BluetoothCarUno';
import {enclosure as d} from '../data/printed-enclosure';
import {caseUnoCenter,caseSupportPositions,caseLidOffset,type CasePoint} from '../data/printed-case-layout';
type Props={selected:string;choose:(id:string)=>void;lidProgress:number;boardLift?:number;powered?:boolean;blink?:boolean;gaugeAt?:CasePoint;gaugeUpright?:boolean};
export default function PrintedCaseHardware({selected,choose,lidProgress,boardLift=0,powered=false,blink=false,gaugeAt=[-80,0,40],gaugeUpright=false}:Props){
 const root=useRef<Group>(null),base=useLoader(STLLoader,new URL('./project-files/uno-base.stl',document.baseURI).href),lid=useLoader(STLLoader,new URL('./project-files/uno-lid.stl',document.baseURI).href),gauge=useLoader(STLLoader,new URL('./project-files/uno-gauge.stl',document.baseURI).href),offset=caseLidOffset(lidProgress),board=caseUnoCenter();
 const gaugeRotation=useMemo(()=>gaugeUpright?new Quaternion().setFromAxisAngle(new Vector3(1,1,1).normalize(),Math.PI*2/3):new Quaternion().setFromEuler(new Euler(-Math.PI/2,0,0)),[gaugeUpright]);
 const finish=useCallback((shader:{vertexShader:string;fragmentShader:string})=>{shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying float vCasePrintHeight;').replace('#include <begin_vertex>','#include <begin_vertex>\nvCasePrintHeight = position.z;');shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying float vCasePrintHeight;').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + 0.035 * sin(vCasePrintHeight * 31.4159265), 0.35, 1.0);').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb *= 0.985 + 0.015 * cos(vCasePrintHeight * 31.4159265);');},[]);
 const plastic=useCallback((id:string,color:string)=><meshStandardMaterial color={selected===id?'#c4a2ff':color} roughness={.61} onBeforeCompile={finish}/>,[selected,finish]);
 const tag=(id:string,node:ReactNode)=><group name={id} key={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>{node}</group>;
 const box=(p:CasePoint,size:CasePoint,color:string)=><mesh position={p} castShadow><boxGeometry args={size}/><meshStandardMaterial color={color} roughness={.55}/></mesh>;
 useFrame(()=>{const group=root.current?.getObjectByName('printed-case-uno-led-L');group?.traverse(o=>{const m=o as Mesh;if(m.isMesh&&m.geometry.type==='BoxGeometry'&&(m.geometry as unknown as {parameters:{width:number}}).parameters.width===.030){const material=m.material as MeshStandardMaterial;material.emissive.set('#e5a238');material.emissiveIntensity=powered&&blink?2.5:0;}});});
 const split=useMemo(()=>[.1,Math.PI+.1],[]),barb=boardLift>0&&boardLift<2.2?1.4:1.75;
 return <group ref={root} name="printed-case-hardware">
  {tag('printed-case-base',<mesh geometry={base} position={[-d.length/2,0,d.width/2]} rotation={[-Math.PI/2,0,0]} castShadow receiveShadow>{plastic('printed-case-base','#5c4d84')}</mesh>)}
  <group name="printed-case-moving-lid" position={offset}>{tag('printed-case-lid',<mesh geometry={lid} position={[-d.length/2,d.height+d.lidThickness,-d.width/2]} rotation={[Math.PI/2,0,0]} castShadow receiveShadow>{plastic('printed-case-lid','#8f75b6')}</mesh>)}</group>
  {tag('printed-case-gauge',<mesh geometry={gauge} position={gaugeAt} quaternion={gaugeRotation} castShadow receiveShadow>{plastic('printed-case-gauge','#927fa7')}</mesh>)}
  {caseSupportPositions.map(p=>tag(p.id,<group position={p.at}>
   {box([0,.2,0],[6,.4,6],selected===p.id?'#c4a2ff':'#d2bfad')}
   <mesh position={[0,.7,0]} castShadow><cylinderGeometry args={[3,3,.6,32]}/><meshStandardMaterial color={selected===p.id?'#c4a2ff':'#e5e1da'}/></mesh>
   <mesh position={[0,3.3,0]} castShadow><cylinderGeometry args={[1.6,1.9,4.6,32]}/><meshStandardMaterial color={selected===p.id?'#c4a2ff':'#e5e1da'}/></mesh>
   <mesh position={[0,5.8,0]}><cylinderGeometry args={[2.5,2.5,.4,32]}/><meshStandardMaterial color={selected===p.id?'#c4a2ff':'#e5e1da'}/></mesh>
   {split.map((angle,i)=><group key={i}><mesh position={[0,6.8,0]}><cylinderGeometry args={[1.35,1.35,1.6,24,1,false,angle,Math.PI-.2]}/><meshStandardMaterial color={selected===p.id?'#c4a2ff':'#e5e1da'}/></mesh><mesh position={[0,8,0]}><cylinderGeometry args={[1.05,barb,.8,24,1,false,angle,Math.PI-.2]}/><meshStandardMaterial color={selected===p.id?'#c4a2ff':'#e5e1da'}/></mesh></group>)}
  </group>))}
  <group name="printed-case-moving-uno" position={[board[0],board[1]+boardLift,board[2]]} scale={50}><Uno {...{selected,powered}} select={choose} partPrefix="printed-case-" individualHeaders flatUsbContacts cpuGlyphs/></group>
 </group>;
}
