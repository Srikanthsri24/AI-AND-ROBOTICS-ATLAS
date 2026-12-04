import type{RefObject}from'react';import type{SolarWiringPose}from'../data/solar-meter-wiring-build';
import{useEffect,useMemo,useRef,type ReactNode}from'react';
import{useFrame}from'@react-three/fiber';
import{Shape,Path,TubeGeometry,Group}from'three';
import{solarPanelCableCurve,solarPanelCordRadius,solarPanelPlugTravel,solarPanelPlugRear as rear}from'../data/solar-meter-panel-cable';
import{solarBench as B,type SolarPoint as P}from'../data/solar-meter-workbench';
import{rewriteCubeSatTube}from'./cubesat-tube-motion';
function sleeve(outer:number,inner:number){const s=new Shape();s.absarc(0,0,outer,0,Math.PI*2);const h=new Path();h.absarc(0,0,inner,0,Math.PI*2,true);s.holes.push(h);return s;}
export default function SolarMeterPanelCable({selected='',choose=()=>{},withdrawal=0,animate=false,paused=false,onMatedChange=()=>{},assemblyWiring}:{assemblyWiring?:RefObject<SolarWiringPose>;selected?:string;choose?:(id:string)=>void;withdrawal?:number;animate?:boolean;paused?:boolean;onMatedChange?:(mated:boolean)=>void}){
 const root=useRef<Group>(null),mover=useRef<Group>(null),position=useRef(withdrawal),lastMated=useRef<boolean|undefined>(undefined);
 const cord=useMemo(()=>new TubeGeometry(solarPanelCableCurve(withdrawal),180,solarPanelCordRadius,10,false),[]);useEffect(()=>()=>cord.dispose(),[cord]);
 useFrame((_,dt)=>{if(document.hidden)return;const target=assemblyWiring?.current.panelWithdrawal??withdrawal,old=position.current,step=Math.min(dt,.05)*solarPanelPlugTravel/1.2;position.current=assemblyWiring?target:paused?old:animate?old+Math.sign(target-old)*Math.min(step,Math.abs(target-old)):target;if(position.current!==old)rewriteCubeSatTube(cord,solarPanelCableCurve(position.current));if(mover.current)mover.current.position.x=rear[0]-position.current;if(root.current)root.current.userData={withdrawal:position.current,length:260,mated:position.current===0,paused};const mated=position.current===0;if(lastMated.current!==mated){lastMated.current=mated;onMatedChange(mated);}},-.1);
 const shapes=useMemo(()=>({outer:sleeve(1.75,1.5),inner:sleeve(.75,.55),separator:sleeve(1.5,.75),socket:sleeve(3.5,1.95),return:sleeve(1.85,1.75)}),[]);
 const c=(id:string,color:string)=>selected===id?'#b78be8':color,tag=(id:string,node:ReactNode)=><group name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>{node}</group>,box=(id:string,p:P,size:P,color:string)=><mesh position={[...p]} castShadow><boxGeometry args={[...size]}/><meshStandardMaterial color={c(id,color)} roughness={.6}/></mesh>,solid=(id:string,x:number,length:number,radius:number,color:string,metal=.7)=><mesh position={[x+length/2,0,0]} rotation={[0,0,Math.PI/2]} castShadow><cylinderGeometry args={[radius,radius,length,28]}/><meshStandardMaterial color={c(id,color)} metalness={metal} roughness={metal?.3:.6}/></mesh>,tube=(id:string,shape:Shape,x:number,length:number,color:string,metal=.7)=><mesh position={[x,0,0]} rotation={[0,Math.PI/2,0]} castShadow><extrudeGeometry args={[shape,{depth:length,bevelEnabled:false,curveSegments:32}]}/><meshStandardMaterial color={c(id,color)} metalness={metal} roughness={metal?.3:.6}/></mesh>;
 return<group ref={root} name="solar-panel-cord-and-adapter" userData={{withdrawal,length:260}}>
 <group name="solar-panel-cord-moving-unit">
 {tag('solar-panel-factory-cable',<mesh name="solar-panel-factory-jacket" geometry={cord} castShadow><meshStandardMaterial color={c('solar-panel-factory-cable','#b84f51')} roughness={.55}/></mesh>)}
 <group ref={mover} name="solar-panel-plug-mover" position={[rear[0],rear[1],rear[2]]}>
 {tag('solar-panel-male-body',<>{solid('solar-panel-male-body',0,8,3,'#3a3c44',0)}{[0,1,2].map(i=><group key={i}>{solid('solar-panel-male-body',i*.9, .45,3.15,'#33363c',0)}</group>)}</>)}
 {tag('solar-panel-outer-contact',tube('solar-panel-outer-contact',shapes.outer,8,10,'#b9c0c3'))}
 {tag('solar-panel-inner-contact',tube('solar-panel-inner-contact',shapes.inner,8,9.8,'#bca26a'))}
 {tag('solar-panel-plug-insulator',tube('solar-panel-plug-insulator',shapes.separator,8,10.01,'#ddd7c7',0))}
 </group>
 </group>
 <group name="solar-panel-adapter-unit">
 <group name="solar-panel-adapter" position={[...B.adapter]}>
 {tag('solar-panel-socket-body',<>{tube('solar-panel-socket-body',shapes.socket,8,16,'#303641',0)}{solid('solar-panel-socket-body',22,2,3.5,'#303641',0)}</>)}
 {tag('solar-panel-socket-return',tube('solar-panel-socket-return',shapes.return,10,7,'#b8a66e'))}
 {tag('solar-panel-socket-positive',solid('solar-panel-socket-positive',9,13,.55,'#c4ad72'))}
 </group>
 {tag('solar-panel-adapter-base',<>{box('solar-panel-adapter-base',[16,2.5,B.adapter[2]],[30,5,14],'#665a7b')}{[17,21].map(x=><group key={x}>{box('solar-panel-adapter-base',[x,5.75,B.adapter[2]],[2,1.5,3],'#393b45')}</group>)}</>)}
 </group>
 </group>;
}
