import {useMemo,useEffect} from 'react';
import {Text} from '@react-three/drei';
import {MimicUsbBPlug,MimicUsbAPlug,MimicCableBoot} from './MimicUsbHardware';
import {Quaternion,Vector3,TubeGeometry} from 'three';
import {MimicMaterial} from './MimicWorkshopMaterials';
import {mimicCableCurve} from '../data/mimic-cable-curve';
import {mimicWires,mimicDividerX,mimicBusContact,mimicBusTerminal,mimicSupplyContact,mimicButtonContacts,mimicFlexContact,mimicBreadboardZ,mimicUsbBFace,mimicUsbRoute} from '../data/mimic-hand-electrical';
import type {MimicPoint} from '../data/mimic-hand-mechanics';
type Props={selected:string;choose:(id:string)=>void;pressed:boolean;outputEnabled?:boolean};
const highlight='#b78be8';
function Solid({at,size,color}:{at:MimicPoint;size:MimicPoint;color:string}){return <mesh position={at} castShadow receiveShadow><boxGeometry args={size}/><meshStandardMaterial color={color} roughness={.65}/></mesh>;}
function Rod({a,b,r,color,metal=0}:{a:MimicPoint;b:MimicPoint;r:number;color:string;metal?:number}){
 const [mid,q,length]=useMemo(()=>{const start=new Vector3(...a),end=new Vector3(...b),delta=end.clone().sub(start);return[start.add(end).multiplyScalar(.5),new Quaternion().setFromUnitVectors(new Vector3(0,1,0),delta.clone().normalize()),delta.length()] as const;},[...a,...b]);
 return <mesh position={mid} quaternion={q} castShadow><cylinderGeometry args={[r,r,length,12]}/><meshStandardMaterial color={color} roughness={metal?.3:.55} metalness={metal}/></mesh>;
}
function Path({points,r,color}:{points:MimicPoint[];r:number;color:string}){
 const coordinateKey=points.flat().join(',');
 const geometry=useMemo(()=>{const curve=mimicCableCurve(points,Math.max(1,r*4));return new TubeGeometry(curve,Math.min(512,Math.max(48,Math.ceil(curve.getLength()/2))),r,10,false);},[coordinateKey,r]);
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 return <mesh geometry={geometry} castShadow><MimicMaterial surface="cable" color={color}/></mesh>;
}
function Screw({at,color}:{at:MimicPoint;color:string}){return <group position={at}><mesh><cylinderGeometry args={[2.2,2.2,1,20]}/><meshStandardMaterial color={color} metalness={.7} roughness={.35}/></mesh><Solid at={[0,.53,0]} size={[3.1,.15,.45]} color="#384252"/></group>;}
export function MimicDividerResistor({i,selected=false}:{i:number;selected?:boolean}){const x=mimicDividerX(i),c=(color:string)=>selected?highlight:color;return <group position={[0,0,mimicBreadboardZ]}><Path points={[[x,15.5,-10],[x,23,-10],[x,23,5],[x,15.5,5]]} r={.28} color={c('#b4b5b7')}/><Rod a={[x,23,-5.5]} b={[x,23,.5]} r={1.2} color={c('#bfa779')}/>{['#6e4739','#252729','#db9b50','#c7aa5f'].map((color,n)=><Rod key={n} a={[x,23,-5+n*1.4]} b={[x,23,-4.6+n*1.4]} r={1.23} color={c(color)}/>)}</group>;}
export default function MimicHandElectrical({selected,choose,pressed,outputEnabled}:Props){
 const c=(id:string,base:string)=>selected===id?highlight:base;
 const part=(id:string,children:React.ReactNode)=><group key={id} name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>{children}</group>;
 return <>
  {part('mimic-usb-cable',<>
   <MimicUsbBPlug selected={selected==='mimic-usb-cable'}/>
   <MimicCableBoot at={[-201.5,mimicUsbBFace[1],mimicUsbBFace[2]]} size={[18,10,11]} color={c('mimic-usb-cable','#403b5d')}/>
   {[0,1,2,3].map(i=><Solid key={i} at={[-207+i*2,mimicUsbBFace[1]+5.1,mimicUsbBFace[2]]} size={[.8,.4,10]} color={c('mimic-usb-cable','#665b7d')}/>)}
   <Path points={mimicUsbRoute} r={2.1} color={c('mimic-usb-cable','#514667')}/>
   <MimicCableBoot at={[-240.5,15,175]} size={[13,7,12]} color={c('mimic-usb-cable','#403b5d')}/>
   <MimicUsbAPlug selected={selected==='mimic-usb-cable'}/><Rod a={[-210.5,mimicUsbBFace[1],mimicUsbBFace[2]]} b={[-214,mimicUsbBFace[1],mimicUsbBFace[2]]} r={2.5} color={c('mimic-usb-cable','#514667')}/><Rod a={[-234,15,175]} b={[-231,15,175]} r={2.5} color={c('mimic-usb-cable','#514667')}/>
  </>)}
  {part('mimic-computer-port',<>
   <Solid at={[-277,15,175]} size={[54,20,54]} color={c('mimic-computer-port','#758191')}/>
   <Solid at={[-249.7,15,175]} size={[.5,7.5,14]} color="#202a3a"/>
   {[-1,1].map(side=><group key={side}><Solid at={[-249.3,15+side*3.6,175]} size={[1,.5,14]} color={c('mimic-computer-port','#b6bfc7')}/><Solid at={[-249.3,15,175+side*6.8]} size={[1,7.5,.5]} color={c('mimic-computer-port','#b6bfc7')}/></group>)}
   {Array.from({length:7},(_,i)=><Solid key={i} at={[-286+i*3,25.1,175]} size={[1,.3,31]} color="#455469"/>)}
  </>)}
  {part('mimic-breadboard',<group position={[0,0,mimicBreadboardZ]}>
   <Solid at={[-110,11,7.5]} size={[140,10,60]} color={c('mimic-breadboard','#e2e0d7')}/>
   <Solid at={[-110,16.1,-15]} size={[128,.2,.7]} color="#bb6676"/><Solid at={[-110,16.1,30]} size={[128,.2,.7]} color="#648bb3"/>
   {Array.from({length:51},(_,i)=>-173.02+i*2.54).flatMap(x=>[-10,5,7.54,10.08,12.62,15.16,25].map(z=><group key={x+','+z} position={[x,16.15,z]}><mesh rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.62,.9,10]}/><meshStandardMaterial color="#bab4a6"/></mesh><mesh rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.62,10]}/><meshStandardMaterial color="#343846"/></mesh></group>))}
  </group>)}
  {Array.from({length:5},(_,i)=>part('mimic-resistor-'+i,<MimicDividerResistor i={i} selected={selected==='mimic-resistor-'+i}/>))}
  {[false,true].map(positive=>{const id=positive?'mimic-positive-bus':'mimic-ground-bus';return <group key={id}>{part(id,<>
   <Solid at={[159.5,9,positive?222:205]} size={[166,8,13]} color={c(id,positive?'#93525e':'#404957')}/>
   <Solid at={[159.5,13.2,positive?222:205]} size={[153,1,5]} color={c(id,'#bba372')}/>
   {Array.from({length:6},(_,i)=>{const p=mimicBusTerminal(i,positive);return <group key={i}><Solid at={[p[0],15,p[2]]} size={[8,4,9]} color={c(id,'#bda879')}/><Screw at={[p[0],17.5,p[2]]} color={c(id,'#c8ced0')}/>{i<5&&<Solid at={[p[0]+14.5,14,p[2]]} size={[1,8,13]} color={c(id,positive?'#93525e':'#404957')}/>}</group>;})}
  </>)}</group>;})}
  {part('mimic-supply',<>
   <Solid at={[260,24,130]} size={[61,38,70]} color={c('mimic-supply','#c9d0d5')}/><Solid at={[260,24,165.5]} size={[57,33,1]} color={c('mimic-supply','#374660')}/>
   <Solid at={[248,30,166.2]} size={[24,12,.6]} color="#8fae9c"/><Text ref={t=>{if(t)t.gpuAccelerateSDF=false;}} position={[248,33.4,166.6]} font={new URL('./fonts/NotoSans-Regular.ttf',document.baseURI).href} fontSize={1.8} color="#254a36" anchorX="center" anchorY="middle">SET</Text><Text ref={t=>{if(t)t.gpuAccelerateSDF=false;}} position={[248,28.2,166.6]} font={new URL('./fonts/NotoSans-Regular.ttf',document.baseURI).href} fontSize={3.4} color="#254a36" anchorX="center" anchorY="middle">5.0 V</Text>{outputEnabled!==undefined&&<Text ref={t=>{if(t)t.gpuAccelerateSDF=false;}} position={[248,24.9,166.6]} font={new URL('./fonts/NotoSans-Regular.ttf',document.baseURI).href} fontSize={1.2} color="#254a36" anchorX="center" anchorY="middle">{outputEnabled?'OUTPUT ON':'OUTPUT OFF'}</Text>}
   {[false,true].map(positive=>{const at=mimicSupplyContact(positive);return <group key={String(positive)}><Rod a={[at[0],at[1],165.7]} b={at} r={3.5} color={positive?'#ba6169':'#303a4b'}/><Rod a={at} b={[at[0],at[1],169]} r={1.2} color="#b5b9be" metal={.7}/></group>;})}
   {Array.from({length:7},(_,i)=><Solid key={i} at={[260,43.1,105+i*4]} size={[32,.3,1.2]} color="#5c697b"/>)}
  </>)}
  {part('mimic-calibration-button',<>
   <Solid at={[-205,9,182]} size={[25,8,22]} color={c('mimic-calibration-button','#395a67')}/>
   <Solid at={[-205,14.5,182]} size={[12,3,12]} color={c('mimic-calibration-button','#303a4b')}/><Solid at={[-205,16.25,182]} size={[12,.5,12]} color={c('mimic-calibration-button','#b7bdc0')}/>
   <mesh position={[-205,pressed?18:20,182]} castShadow><cylinderGeometry args={[3.5,3.7,6,32]}/><meshStandardMaterial color={c('mimic-calibration-button','#9c6ac0')} roughness={.5}/></mesh>
   {[-1,1].flatMap(x=>[-1,1].map(z=><mesh key={x+','+z} position={[-205+x*4.6,16.65,182+z*4.6]} castShadow><cylinderGeometry args={[.6,.6,.3,12]}/><meshStandardMaterial color={c('mimic-calibration-button','#aab4bb')} metalness={.7}/></mesh>))}
   {[-1,1].map(side=><group key={side}><Path points={[[-205+side*6,14.5,185.5],[-205+side*8,14.5,185.5],[-205+side*8,14.5,188]]} r={.45} color={c('mimic-calibration-button','#b5b9be')}/><Path points={[[-205+side*6,14.5,178.5],[-205+side*7,14.5,178.5],[-205+side*7,13,176.5]]} r={.45} color={c('mimic-calibration-button','#b5b9be')}/></group>)}
  </>)}
  {mimicWires.map(w=>part(w.id,<><Path points={w.points} r={w.radius} color={c(w.id,w.color)}/>{[w.points[0],w.points.at(-1)!].filter(p=>p[1]===17||Math.abs(p[1]-19.3)<1e-8).map((p,i)=><Rod key={i} a={p} b={[p[0],p[1]===17?15.5:14,p[2]]} r={.22} color={c(w.id,'#b9bfc2')} metal={.65}/>)}</>))}
 </>;
}
