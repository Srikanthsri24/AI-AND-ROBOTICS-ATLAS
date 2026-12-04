import {useEffect,useMemo,useState} from 'react';
import {RoundedBox,Text} from '@react-three/drei';
import {Shape,ShapeGeometry} from 'three';
import type {SnakeSessionSettings} from '../data/android-snake-session';
import type {SnakeCommand} from '../data/android-snake';
import {snakePhonePlacement,snakePhoneKeys} from '../data/android-snake-phone';
import {SnakePart} from './AndroidSnakePart';
const font=new URL('./fonts/NotoSans-Regular.ttf',document.baseURI).href;
function cpuGlyphs(text:{gpuAccelerateSDF:boolean}|null){if(text)text.gpuAccelerateSDF=false;}
function Caption({value,x=0,z,size=3,color='#ece5ff'}:{value:string;x?:number;z:number;size?:number;color?:string}){return <Text ref={cpuGlyphs} font={font} position={[x,10.3,z]} rotation={[-Math.PI/2,0,0]} fontSize={size} color={color} raycast={()=>{}}>{value}</Text>;}
function Block({at,size,color,metal=0}:{at:[number,number,number];size:[number,number,number];color:string;metal?:number}){return <RoundedBox position={at} args={size} radius={Math.min(...size)/3} smoothness={3} castShadow receiveShadow><meshStandardMaterial color={color} metalness={metal} roughness={metal?.3:.6}/></RoundedBox>;}
function TouchTile({x=0,z,width,depth,color,active}:{x?:number;z:number;width:number;depth:number;color:string;active:boolean}){
 const geometry=useMemo(()=>{const r=1.5,w=width/2,h=depth/2,s=new Shape();s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.quadraticCurveTo(w,-h,w,-h+r);s.lineTo(w,h-r);s.quadraticCurveTo(w,h,w-r,h);s.lineTo(-w+r,h);s.quadraticCurveTo(-w,h,-w,h-r);s.lineTo(-w,-h+r);s.quadraticCurveTo(-w,-h,-w+r,-h);return new ShapeGeometry(s,8);},[width,depth]);
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 return <mesh position={[x,9.95,z]} rotation={[-Math.PI/2,0,0]} geometry={geometry}><meshBasicMaterial color={active?'#ad83ee':color} /></mesh>;
}
export default function AndroidSnakePhone({selected,select,settings,onConnectToggle,onCommand}:{selected:string;select:(id:string)=>void;settings:SnakeSessionSettings;onConnectToggle:()=>void;onCommand:(code:SnakeCommand)=>void}){
 const [lastTap,setLastTap]=useState<SnakeCommand|null>(null),linked=settings.usb&&settings.phone;
 useEffect(()=>{if(!linked)setLastTap(null);},[linked]);
 const part={selected,select};
 return <group name="snake-phone-assembly" position={[...snakePhonePlacement]}>
 <SnakePart id="phone-mat" {...part}><Block at={[0,0,0]} size={[76,3,138]} color="#58466f"/></SnakePart>
 <SnakePart id="phone-shell" {...part}><Block at={[0,5.5,0]} size={[62,8,122]} color="#3c4257" metal={.65}/><Block at={[0,9.36,0]} size={[60,.28,120]} color="#22293c"/></SnakePart>
 <SnakePart id="phone-screen" {...part}><mesh position={[0,9.675,0]}><boxGeometry args={[56,.35,112]}/><meshStandardMaterial color="#191f3c" metalness={0} roughness={.6}/></mesh><Caption value="SNAKE / UART" z={-38} size={3.8}/><Caption value={linked?'LINK CONNECTED':settings.usb?'NOT CONNECTED':'RADIO OFF'} z={-30} size={4} color={linked?'#9fe0cb':'#d8bfdc'}/><Caption value={lastTap?`TX ${lastTap} / NO ACK`:'SIMULATED HANDSET'} z={43} size={3.2}/><Caption value="NO RETURN TELEMETRY" z={50} size={3}/></SnakePart>
 <SnakePart id="phone-camera" {...part}><mesh position={[-7,9.97,-51]}><cylinderGeometry args={[1.5,1.5,.24,24]}/><meshStandardMaterial color="#717c97" metalness={.7} roughness={.25}/></mesh><mesh position={[-7,10.115,-51]}><cylinderGeometry args={[.9,.9,.05,24]}/><meshStandardMaterial color="#10182b" metalness={.5} roughness={.18}/></mesh><Block at={[3,9.975,-51]} size={[9,.25,1.1]} color="#070d20"/></SnakePart>
 <SnakePart id="phone-side-keys" {...part}>{[-29,-17].map(z=><Block key={z} at={[-31.3,5.5,z]} size={[.6,2.4,7]} color="#9b9eb3" metal={.7}/>)}<Block at={[31.3,5.5,-23]} size={[.6,2.4,12]} color="#9b9eb3" metal={.7}/></SnakePart>
 <SnakePart id="phone-connect" selected={selected} select={id=>{select(id);if(settings.usb)onConnectToggle();}}><TouchTile z={-16} width={46} depth={12} active={selected==='phone-connect'} color={linked?'#4c4671':settings.usb?'#6744b0':'#444458'}/><Caption value={linked?'DISCONNECT':'CONNECT'} z={-16} size={3.2}/></SnakePart>
 {snakePhoneKeys.map(key=><SnakePart key={key.code} id={'phone-command-'+key.code} selected={selected} select={id=>{select(id);if(linked){setLastTap(key.code);onCommand(key.code);}}}><TouchTile x={key.x} z={key.z} width={22} depth={16} active={selected==='phone-command-'+key.code} color={!linked?'#3e405a':lastTap===key.code?'#8052cd':'#51407e'}/><Caption value={key.code} x={key.x} z={key.z-3} size={4.2}/><Caption value={key.caption} x={key.x} z={key.z+3} size={3.4}/></SnakePart>)}
 </group>;
}
