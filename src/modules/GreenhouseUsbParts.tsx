import {memo,useMemo,useRef,type ReactNode,type RefObject} from 'react';
import {useFrame,type ThreeEvent} from '@react-three/fiber';
import {Text} from '@react-three/drei';
import {Shape,Path,Group,type Mesh,type TubeGeometry} from 'three';
import {rewriteCubeSatTube} from './cubesat-tube-motion';
import {greenhouseUsbPose,greenhouseUsbCurve,type GreenhouseUsbMotion} from '../data/greenhouse-usb';
import type {GreenhousePoint as P} from '../data/greenhouse-plumbing';
const font=new URL('./fonts/NotoSans-Regular.ttf',document.baseURI).href;
function rect(w:number,h:number){const s=new Shape();s.moveTo(-w/2,-h/2);s.lineTo(w/2,-h/2);s.lineTo(w/2,h/2);s.lineTo(-w/2,h/2);s.closePath();return s;}
function hole(s:Shape,x:number,y:number,w:number,h:number){const p=new Path();p.moveTo(x-w/2,y-h/2);p.lineTo(x-w/2,y+h/2);p.lineTo(x+w/2,y+h/2);p.lineTo(x+w/2,y-h/2);p.closePath();s.holes.push(p);}
function ring(w:number,h:number){const s=rect(w,h);hole(s,0,0,w-.7,h-.7);return s;}
type Props={selected:string;choose:(id:string)=>void;powered:boolean;rows?:readonly string[];heading?:string;statusLabel?:string;idleMessage?:string;cableVisible?:boolean;motion?:RefObject<GreenhouseUsbMotion>;plugWidth?:number;plugHeight?:number;poseOverride?:RefObject<ReturnType<typeof greenhouseUsbPose>&{key:string}>};
function GreenhouseUsbParts({selected,choose,powered,rows=[],motion,heading="Greenhouse · Serial Monitor",statusLabel,idleMessage="Connect USB after wiring.",cableVisible=true,plugWidth=13,plugHeight=11,poseOverride}:Props){
 const shapes=useMemo(()=>{const side=rect(65,15);hole(side,-10,-2,13,5.6);const front=rect(108,14);hole(front,-20,.1,16,13.6);const b=new Shape();b.moveTo(-4.9,-4.4);b.lineTo(4.9,-4.4);b.lineTo(4.9,3);b.lineTo(3.5,4.4);b.lineTo(-3.5,4.4);b.lineTo(-4.9,3);b.closePath();const h=new Path();h.moveTo(-4.55,-4.05);h.lineTo(-4.55,2.86);h.lineTo(-3.36,4.05);h.lineTo(3.36,4.05);h.lineTo(4.55,2.86);h.lineTo(4.55,-4.05);h.closePath();b.holes.push(h);return{side,front,b,a:ring(11.8,4.4),port:ring(12.8,5.4)};},[]);
 const extrusionSettings=useMemo(()=>new Map([1,10].map(depth=>[depth,{depth,bevelEnabled:false,curveSegments:24} as const])),[]);
 const root=useRef<Group>(null),last=useRef('');
 const pose=useMemo(()=>greenhouseUsbPose(12),[]),curve=useMemo(()=>greenhouseUsbCurve(pose.points),[pose]);
 useFrame(()=>{if(!root.current)return;const m=motion?.current??{unoWithdrawal:powered?0:12,hostWithdrawal:0},custom=poseOverride?.current,key=custom?.key??(m.unoWithdrawal+'/'+m.hostWithdrawal);if(last.current===key)return;const p=custom??greenhouseUsbPose(m.unoWithdrawal,m.hostWithdrawal);root.current.getObjectByName('greenhouse-usb-b-body')!.position.set(...p.uno);root.current.getObjectByName('greenhouse-usb-a-body')!.position.set(...p.host);rewriteCubeSatTube((root.current.getObjectByName('greenhouse-usb-cable-tube') as Mesh<TubeGeometry>).geometry,greenhouseUsbCurve(p.points));last.current=key;},-2);
 const c=(id:string,color:string)=>selected===id?'#c4a2ff':color;
 const mat=(id:string,color:string,metal=0)=><meshStandardMaterial color={c(id,color)} metalness={metal} roughness={metal?.33:.6}/>;
 const box=(id:string,p:P,size:P,color:string,metal=0)=><mesh key={id+p.join(',')} position={p} castShadow><boxGeometry args={[...size]}/>{mat(id,color,metal)}</mesh>;
 const extrude=(id:string,s:Shape,p:P,depth:number)=><mesh position={p} rotation={[0,Math.PI/2,0]} castShadow><extrudeGeometry args={[s,extrusionSettings.get(depth)!]}/>{mat(id,'#bac4d0',.8)}</mesh>;
 const owner=(id:string,node:ReactNode)=><group name={id} userData={{partId:id}} key={id} onClick={(e:ThreeEvent<MouseEvent>)=>{e.stopPropagation();choose(id);}}>{node}</group>;
 return <group ref={root} name="greenhouse-usb-hardware">
 {owner('greenhouse-host-platform',box('greenhouse-host-platform',[-375,7.5,-80],[190,15,230],'#b69b78'))}
 <group position={[-160,5,-100]}>
 {owner('greenhouse-host-body',<>{box('greenhouse-host-body',[-220,10.5,-20],[110,1,65],'#556078',.5)}{box('greenhouse-host-body',[-220,25.5,-20],[110,1,65],'#8491a6',.5)}{box('greenhouse-host-body',[-274.5,18,-20],[1,14,65],'#556078',.5)}{box('greenhouse-host-body',[-220,18,-52],[108,14,1],'#556078',.5)}<mesh position={[-220,18,12]}><extrudeGeometry args={[shapes.front,{depth:1,bevelEnabled:false}]}/>{mat('greenhouse-host-body','#556078',.5)}</mesh>{extrude('greenhouse-host-body',shapes.side,[-166,18,-20],1)}</>)}
 {owner('greenhouse-host-input',<>{Array.from({length:4},(_,r)=>Array.from({length:11},(_,col)=>box('greenhouse-host-input',[-265+col*9,26.7,-42+r*7],[7,.8,5],'#28364e')))}{box('greenhouse-host-input',[-220,26.2,-1],[30,.3,17],'#64738d')}</>)}
 {owner('greenhouse-host-display',<group position={[-220,27,-52]} rotation={[-.2,0,0]}>{box('greenhouse-host-display',[0,32.5,0],[110,65,3],'#45516b',.5)}{box('greenhouse-host-screen-surface',[0,32.5,1.6],[101,56,.2],'#20213a')}<Text font={font} position={[-46,54,1.8]} fontSize={3.2} color="#d3bbff" anchorX="left">{heading}</Text><Text font={font} position={[-46,47,1.8]} fontSize={2.6} color="#e1d8f0" anchorX="left">{statusLabel??(powered?'USB connected · 115200 baud':'USB disconnected · Uno off')}</Text>{(powered?rows.slice(-5):[idleMessage]).map((row,n)=><Text key={n} font={font} position={[-46,37-n*6,1.8]} fontSize={2.4} color="#cfdbeb" anchorX="left">{row}</Text>)}</group>)}
 {owner('greenhouse-host-port',<group position={[-165,16,-10]}>{extrude('greenhouse-host-port',shapes.port,[-10,0,0],10)}{box('greenhouse-host-port',[-4.5,-1.2,0],[9,1.2,10],'#d8d0b6')}{[-3.75,-1.25,1.25,3.75].map(z=>box('greenhouse-host-port',[-3.25,-.55,z],[4.5,.1,.8],'#c6b27a',.8))}</group>)}
 </group>
 <group visible={cableVisible}>
 {owner('greenhouse-usb-cable',<mesh name="greenhouse-usb-cable-tube" castShadow><tubeGeometry args={[curve,120,1.5,12,false]}/>{mat('greenhouse-usb-cable','#35476b')}</mesh>)}
 <group name="greenhouse-usb-b-body" position={pose.uno}>
 {owner('greenhouse-usb-b-shield',extrude('greenhouse-usb-b-shield',shapes.b,[-6,0,0],10))}
 {owner('greenhouse-usb-b-grip',<>{box('greenhouse-usb-b-grip',[-12,0,0],[12,plugHeight,plugWidth],'#35476b')}<mesh position={[-21,0,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[1.8,4,6,24]}/>{mat('greenhouse-usb-b-grip','#35476b')}</mesh></>)}
 {owner('greenhouse-usb-b-contacts',<>{box('greenhouse-usb-b-contacts',[-3.5,-.5,0],[5,5.9,7.5],'#d8d0b6')}{[-3.2,2.2].map(y=>box('greenhouse-usb-b-contacts',[1.4,y,0],[4.8,.5,7.5],'#d8d0b6'))}{[-2,2].flatMap(z=>[-2.85,1.85].map(y=>box('greenhouse-usb-b-contacts',[1.5,y,z],[4.6,.2,.9],'#c6b27a',.8)))}</>)}
 </group>
 <group name="greenhouse-usb-a-body" position={pose.host}>
 {owner('greenhouse-usb-a-shield',extrude('greenhouse-usb-a-shield',shapes.a,[-4,0,0],10))}
 {owner('greenhouse-usb-a-grip',<>{box('greenhouse-usb-a-grip',[12,0,0],[12,8,14],'#35476b')}<mesh position={[21,0,0]} rotation={[0,0,-Math.PI/2]}><cylinderGeometry args={[1.8,4,6,24]}/>{mat('greenhouse-usb-a-grip','#35476b')}</mesh></>)}
 {owner('greenhouse-usb-a-contacts',<>{box('greenhouse-usb-a-contacts',[1.1,.5,0],[9.8,1.7,10],'#d8d0b6')}{[-3.75,-1.25,1.25,3.75].map(z=>box('greenhouse-usb-a-contacts',[.6,-.425,z],[8.8,.15,.8],'#c6b27a',.8))}</>)}
 </group></group></group>;
}
export default memo(GreenhouseUsbParts);
