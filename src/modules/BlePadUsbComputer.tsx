import{useEffect,useMemo,useRef,type ReactNode}from'react';
import{useFrame,type ThreeEvent}from'@react-three/fiber';
import{Group,Path,Shape,TubeGeometry}from'three';
import{Text}from'@react-three/drei';
import{blePadUsbCurve,blePadUsbHostAt}from'../data/ble-pad-usb';
import{rewriteCubeSatTube}from'./cubesat-tube-motion';
const extrusion={depth:1.5,bevelEnabled:false,curveSegments:8};
export default function BlePadUsbComputer({selected,choose,micro,host}:{selected:string;choose:(id:string,e?:ThreeEvent<MouseEvent>)=>void;micro:{current:number};host:{current:number}}){
 const mover=useRef<Group>(null),last=useRef(''),cord=useMemo(()=>new TubeGeometry(blePadUsbCurve(micro.current,host.current),440,1.2,12,false),[]);useEffect(()=>()=>cord.dispose(),[cord]);
 useFrame(()=>{const key=micro.current+'/'+host.current;if(key===last.current)return;if(mover.current)mover.current.position.z=host.current;rewriteCubeSatTube(cord,blePadUsbCurve(micro.current,host.current));last.current=key;},-.3);
 const front=useMemo(()=>{const s=new Shape();s.moveTo(-65,-20);s.lineTo(65,-20);s.lineTo(65,6);s.lineTo(-65,6);s.closePath();const h=new Path();h.moveTo(-7.1,-3.3);h.lineTo(-7.1,3.3);h.lineTo(7.1,3.3);h.lineTo(7.1,-3.3);h.closePath();s.holes.push(h);return s;},[]);
 const tag=(suffix:string,node:ReactNode)=>{const id='bp-usb-'+suffix;return<group key={id} name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id,e);}}>{node}</group>;};
 const box=(suffix:string,name:string,p:[number,number,number],size:[number,number,number],c:string,metalness=0)=><mesh key={name} name={name} position={p} castShadow><boxGeometry args={size}/><meshStandardMaterial color={selected==='bp-usb-'+suffix?'#bd95f4':c} metalness={metalness} roughness={metalness?.3:.6}/></mesh>;
 return<group name="bp-usb-computer-and-cord">
 {tag('cord',<mesh name="bp-usb-cord-solid" geometry={cord} castShadow><meshStandardMaterial color={selected==='bp-usb-cord'?'#bd95f4':'#604d91'} roughness={.55}/></mesh>)}
 <group position={[...blePadUsbHostAt]}>
 {tag('host-case',<><mesh position={[0,0,-1.5]}><extrudeGeometry args={[front,extrusion]}/><meshStandardMaterial color={selected==='bp-usb-host-case'?'#bd95f4':'#596477'} roughness={.5}/></mesh>{box('host-case','bp-usb-computer-bottom',[0,-19.25,-33],[130,1.5,65],'#596477')}{box('host-case','bp-usb-computer-top',[0,5.25,-33],[130,1.5,65],'#596477')}{[-1,1].map(side=>box('host-case','bp-usb-computer-side-'+side,[side*64.25,-7,-33],[1.5,26,65],'#596477'))}{box('host-case','bp-usb-computer-back',[0,-7,-65],[130,26,1.5],'#596477')}</>)}
 {tag('host-screen',<>{box('host-screen','bp-usb-screen-frame',[0,36,-62],[130,62,3],'#34304c')}{box('host-screen','bp-usb-screen-glass',[0,36,-60.4],[118,51,.2],'#59418c')}<Text raycast={()=>{}} position={[0,40,-60.2]} fontSize={6} color="#f5efff">ATLAS · PROGRAM</Text><Text raycast={()=>{}} position={[0,28,-60.2]} fontSize={3.5} color="#e7d7ff">ESP32 · USB DATA</Text></>)}
 {tag('host-keys',<>{[0,1,2].flatMap(row=>Array.from({length:12},(_,i)=>box('host-keys',`bp-usb-key-${row}-${i}`,[(i-5.5)*8.5,6.5,-16-row*10],[7,1.5,7],'#363549')))}</>)}
 {tag('host-shield',<>{[-1,1].map(side=>box('host-shield','bp-usb-host-side-'+side,[side*6.55,0,-7],[.7,6.4,14],'#b8c0ca',.8))}{[-1,1].map(side=>box('host-shield','bp-usb-host-plate-'+side,[0,side*2.8,-7],[12.4,.8,14],'#b8c0ca',.8))}</>)}
 {tag('host-tongue',box('host-tongue','bp-usb-host-tongue-solid',[0,.8,-6],[10.5,1.2,12],'#ded7c7'))}
 {[-3.5,-1,1,3.5].map((x,i)=>tag('host-contact-'+i,box('host-contact-'+i,'bp-usb-host-finger-'+i,[x,.125,-6],[.8,.15,8],'#c8ad69',.8)))}
 <group ref={mover} name="bp-usb-a-mover" position={[0,0,host.current]}>
 {tag('a-shield',<>{[-1,1].map(side=>box('a-shield','bp-usb-a-side-'+side,[side*5.875,0,-5],[.25,4.4,12],'#b8c0ca',.8))}{[-1,1].map(side=>box('a-shield','bp-usb-a-plate-'+side,[0,side*2.075,-5],[11.5,.25,12],'#b8c0ca',.8))}</>)}
 {tag('a-carrier',box('a-carrier','bp-usb-a-carrier-solid',[0,-.6,-5],[10.5,1.05,9],'#ded7c7'))}
 {tag('a-grip',box('a-grip','bp-usb-a-grip-solid',[0,0,7.5],[15,8,13],'#604d91'))}
 {tag('a-relief',<mesh name="bp-usb-a-relief-solid" position={[0,0,17]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[1.5,3.5,6,32]}/><meshStandardMaterial color={selected==='bp-usb-a-relief'?'#bd95f4':'#604d91'} roughness={.55}/></mesh>)}
 {[-3.5,-1,1,3.5].map((x,i)=>tag('a-contact-'+i,box('a-contact-'+i,'bp-usb-a-finger-'+i,[x,0,-5],[.8,.15,7],'#c8ad69',.8)))}
 </group></group></group>;
}
