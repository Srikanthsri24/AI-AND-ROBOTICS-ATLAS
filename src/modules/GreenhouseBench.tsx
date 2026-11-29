import{memo,type ReactNode}from'react';
import{Path,Shape}from'three';
import{Text}from'@react-three/drei';
import{carMiniHole}from'../data/bluetooth-mini-breadboard';
import Uno from'./BluetoothCarUno';import Board from'./BluetoothMiniBreadboard';import Shield from'./GreenhouseEthernetShield';import Driver from'./GreenhouseDrivers';import Fan from'./GreenhouseFan';import Plumbing from'./GreenhousePlumbing';import Cabinet from'./GreenhouseCabinet';import{GreenhouseSoilProbe,GreenhouseTmp36}from'./GreenhouseSensors';
import{greenhouseBench as b,greenhouseBenchMounts,greenhouseUnoRotations}from'../data/greenhouse-bench-layout';import driver from'../data/crane-driver-layout.json';import type{GreenhouseFluid}from'../data/greenhouse-fluid';
import type{GreenhouseReceiverPose}from'../data/greenhouse-receiver-fitting';
import type{GreenhouseProbePose}from'../data/greenhouse-probe-fitting';
const boardFont=new URL('./fonts/NotoSans-Regular.ttf',document.baseURI).href;
type Props={selected:string;choose:(id:string)=>void;fluid:GreenhouseFluid;opening?:number;probeFitted?:boolean;receiverPose?:GreenhouseReceiverPose;probePose?:GreenhouseProbePose;logicPowered?:boolean;pumpOutputPress?:Readonly<Record<'positive'|'negative',number>>;fanOutputPress?:Readonly<Record<'positive'|'negative',number>>};type P=[number,number,number];
function ring(outer:number,inner:number){const s=new Shape();s.absarc(0,0,outer,0,2*Math.PI,false);const h=new Path();h.absarc(0,0,inner,0,2*Math.PI,true);s.holes.push(h);return s;}
function GreenhouseBench({selected,choose,fluid,opening=0,probeFitted=false,receiverPose,probePose,logicPowered=false,pumpOutputPress,fanOutputPress}:Props){
 const c=(id:string,color:string)=>selected===id?'#c4a2ff':color,tag=(id:string,node:ReactNode)=><group name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>{node}</group>;
 const sleeve=(id:string,p:P,height:number,outer=2.3,inner=1.5)=><mesh key={p.join(',')} position={p} rotation={[-Math.PI/2,0,0]}><extrudeGeometry args={[ring(outer,inner),{depth:height,bevelEnabled:false,curveSegments:24}]}/><meshStandardMaterial color={c(id,'#cfc7da')} roughness={.7}/></mesh>;
 return <group name="greenhouse-complete-bench">
 <Plumbing {...{selected,choose,fluid,receiverPose}}/>
 <Cabinet {...{selected,choose,opening}}/>
 <group name="greenhouse-uno-placement" position={[...b.uno]} scale={50}><Uno selected={selected} select={choose} powered={logicPowered} partPrefix="greenhouse-" programmingRotations={greenhouseUnoRotations} individualHeaders flatUsbContacts stackingSockets/></group>
 <group name="greenhouse-shield-placement" position={[...b.shield]}><Shield {...{selected,choose}} powered={logicPowered}/></group>
 {tag('greenhouse-stack-supports',<>{greenhouseBenchMounts.flatMap(m=>[sleeve('greenhouse-stack-supports',[m.x,15,m.z],14.2),sleeve('greenhouse-stack-supports',[m.x,30.8,m.z],12.8)])}</>)}
 {greenhouseBenchMounts.map(m=><group key={m.id}>{tag(m.id,<><mesh position={[m.x,38.7,m.z]}><cylinderGeometry args={[1.4,1.4,14,20]}/><meshStandardMaterial color={c(m.id,'#b7b6c2')} metalness={.8} roughness={.3}/></mesh>{sleeve(m.id,[m.x,45.2,m.z],.5,2.7,1.45)}<mesh position={[m.x,46.3,m.z]}><cylinderGeometry args={[2.5,2.5,1.2,6]}/><meshStandardMaterial color={c(m.id,'#a8a6b5')} metalness={.8} roughness={.3}/></mesh></>)}</group>)}
 <group position={[...b.pumpDriver]}><Driver {...{selected,choose}} channel="pump" outputPress={pumpOutputPress}/></group><group position={[...b.fanDriver]}><Driver {...{selected,choose}} channel="fan" outputPress={fanOutputPress}/></group>
 {tag('greenhouse-driver-supports',<>{[b.pumpDriver,b.fanDriver].flatMap(pos=>driver.holes.filter(h=>h.drill===2.5).map(h=><group key={pos[0]+':'+h.y}>{sleeve('greenhouse-driver-supports',[pos[0]+h.x,15,pos[2]-h.y],10,2.1,1.05)}<mesh position={[pos[0]+h.x,24,pos[2]-h.y]}><cylinderGeometry args={[1,1,7.2,20]}/><meshStandardMaterial color={c('greenhouse-driver-supports','#b2b2bd')} metalness={.8}/></mesh><mesh position={[pos[0]+h.x,27.2,pos[2]-h.y]}><cylinderGeometry args={[1.8,1.8,1.2,6]}/><meshStandardMaterial color={c('greenhouse-driver-supports','#b2b2bd')} metalness={.8}/></mesh></group>))}</>)}
 {tag('greenhouse-breadboard',<group position={[...b.breadboard]} scale={50}><Board selected={selected==='greenhouse-breadboard'} flatBase supplyLabel="" returnLabel=""/>{/* Workshop coordinate legend; each numbered column contains two separate five-hole clips. */}
 {Array.from({length:17},(_,i)=><Text key={'column'+i} name={'greenhouse-board-column-'+(i+1)} position={[(i-8)*.0508,.2015,-.325]} rotation={[-Math.PI/2,0,0]} font={boardFont} fontSize={.020} color="#34334b">{i+1}</Text>)}
 {Array.from({length:10},(_,i)=>{const p=carMiniHole(0,i<5?-1:1,i%5);return <Text key={'row'+i} name={'greenhouse-board-row-'+String.fromCharCode(65+i)} position={[i<5?.455:-.455,.2015,p[2]]} rotation={[-Math.PI/2,0,0]} font={boardFont} fontSize={.020} color="#34334b">{String.fromCharCode(65+i)}</Text>;})}</group>)}
 <group name="greenhouse-fan-placement" position={[...b.fan]}><Fan {...{selected,choose}}/></group>
 {(probeFitted||probePose)&&<group name="greenhouse-probe-placement" position={[...(probePose?.position??b.probe)]} rotation={probePose?[...probePose.rotation]:undefined}><GreenhouseSoilProbe {...{selected,choose}}/></group>}
 <group name="greenhouse-temperature-placement" position={[...b.temperature]}><GreenhouseTmp36 {...{selected,choose}}/></group>
 </group>;
}

export default memo(GreenhouseBench);
