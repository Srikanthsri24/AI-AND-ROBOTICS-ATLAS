import {useMemo,type ReactNode} from 'react';
import type {ThreeEvent} from '@react-three/fiber';
import {Text,RoundedBox} from '@react-three/drei';
import {Path,Shape} from 'three';
import Tracks from './FlatCopperTracks';
import {lineDriverSource as source,lineDriverElements,lineDriverPads,lineDriverPins,lineDriverMounts,lineDriverDimensions as D} from '../data/line-driver-layout';

type P=[number,number,number];type Pick=(id:string,e?:ThreeEvent<MouseEvent>)=>void;
const font=new URL('./fonts/NotoSans-Regular.ttf',document.baseURI).href,options=new Map<number,{depth:number;bevelEnabled:boolean;curveSegments:number}>();
function opt(depth:number){if(!options.has(depth))options.set(depth,{depth,bevelEnabled:false,curveSegments:40});return options.get(depth)!;}
function bore(s:Shape,x:number,z:number,r:number){const p=new Path();p.absarc(x,z,r,0,Math.PI*2,true);s.holes.push(p);}
function ring(r:number,hole:number){const s=new Shape();s.absarc(0,0,r,0,Math.PI*2,false);bore(s,0,0,hole);return s;}
function squareHole(s:Shape,half:number){const p=new Path();p.moveTo(-half,-half);p.lineTo(-half,half);p.lineTo(half,half);p.lineTo(half,-half);p.closePath();s.holes.push(p);}
/** Retained Adafruit board coordinates/copper (CC BY-SA3.0, attribution in
 * tb6612-board-layout.json). Package envelopes and prepared header hardware are
 * authored in mm. No proxy hit areas or invented on-board status lamps. */
