import{useMemo,type ReactNode}from'react';import type{ThreeEvent}from'@react-three/fiber';import{Text}from'@react-three/drei';import{Path,Shape}from'three';
import{roomDialOrigin,roomDialSpec as S,roomDialAngle,roomDialScaleAngle,roomDialAnnulus,roomDialDProfile,roomDialPanel}from'../data/room-target-dial';
const font=new URL('./fonts/NotoSans-Regular.ttf',document.baseURI).href;
export default function RoomTargetDial({adc=512,selected='',choose=()=>{}}:{adc?:number;selected?:string;choose?:(id:string,e?:ThreeEvent<MouseEvent>)=>void}){
 const shapes=useMemo(()=>{const socket=new Shape();socket.absarc(0,0,9,0,Math.PI*2,false);const points=roomDialDProfile(S.socketRadius,S.socketFlat).getPoints(96).reverse(),hole=new Path();points.forEach((p,i)=>i?hole.lineTo(p.x,p.y):hole.moveTo(p.x,p.y));hole.closePath();socket.holes.push(hole);const nut=new Shape();for(let i=0;i<6;i++){const a=i*Math.PI/3;i?nut.lineTo(5.8*Math.cos(a),5.8*Math.sin(a)):nut.moveTo(5.8,0);}nut.closePath();const bore=new Path();bore.absarc(0,0,3.5,0,Math.PI*2,true);nut.holes.push(bore);const lug=new Shape();lug.moveTo(-1.5,-2.5);lug.lineTo(1.5,-2.5);lug.lineTo(1.5,2.5);lug.lineTo(-1.5,2.5);lug.closePath();const eye=new Path();eye.absarc(0,0,.7,0,Math.PI*2,true);lug.holes.push(eye);return{panel:roomDialPanel(),can:roomDialAnnulus(8,7.4),flange:roomDialAnnulus(8.4,3.5),bushing:roomDialAnnulus(3.5,3.1),washer:roomDialAnnulus(6.5,3.6),nut,shaft:roomDialDProfile(3,2.2),socket,lug};},[]),angle=roomDialAngle(adc);
 const mat=(id:string,color:string,metal=0)=>({color:selected===id?'#b78be8':color,roughness:metal?.3:.62,metalness:metal}),part=(id:string,node:ReactNode)=><group name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id,e);}}>{node}</group>;
 const box=(id:string,p:[number,number,number],size:[number,number,number],color:string,metal=0)=><mesh position={p} castShadow receiveShadow><boxGeometry args={size}/><meshStandardMaterial {...mat(id,color,metal)}/></mesh>;
 const solid=(id:string,name:string,shape:Shape,z:number,depth:number,color:string,metal=0)=><mesh name={name} position={[0,0,z]} castShadow><extrudeGeometry args={[shape,{depth,bevelEnabled:false,curveSegments:64}]}/><meshStandardMaterial {...mat(id,color,metal)}/></mesh>;
 const cylinder=(id:string,p:[number,number,number],radius:number,length:number,color:string,metal=0)=><mesh position={p} rotation={[Math.PI/2,0,0]} castShadow><cylinderGeometry args={[radius,radius,length,64]}/><meshStandardMaterial {...mat(id,color,metal)}/></mesh>;
 return <group name="room-target-dial" position={[...roomDialOrigin]}>

 <group name="room-dial-bracket-unit">
 {part('room-dial-bracket',<>{solid('room-dial-bracket','room-dial-panel-solid',shapes.panel,0,2,'#c6c1d4')}{box('room-dial-bracket',[0,-24,0],[50,2,32],'#b7b3c8')}</>)}
 {part('room-dial-scale',<><Text raycast={()=>{}} ref={m=>{if(m)m.gpuAccelerateSDF=false;}} position={[0,-17,2.05]} font={font} fontSize={1.5} color={selected==='room-dial-scale'?'#b78be8':'#47315e'}>°C</Text>{Array.from({length:29},(_,i)=>{const a=roomDialScaleAngle(18+i*.5);return <group key={i} rotation={[0,0,a]}>{box('room-dial-scale',[14.3,0,2.025],[i%4===0?2:.9,.22,.03],'#59436d')}</group>;})}{[18,20,22,24,26,28,30,32].map(t=>{const a=roomDialScaleAngle(t);return <Text key={t} raycast={()=>{}} ref={m=>{if(m)m.gpuAccelerateSDF=false;}} position={[17*Math.cos(a),17*Math.sin(a),2.05]} font={font} fontSize={1.4} color={selected==='room-dial-scale'?'#b78be8':'#47315e'}>{t}</Text>;})}</>)}

 </group>
 <group name="room-dial-potentiometer-unit">
 {part('room-dial-can',<>{solid('room-dial-can','room-dial-can-wall',shapes.can,-8.8,7.8,'#aeb6c1',.8)}{solid('room-dial-can','room-dial-front-flange',shapes.flange,-1,1,'#b8c1c9',.85)}{box('room-dial-can',[5.8,-5.8,.75],[1,1,1.5],'#b8c1c9',.8)}</>)}
 {part('room-dial-insulator',cylinder('room-dial-insulator',[0,0,-8.4],7.4,.8,'#6c4d3c'))}
 {part('room-dial-bushing',solid('room-dial-bushing','room-dial-bushing-solid',shapes.bushing,-1,9,'#aeb5be',.85))}
 {part('room-dial-shaft',<group name="room-dial-shaft-turn" rotation={[0,0,angle]}>{solid('room-dial-shaft','room-dial-shaft-solid',shapes.shaft,-1,20,'#b9bec6',.85)}</group>)}
 {(['low','wiper','high'] as const).map((suffix,i)=>{const id='room-dial-'+suffix,x=(i-1)*5;return <group key={id}>{part(id,<>{box(id,[x,-4,-9.1],[1,.8,.6],'#bca26d',.75)}{box(id,[x,-6.5,-9.2],[1,5,.4],'#bca26d',.75)}{box(id,[x,-9.05,-8.5],[1,.4,1.6],'#bca26d',.75)}<mesh name={id+'-eyelet'} position={[x,-11.5,-8.2]} castShadow><extrudeGeometry args={[shapes.lug,{depth:.6,bevelEnabled:false,curveSegments:32}]}/><meshStandardMaterial {...mat(id,'#bca26d',.75)}/></mesh></>)}</group>;})}
 </group>
 {part('room-dial-washer',solid('room-dial-washer','room-dial-washer-solid',shapes.washer,2,.6,'#aab4c3',.85))}
 {part('room-dial-nut',solid('room-dial-nut','room-dial-nut-solid',shapes.nut,2.6,2.4,'#a5b1c2',.85))}
 <group name="room-dial-knob-turn" rotation={[0,0,angle]}>
 {part('room-dial-knob',<>{solid('room-dial-knob','room-dial-socket-solid',shapes.socket,12,8,'#313b50')}{cylinder('room-dial-knob',[0,0,22],9,4,'#313b50')}{Array.from({length:24},(_,i)=><group key={i} rotation={[0,0,i*Math.PI/12]}>{box('room-dial-knob',[9,0,17],[.8,1.1,9],'#3e485e')}</group>)}</>)}
 {part('room-dial-pointer',box('room-dial-pointer',[6.5,0,24.04],[3.5,.75,.05],'#f2e9c9'))}
 </group>

 </group>;
}
