import {useMemo,useRef,type ReactNode} from 'react';
import {Shape,Path,type Group} from 'three';
import {useFrame,type ThreeEvent} from '@react-three/fiber';
import Uno from './SoapDispenserUno';
import Driver from './TapMotorDriver';
import {refillShelf as s,refillUno,refillDriver,refillBoardMounts as mounts} from '../data/tank-refill-electronics';
import {refillMotorPlacement} from '../data/tank-refill-assembly';
export default function RefillDryElectronics({selected,choose,logicPowered=false,motorPowered=false,driverSignal=false}:{selected:string;choose:(id:string)=>void;logicPowered?:boolean;motorPowered?:boolean;driverSignal?:boolean}){
 const driver=useRef<Group>(null);useFrame(()=>{const bench=driver.current?.parent;if(!bench||!driver.current)return;for(const name of['positive','negative']){const p=refillMotorPlacement(bench.userData.foundationCursor??0,'refill-motor-'+name,!!bench.userData.foundationActive),spring=driver.current.getObjectByName('refill-driver-'+name+'-spring')?.children[0],lever=driver.current.getObjectByName('refill-driver-'+name+'-lever')?.children[0];if(spring)spring.position.y=4.45+p.release;if(lever)lever.position.y=6.45-.5*p.release;}},-.45);
 const ring=(outer:number,inner:number)=>{const shape=new Shape();shape.absarc(0,0,outer,0,Math.PI*2,false);const h=new Path();h.absarc(0,0,inner,0,Math.PI*2,true);shape.holes.push(h);return shape;};
 const shapes=useMemo(()=>{const plate=new Shape();plate.moveTo(-s.width/2,-s.depth/2);plate.lineTo(s.width/2,-s.depth/2);plate.lineTo(s.width/2,s.depth/2);plate.lineTo(-s.width/2,s.depth/2);plate.closePath();for(const m of mounts){const h=new Path();h.absarc(m.x-s.x,s.z-m.z,1.25,0,Math.PI*2,true);plate.holes.push(h);}const nut=new Shape();for(let i=0;i<6;i++){const a=i*Math.PI/3;i?nut.lineTo(2.31*Math.cos(a),2.31*Math.sin(a)):nut.moveTo(2.31,0);}nut.closePath();const hole=new Path();hole.absarc(0,0,1.05,0,Math.PI*2,true);nut.holes.push(hole);return{plate,spacer:ring(2.1,1.25),washer:ring(2.4,1.05),nut};},[]);
 const mat=(id:string,c:string,metalness=0)=><meshStandardMaterial color={selected===id?'#c4a2ff':c} metalness={metalness} roughness={metalness?.3:.6}/>;
 const part=(id:string,node:ReactNode)=><group key={id} name={id} userData={{partId:id}} onClick={(e:ThreeEvent<MouseEvent>)=>{e.stopPropagation();choose(id);}}>{node}</group>;
 const pierced=(id:string,name:string,shape:Shape,x:number,y:number,z:number,depth:number,color:string,metal=0)=><mesh castShadow receiveShadow name={name} position={[x,y,z]} rotation={[-Math.PI/2,0,0]}><extrudeGeometry args={[shape,{depth,bevelEnabled:false,curveSegments:32}]}/>{mat(id,color,metal)}</mesh>;
 return <>
 {part('refill-dry-shelf',pierced('refill-dry-shelf','refill-dry-shelf-plate',shapes.plate,s.x,88,s.z,4,'#c8c2d2',.4))}
 {part('refill-dry-posts',<>{[-85,85].flatMap(x=>[-135,-75].map(z=><mesh castShadow key={x+':'+z} position={[x,44,z]}><cylinderGeometry args={[3.5,3.5,88,24]}/>{mat('refill-dry-posts','#8e759f')}</mesh>))}</>)}
 <group name="refill-uno-assembly" position={[...refillUno]} scale={50}><Uno selected={selected} select={choose} powered={logicPowered} partPrefix="refill-"/></group>
 <group ref={driver} name="refill-driver-assembly" position={[...refillDriver]}><Driver selected={selected} choose={choose} powered={motorPowered} signal={driverSignal} partPrefix="refill-"/></group>
 {mounts.flatMap(m=>{const spacer=m.id+'-spacer',screw=m.id+'-screw',nut=m.id+'-nut';return[
 part(spacer,pierced(spacer,spacer+'-body',shapes.spacer,m.x,92,m.z,6,'#e5decd')),
 part(screw,<>{pierced(screw,screw+'-washer',shapes.washer,m.x,99.6,m.z,.4,'#aeb9c0',.8)}<mesh castShadow name={screw+'-shank'} position={[m.x,92.85,m.z]}><cylinderGeometry args={[1,1,14.3,24]}/>{mat(screw,'#aeb9c0',.8)}</mesh><mesh castShadow name={screw+'-head'} position={[m.x,100.8,m.z]}><cylinderGeometry args={[2.2,2.2,1.6,32]}/>{mat(screw,'#aeb9c0',.8)}</mesh><mesh position={[m.x,101.61,m.z]}><boxGeometry args={[2.6,.02,.5]}/>{mat(screw,'#465362')}</mesh></>),
 part(nut,pierced(nut,nut+'-body',shapes.nut,m.x,86.4,m.z,1.6,'#aeb9c0',.8)),
 ];})}
 </>;
}