export default function LineDriverHardware({selected='',choose=()=>{}}:{selected?:string;choose?:Pick}){
 const shapes=useMemo(()=>{const s=new Shape(),w=D.width,h=D.length,r=2.54;s.moveTo(r,0);s.lineTo(w-r,0);s.absarc(w-r,r,r,-Math.PI/2,0,false);s.lineTo(w,h-r);s.absarc(w-r,h-r,r,0,Math.PI/2,false);s.lineTo(r,h);s.absarc(r,h-r,r,Math.PI/2,Math.PI,false);s.lineTo(0,r);s.absarc(r,r,r,Math.PI,Math.PI*1.5,false);s.closePath();for(const p of lineDriverPads.filter(p=>p.drill))bore(s,p.x,p.y,p.drill/2+.035);
 const lands=new Map(lineDriverPads.filter(p=>p.drill).map(p=>{const outer=p.diameter/2,face=new Shape();if('shape'in p.pad&&p.pad.shape==='octagon'){for(let i=0;i<8;i++){const a=i*Math.PI/4;i?face.lineTo(outer*Math.cos(a),outer*Math.sin(a)):face.moveTo(outer,0);}face.closePath();bore(face,0,0,p.drill/2);}else{face.absarc(0,0,outer,0,Math.PI*2,false);bore(face,0,0,p.drill/2);}return[p.e.name+':'+p.pad.name,{face,barrel:ring(p.drill/2+.025,p.drill/2)}];}));
 const insulator=new Shape();insulator.moveTo(-1.27,-1.27);insulator.lineTo(1.27,-1.27);insulator.lineTo(1.27,1.27);insulator.lineTo(-1.27,1.27);insulator.closePath();squareHole(insulator,.32);
 const solder=new Shape();solder.absarc(0,0,.85,0,Math.PI*2,false);squareHole(solder,.32);const crown=new Shape();crown.absarc(0,0,.62,0,Math.PI*2,false);squareHole(crown,.32);
 const gull=new Shape();[[2.55,1.25],[2.95,1.25],[3.24,.88],[4,.88],[4,1.03],[3.32,1.03],[3.04,1.4],[2.55,1.4]].forEach(([x,y],i)=>i?gull.lineTo(x,y):gull.moveTo(x,y));gull.closePath();return{pcb:s,lands,insulator,solder,crown,gull};},[]);
 const mat=(id:string,color:string,metalness=0)=>({color:selected===id?'#bd95f4':color,metalness,roughness:metalness?.32:.58});
 const part=(id:string,node:ReactNode)=><group key={id} name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id,e);}}>{node}</group>;
 const box=(id:string,at:P,size:P,color:string,metalness=0)=><mesh position={at} castShadow><boxGeometry args={size}/><meshStandardMaterial {...mat(id,color,metalness)}/></mesh>;
 const print=(text:string,at:P,size:number)=><Text raycast={()=>{}} ref={m=>{if(m)m.gpuAccelerateSDF=false;}} position={at} rotation={[-Math.PI/2,0,0]} font={font} fontSize={size} color="#dfe9e8">{text}</Text>;
 const plated=(p:typeof lineDriverPads[number],id:string)=>{const q=shapes.lands.get(p.e.name+':'+p.pad.name)!;return <group position={[...p.at]}>{[-1,1].map(side=><mesh key={side} position={[0,side>0?.8:-.825,0]} rotation={[-Math.PI/2,0,0]} castShadow><extrudeGeometry args={[q.face,opt(.025)]}/><meshStandardMaterial {...mat(id,'#baa679',.75)}/></mesh>)}<mesh position={[0,-.8,0]} rotation={[-Math.PI/2,0,0]}><extrudeGeometry args={[q.barrel,opt(1.6)]}/><meshStandardMaterial {...mat(id,'#b2a37f',.78)}/></mesh></group>;};
 const component=(name:string)=>{const e=lineDriverElements.find(e=>e.name===name)!,id='lf-driver-'+name;return part(id,<group position={[Number(e.x)-9.525,0,13.335-Number(e.y)]} rotation={[0,Number((e.rot??'R0').replace(/[^\d.-]/g,''))*Math.PI/180,0]}>
 {e.pads.map(p=><group key={p.name}>{box(id,[Number(p.x),.82,-Number(p.y)],[Number(p.dx),.04,Number(p.dy)],'#b9a779',.75)}{box(id,[Number(p.x),.86,-Number(p.y)],[Math.min(Number(p.dx),.8),.04,Math.min(Number(p.dy),1.25)],'#b9c0c4',.85)}</group>)}
 {name==='Q1'?<>{box(id,[0,1.4,0],[2.9,1.05,1.3],'#27323b')}{e.pads.map(p=><group key={p.name}>{box(id,[Number(p.x),1.0,-Number(p.y)],[.55,.24,.9],'#b9c0c4',.85)}</group>)}</>:<>{box(id,[0,1.15,0],[2,.55,1.25],name.startsWith('C')?'#b39c70':'#252f38')}{[-1,1].map(side=><group key={side}>{box(id,[side*.85,1.17,0],[.3,.6,1.3],'#b9c0c4',.8)}</group>)}{name==='R1'&&print('103',[0,1.45,0],.45)}</>}
 </group>);};
 const chip=lineDriverElements.find(e=>e.name==='U1')!;
 return <group name="lf-driver-source-hardware">
 {part('lf-driver-pcb',<><mesh name="lf-driver-pcb-solid" position={[-9.525,-.8,13.335]} rotation={[-Math.PI/2,0,0]} castShadow receiveShadow><extrudeGeometry args={[shapes.pcb,opt(1.6)]}/><meshStandardMaterial {...mat('lf-driver-pcb','#175d78')}/></mesh>{print('TB6612',[0,.83,7.6],1.15)}{lineDriverPins.map(p=><group key={p.name}>{print(p.name,[p.e.name==='JP1'?-4.7:5.6,.83,p.at[2]],.5)}</group>)}</>)}
 {part('lf-driver-tracks',<Tracks tracks={source.tracks} scale={1} centreX={9.525} centreY={13.335} height={.808} color={selected==='lf-driver-tracks'?'#bd95f4':'#287188'}/>)}
 {part('lf-driver-chip',<group position={[Number(chip.x)-9.525,0,13.335-Number(chip.y)]} rotation={[0,Math.PI/2,0]}><RoundedBox position={[0,1.7,0]} args={[8.2,1.6,5.3]} radius={.18} smoothness={3} castShadow><meshStandardMaterial {...mat('lf-driver-chip','#263039')}/></RoundedBox>{print('TB6612FNG',[0,2.52,0],.72)}{chip.pads.map(p=><group key={p.name}>{box('lf-driver-chip',[Number(p.x),.82,-Number(p.y)],[Number(p.dx),.04,Number(p.dy)],'#b9a779',.75)}{box('lf-driver-chip',[Number(p.x),.86,-Number(p.y)],[.3,.04,1.1],'#c0c4c8',.85)}<group scale={[1,1,Number(p.y)>0?-1:1]}><mesh position={[Number(p.x)+.15,0,0]} rotation={[0,-Math.PI/2,0]} castShadow><extrudeGeometry args={[shapes.gull,opt(.3)]}/><meshStandardMaterial {...mat('lf-driver-chip','#b8c0c6',.82)}/></mesh></group></group>)}</group>)}
 {['R1','C2','C3','Q1'].map(component)}
 {lineDriverMounts.map((m,i)=>part(m.id+'-land',plated(lineDriverPads.filter(p=>p.e.package.startsWith('MOUNTING'))[i],m.id+'-land')))}
 {lineDriverPads.filter(p=>p.e.name==='J1').map(p=>part('lf-driver-J1-'+p.pad.name,plated(p,'lf-driver-J1-'+p.pad.name)))}
 {lineDriverPins.map(p=>{const pin='lf-driver-pin-'+p.name,ins='lf-driver-insulator-'+p.name,solder='lf-driver-solder-'+p.name;return <group key={p.name}>
 {part(pin,<>{plated(p,pin)}<group position={[...p.at]}>{box(pin,[0,(D.pinTail+D.pinShoulder)/2,0],[.64,D.pinShoulder-D.pinTail,.64],'#b9aa78',.8)}<mesh name={pin+'-tip'} position={[0,9.15,0]} rotation={[0,Math.PI/4,0]}><cylinderGeometry args={[.22,.32*Math.SQRT2,.5,4]}/><meshStandardMaterial {...mat(pin,'#b9aa78',.8)}/></mesh></group></>)}
 {part(ins,<mesh position={[p.at[0],D.headerBottom,p.at[2]]} rotation={[-Math.PI/2,0,0]} castShadow><extrudeGeometry args={[shapes.insulator,opt(D.headerHeight)]}/><meshStandardMaterial {...mat(ins,'#25313f')}/></mesh>)}
 {part(solder,<><mesh position={[p.at[0],-1.08,p.at[2]]} rotation={[-Math.PI/2,0,0]}><extrudeGeometry args={[shapes.solder,opt(.255)]}/><meshStandardMaterial {...mat(solder,'#bdc3c8',.87)}/></mesh><mesh position={[p.at[0],-1.45,p.at[2]]} rotation={[-Math.PI/2,0,0]}><extrudeGeometry args={[shapes.crown,opt(.37)]}/><meshStandardMaterial {...mat(solder,'#bdc3c8',.87)}/></mesh></>)}
 </group>;})}
 </group>;
}
