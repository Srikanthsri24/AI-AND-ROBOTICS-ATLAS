import{useMemo,type ReactNode}from'react';
import{Path,Shape,type Texture}from'three';
import{Text}from'@react-three/drei';
import Board from'./ScopeSourceBoards';
import{scopeDcCarrierPads}from'../data/scope-dc-source';
import{scopeTerminalPads,scopeResistorEnds}from'../data/scope-workshop-wiring';
import{scopeStack as s,scopeMountHoles as holes,scopeSocketContacts}from'../data/scope-wrist-mount';
const font=new URL('./fonts/NotoSans-Regular.ttf',document.baseURI).href;
function cpu(t:{gpuAccelerateSDF:boolean}|null){if(t)t.gpuAccelerateSDF=false;}
function plate(w:number,d:number,bores:readonly{ x:number;z:number;r:number}[]){const shape=new Shape();shape.moveTo(-w/2,-d/2);shape.lineTo(w/2,-d/2);shape.lineTo(w/2,d/2);shape.lineTo(-w/2,d/2);shape.closePath();for(const b of bores){const h=new Path();h.absarc(b.x,-b.z,b.r,0,Math.PI*2,true);shape.holes.push(h);}return shape;}
export default function ScopeWristMount({selected,choose,exploded=false,powered=false,displayTexture,displayLit=false,pressed={time:false,hold:false},onControl}:{selected:string;choose:(id:string)=>void;exploded?:boolean;powered?:boolean;displayTexture?:Texture;displayLit?:boolean;pressed?:{time:boolean;hold:boolean};onControl?:(key:'time'|'hold',down:boolean)=>void}){
 const carrier=useMemo(()=>plate(49,42,[...holes.nano.map(p=>({x:p[0],z:p[2],r:1.35})),...holes.oled.map(p=>({x:p[0],z:p[2],r:2.15})),...scopeSocketContacts.map(p=>({x:p.point[0],z:p.point[2],r:.5})),...scopeTerminalPads.map(p=>({x:p.at[0],z:p.at[2],r:.5})),...scopeResistorEnds.map(p=>({x:p[0],z:p[2],r:.45})),...scopeDcCarrierPads.map(p=>({x:p.at[0],z:p.at[2],r:.5}))]),[]);
 const controls=useMemo(()=>plate(31,11,[-9,9].flatMap(x=>[-3.25,3.25].flatMap(dx=>[-2.25,2.25].map(z=>({x:x+dx,z,r:.45}))))),[]);
 const socket=useMemo(()=>plate(2.5,2.5,[{x:0,z:0,r:.55}]),[]);
 const tag=(id:string,children:ReactNode)=><group name={id} key={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>{children}</group>;
 const mat=(id:string,color:string,metalness=0)=>({color:selected===id?'#b78be8':color,metalness,roughness:metalness?.32:.67});
 const box=(id:string,p:[number,number,number],v:[number,number,number],c:string)=><mesh position={p} castShadow><boxGeometry args={v}/><meshStandardMaterial {...mat(id,c)}/></mesh>;
 const cylinder=(id:string,x:number,z:number,lo:number,hi:number,r:number,c:string)=><mesh key={[x,z,lo,hi].join('/')} position={[x,(lo+hi)/2,z]} castShadow><cylinderGeometry args={[r,r,hi-lo,28]}/><meshStandardMaterial {...mat(id,c)}/></mesh>;
 const nanoLift=exploded?24:0,oledLift=exploded?49:0;
 return<group name="scope-wrist-assembly">
 {tag('scope-wrist-base',box('scope-wrist-base',[0,1.5,0],[52,3,64],'#30324c'))}
 {tag('scope-wrist-strap',<>{box('scope-wrist-strap',[0,-1.15,-38],[22,2.3,14],'#57436e')}{box('scope-wrist-strap',[0,-1.15,38],[22,2.3,14],'#57436e')}{box('scope-wrist-strap',[0,-1.15,0],[22,2.3,62],'#57436e')}{Array.from({length:33},(_,i)=>box('scope-wrist-strap',[-10+i*.625,-.015,-38],[.18,.03,13],'#867396'))}{Array.from({length:33},(_,i)=>box('scope-wrist-strap',[-10+i*.625,-.015,38],[.18,.03,13],'#867396'))}</>)}
 {tag('scope-carrier-pcb',<><mesh name="scope-carrier-drilled-solid" position={[0,s.carrierBottom,0]} rotation={[-Math.PI/2,0,0]} castShadow><extrudeGeometry args={[carrier,{depth:1.6,bevelEnabled:false,curveSegments:28}]}/><meshStandardMaterial {...mat('scope-carrier-pcb','#4a426b')}/></mesh>{[-22,22].flatMap(x=>[-17,17].map(z=>cylinder('scope-carrier-pcb',x,z,3,s.carrierBottom,1.4,'#b5acc3')))}</>)}
 {scopeSocketContacts.map(p=>tag(p.id,<group position={[p.point[0],s.carrierTop,p.point[2]]}><mesh rotation={[-Math.PI/2,0,0]}><extrudeGeometry args={[socket,{depth:8,bevelEnabled:false,curveSegments:24}]}/><meshStandardMaterial {...mat(p.id,'#232630')}/></mesh><mesh position={[0,3.8,0]}><cylinderGeometry args={[.53,.53,5.6,20,1,true]}/><meshStandardMaterial {...mat(p.id,'#b0a179',.7)} side={2}/></mesh>{[-.35,.35].map(x=>box(p.id,[x,4,0],[.08,3,.5],'#b0a179'))}{cylinder(p.id,0,0,-2.5,1.1,.24,'#aa9d7d')}</group>))}
 {tag('scope-nano-supports',<>{holes.nano.map(p=><group key={p.join()}>{cylinder('scope-nano-supports',p[0],p[2],3,s.nanoBottom,1.15,'#b5acc3')}{cylinder('scope-nano-supports',p[0],p[2],s.nanoBottom,s.nanoBottom+1.6,.6,'#b5acc3')}{cylinder('scope-nano-supports',p[0],p[2],s.nanoBottom+1.6+nanoLift,s.nanoBottom+2.35+nanoLift,1.1,'#7750a2')}</group>)}</>)}
 {tag('scope-oled-supports',<>{holes.oled.map(p=><group key={p.join()}>{cylinder('scope-oled-supports',p[0],p[2],3,s.oledBottom,2,'#b5acc3')}{cylinder('scope-oled-supports',p[0],p[2],s.oledBottom,s.oledBottom+1.6,.9,'#b5acc3')}{cylinder('scope-oled-supports',p[0],p[2],s.oledBottom+1.6+oledLift,s.oledBottom+2.4+oledLift,1.8,'#7750a2')}</group>)}</>)}
 <group name="scope-mounted-nano" position={[0,s.nanoBottom+nanoLift,0]}><Board kind="nano" {...{selected,choose,powered}}/></group>
 <group name="scope-mounted-oled" position={[0,s.oledBottom+oledLift,0]}><Board kind="oled" downwardHeader {...{selected,choose,displayTexture,displayLit}}/></group>
 {tag('scope-control-pcb',<group position={[0,0,25]}><mesh position={[0,s.buttonBoardBottom,0]} rotation={[-Math.PI/2,0,0]}><extrudeGeometry args={[controls,{depth:1.6,bevelEnabled:false,curveSegments:20}]}/><meshStandardMaterial {...mat('scope-control-pcb','#4a426b')}/></mesh>{[-13,13].map(x=>cylinder('scope-control-pcb',x,0,3,s.buttonBoardBottom,1,'#b5acc3'))}</group>)}
 {(['time','hold']as const).map((key,i)=>{const id='scope-control-'+key,x=i?9:-9;return tag(id,<group position={[x,s.buttonBoardTop,25]} onPointerDown={e=>{e.stopPropagation();choose(id);onControl?.(key,true);}} onPointerUp={e=>{e.stopPropagation();onControl?.(key,false);}} onPointerOut={()=>onControl?.(key,false)}>{box(id,[0,1.6,0],[6,3.2,6],'#2b2c32')}{box(id,[0,3.35,0],[5.8,.3,5.8],'#b9bdc4')}{cylinder(id,0,0,3.5-(pressed[key]?.35:0),4.5-(pressed[key]?.35:0),1.6,'#76608e')}{[-3.25,3.25].flatMap(dx=>[-2.25,2.25].map(z=>box(id,[dx,-.8,z],[.45,3.6,.45],'#b9bdc4')))}<Text ref={cpu} font={font} position={[0,3.52,2.1]} rotation={[-Math.PI/2,0,0]} fontSize={.85} color="#2c203f" raycast={()=>{}}>{key.toUpperCase()}</Text></group>);})}
 </group>;
}
