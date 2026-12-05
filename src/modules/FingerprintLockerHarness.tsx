import {memo,useMemo,useEffect,useRef,type RefObject,type ReactNode} from 'react';
import {useFrame} from '@react-three/fiber';
import {lockerFactoryThread,lockerFactoryLayout,type LockerFactoryMotions} from '../data/fingerprint-locker-factory-thread';
import {lockerReaderCurve} from '../data/fingerprint-locker-reader-motion';
import {rewriteCubeSatTube} from './cubesat-tube-motion';
import {Shape,Path,TubeGeometry,Vector3,type Group} from 'three';
import {lockerContactHolder,lockerFeedthroughs,lockerFactoryWires,lockerFactoryCurve} from '../data/fingerprint-locker-harness';
function rectangle(w:number,h:number){const s=new Shape();s.moveTo(-w/2,-h/2);s.lineTo(w/2,-h/2);s.lineTo(w/2,h/2);s.lineTo(-w/2,h/2);s.closePath();return s;}
function hole(s:Shape,x:number,y:number,w:number,h:number){const p=new Path();p.moveTo(x-w/2,y-h/2);p.lineTo(x-w/2,y+h/2);p.lineTo(x+w/2,y+h/2);p.lineTo(x+w/2,y-h/2);p.closePath();s.holes.push(p);}
function ring(outer:number,inner:number){const s=new Shape();s.absarc(0,0,outer,0,Math.PI*2);const p=new Path();p.absarc(0,0,inner,0,Math.PI*2,true);s.holes.push(p);return s;}
function FingerprintLockerHarness({selected,choose,readerMotion,factoryMotions}:{selected:string;choose:(id:string)=>void;readerMotion?:RefObject<number>;factoryMotions?:RefObject<LockerFactoryMotions>}){
 const root=useRef<Group>(null),last=useRef(NaN),factoryLast=useRef(new Map<string,string>());
 const curves=useMemo(()=>lockerFactoryWires.map(w=>new TubeGeometry(lockerFactoryCurve(w.id),factoryMotions&&w.family!=='reader'?640:260,.5,10,false)),[]);useEffect(()=>()=>curves.forEach(g=>g.dispose()),[curves]);

 useFrame(()=>{if(!root.current)return;if(readerMotion&&last.current!==readerMotion.current){const withdrawal=readerMotion.current;if(!Number.isFinite(withdrawal)||withdrawal<0||withdrawal>12)throw new RangeError('Reader plug travel is 0–12 mm');for(let i=0;i<4;i++){rewriteCubeSatTube(curves[i],lockerReaderCurve('reader-'+i,withdrawal));const source=root.current.getObjectByName('locker-factory-wire-reader-'+i+'-source');if(source)source.position.z=-withdrawal;}const plug=root.current.getObjectByName('locker-reader-plug');if(plug)plug.position.z=-withdrawal;root.current.userData.readerWithdrawal=withdrawal;last.current=withdrawal;}
 if(factoryMotions)for(const [id,motion] of Object.entries(factoryMotions.current)){if(!motion)continue;const key=motion.phase+'/'+motion.progress;if(factoryLast.current.get(id)===key)continue;const index=lockerFactoryWires.findIndex(w=>w.id===id),pose=motion.phase==='thread'?lockerFactoryThread(id as keyof LockerFactoryMotions,motion.progress):lockerFactoryLayout(id as keyof LockerFactoryMotions,motion.progress);rewriteCubeSatTube(curves[index],pose.curve);const end=root.current.getObjectByName('locker-factory-wire-'+id+'-end')?.children[0];if(end){end.position.copy(pose.root);end.quaternion.setFromUnitVectors(new Vector3(0,0,1),pose.axis);}root.current.userData[id]={phase:motion.phase,progress:motion.progress,length:pose.curve.getLength(),root:pose.root.toArray(),axis:pose.axis.toArray()};factoryLast.current.set(id,key);}
 },-.06);

 const shapes=useMemo(()=>{const boot=rectangle(2.3,2.54);hole(boot,0,0,lockerContactHolder.bootChannel,lockerContactHolder.bootChannel);const socket=rectangle(1.1,1.1);hole(socket,0,0,.64,.64);const receptacle=(count:number)=>{const s=rectangle(count*2.54,2.54);for(let i=0;i<count;i++)hole(s,(i-(count-1)/2)*2.54,0,1.3,1.3);return s;};const plug=rectangle(10.16,2.54);for(let i=0;i<4;i++)hole(plug,(i-1.5)*2.54,0,.66,.66);return{boot,socket,reader:receptacle(4),servo:receptacle(3),plug};},[]);
 const mat=(id:string,c:string,metal=0)=>({color:selected===id?'#b78be8':c,metalness:metal,roughness:metal?.3:.62}),tag=(id:string,node:ReactNode)=><group name={id} key={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>{node}</group>;
 return <group ref={root} name="locker-factory-harnesses">
 {tag('locker-contact-carrier',<group name="locker-contact-terminal-holder" position={[138.27,0,100]}><group name="locker-contact-carrier-plate">{lockerContactHolder.bars.map((b,i)=><mesh key={i} name={'locker-contact-carrier-bar-'+i} position={[b.x,3,0]} castShadow><boxGeometry args={[b.width,2,7]}/><meshStandardMaterial {...mat('locker-contact-carrier','#8f78ad')}/></mesh>)}</group>{lockerContactHolder.bridgeZ.map(z=><group key={z}><mesh name={'locker-contact-carrier-bridge-'+z} position={[0,.25,z]}><boxGeometry args={[lockerContactHolder.bridgeWidth,.5,1]}/><meshStandardMaterial {...mat('locker-contact-carrier','#74617e')}/></mesh><mesh name={'locker-contact-carrier-middle-post-'+z} position={[0,1.25,z]}><cylinderGeometry args={[.35,.35,1.5,20]}/><meshStandardMaterial {...mat('locker-contact-carrier','#74617e')}/></mesh></group>)}{[-4.5,4.5].flatMap(x=>[-2.5,2.5].map(z=><mesh key={x+':'+z} name={'locker-contact-holder-foot-'+x+'-'+z} position={[x,1,z]}><cylinderGeometry args={[.7,.7,2,20]}/><meshStandardMaterial {...mat('locker-contact-carrier','#74617e')}/></mesh>))}</group>)}
 {lockerFeedthroughs.map(g=>tag(g.id,<group position={[108.5,g.y,g.z]} rotation={[0,Math.PI/2,0]}>
 <mesh name={g.id+'-liner'} position={[0,0,-1.5]}><extrudeGeometry args={[ring(g.r-.05,g.inner),{depth:3,bevelEnabled:false,curveSegments:40}]}/><meshStandardMaterial {...mat(g.id,'#51465f')}/></mesh>
 {[-1,1].map(side=><mesh key={side} name={g.id+'-flange-'+side} position={[0,0,side<0?-2:1.5]}><extrudeGeometry args={[ring(g.r+.7,g.inner),{depth:.5,bevelEnabled:false,curveSegments:40}]}/><meshStandardMaterial {...mat(g.id,'#51465f')}/></mesh>)}
 </group>))}
 {tag('locker-reader-plug',<mesh name="locker-reader-plug-body" position={[170,23.3,121]}><extrudeGeometry args={[shapes.plug,{depth:5,bevelEnabled:false}]}/><meshStandardMaterial {...mat('locker-reader-plug','#41414d')}/></mesh>)}
 {(['reader','servo'] as const).map(family=>{const reader=family==='reader',id='locker-'+family+'-receptacle';return tag(id,<mesh name={id+'-body'} position={[reader?153.81:150,1.27,reader?97:45]}><extrudeGeometry args={[shapes[family],{depth:10,bevelEnabled:false}]}/><meshStandardMaterial {...mat(id,'#41414d')}/></mesh>);})}
 {lockerFactoryWires.map((w,i)=>{const id='locker-factory-wire-'+w.id,from=id+'-source',end=id+'-end';return <group key={w.id} name={id+'-assembly'}>
 {tag(id,<mesh name={id+'-jacket'} geometry={curves[i]} castShadow><meshStandardMaterial {...mat(id,w.color)}/></mesh>)}
 {tag(from,w.family==='reader'?<mesh name={from+'-pin'} position={[w.from[0],w.from[1],127]}><boxGeometry args={[.64,.64,6]}/><meshStandardMaterial {...mat(from,'#b7a77d',.8)}/></mesh>:<group><mesh name={from+'-joint'} position={[...w.from]}><sphereGeometry args={[.54,20,12]}/><meshStandardMaterial {...mat(from,'#b7bab5',.7)}/></mesh>{w.family==='servo'&&<mesh name={from+'-relief'} position={[w.from[0],w.from[1],w.from[2]-2]}><extrudeGeometry args={[ring(.58,.5),{depth:2,bevelEnabled:false,curveSegments:24}]}/><meshStandardMaterial {...mat(from,w.color)}/></mesh>}{w.family==='contact'&&<mesh name={from+'-sleeve'} position={[w.from[0],w.from[1],w.from[2]]} rotation={[-Math.PI/2,0,0]}><extrudeGeometry args={[ring(.65,.25),{depth:8,bevelEnabled:false,curveSegments:24}]}/><meshStandardMaterial {...mat(from,'#e5e1d6')}/></mesh>}</group>)}
 {tag(end,w.family==='contact'?<group position={[...w.to]} rotation={[-Math.PI/2,0,0]}>
 <mesh name={end+'-boot'}><extrudeGeometry args={[shapes.boot,{depth:5,bevelEnabled:false}]}/><meshStandardMaterial {...mat(end,'#41414d')}/></mesh>
 <mesh name={end+'-pin'} position={[0,0,6]}><boxGeometry args={[.64,.64,6]}/><meshStandardMaterial {...mat(end,'#b7a77d',.8)}/></mesh>
 <mesh name={end+'-crimp'} position={[0,0,1.5]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.3,.3,3,16]}/><meshStandardMaterial {...mat(end,'#b7a77d',.8)}/></mesh>
 </group>:<group position={[...w.to]}>
 <mesh name={end+'-socket'} position={[0,0,3]}><extrudeGeometry args={[shapes.socket,{depth:5,bevelEnabled:false}]}/><meshStandardMaterial {...mat(end,'#b7a77d',.8)}/></mesh>
 {[-1,1].map(side=><mesh key={side} name={end+'-leaf-'+side} position={[side*.29,0,6]}><boxGeometry args={[.08,.5,2]}/><meshStandardMaterial {...mat(end,'#b7a77d',.8)}/></mesh>)}
 <mesh name={end+'-crimp'} position={[0,0,1.5]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.3,.3,3,16]}/><meshStandardMaterial {...mat(end,'#b7a77d',.8)}/></mesh>
 </group>)}
 </group>;})}
 </group>;
}
export default memo(FingerprintLockerHarness);
