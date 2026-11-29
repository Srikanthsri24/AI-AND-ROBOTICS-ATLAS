/** CAD-derived layout and authored component envelopes: CC BY-SA 4.0.
 * Attribution and original board: public/licenses/arduino-ethernet-shield-2.txt. */
import {useEffect,useMemo,type ReactNode} from 'react';
import {Text} from '@react-three/drei';
import {BufferGeometry,Float32BufferAttribute,Path,Shape,DoubleSide,Vector3,Quaternion} from 'three';
import layout from '../data/greenhouse-ethernet-layout.json';
import {greenhouseShieldSockets} from '../data/greenhouse-ethernet';
const font=new URL('./fonts/NotoSans-Regular.ttf',document.baseURI).href;
type P=[number,number,number];
const options={depth:1.6,bevelEnabled:false,curveSegments:12};
const headerNames=new Set(['JLOW','JHIGH','POWER','JANALOG']);
function copperGeometry(){
 const vertices:number[]=[];
 for(const t of layout.traces)for(let i=1;i<t.points.length;i++){
  const [x1,y1]=t.points[i-1],[x2,y2]=t.points[i],dx=x2-x1,dy=y2-y1,length=Math.hypot(dx,dy);if(!length)continue;
  const u=-dy/length*t.width/2,v=dx/length*t.width/2,h=t.layer===1?1.618:-.018;
  const a=[x1+u,h,-y1-v],b=[x2+u,h,-y2-v],c=[x2-u,h,-y2+v],d=[x1-u,h,-y1+v];
  vertices.push(...a,...b,...c,...a,...c,...d);
 }
 const geometry=new BufferGeometry();geometry.setAttribute('position',new Float32BufferAttribute(vertices,3));geometry.computeVertexNormals();return geometry;
}
export default function GreenhouseEthernetShield({selected,choose,powered=false,linked=false,activity=false}:{selected:string;choose:(id:string)=>void;powered?:boolean;linked?:boolean;activity?:boolean}){
 const pcb=useMemo(()=>{const s=new Shape();layout.outline.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();for(const p of [...layout.holes,...layout.pads,...layout.vias]){const hole=new Path();hole.absarc(p.x,p.y,p.drill/2,0,Math.PI*2,true);s.holes.push(hole);}return s;},[]);
 const copper=useMemo(copperGeometry,[]);useEffect(()=>()=>copper.dispose(),[copper]);
 const color=(id:string,c:string)=>selected===id?'#c4a2ff':c;
 const tag=(id:string,node:ReactNode)=><group name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>{node}</group>;
 const box=(id:string,p:P,size:P,c:string,metal=0)=><mesh key={id+":"+p.join(",")} position={p} castShadow receiveShadow><boxGeometry args={size}/><meshStandardMaterial color={color(id,c)} metalness={metal} roughness={metal?.35:.65}/></mesh>;
 const print=(text:string,p:P,size=1,c='#e2e6df')=><Text position={p} rotation={[-Math.PI/2,0,0]} font={font} fontSize={size} color={c}>{text}</Text>;
 const ring=(x:number,y:number,drill:number,diameter:number,h=1.63,id='greenhouse-ethernet-tracks')=><mesh key={x+','+y} position={[x,h,-y]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[drill/2,diameter/2,20]}/><meshStandardMaterial color={color(id,'#bda66e')} metalness={.75} roughness={.4} side={DoubleSide}/></mesh>;
 return <group name="greenhouse-ethernet-shield" position={[-34.29,0,26.67]}>
 {tag('greenhouse-ethernet-pcb',<><mesh rotation={[-Math.PI/2,0,0]} castShadow receiveShadow><extrudeGeometry args={[pcb,options]}/><meshStandardMaterial color={color('greenhouse-ethernet-pcb','#176b83')} roughness={.65}/></mesh>{print('ETHERNET SHIELD 2',[33,1.64,-36],1.25)}{print('W5500 · SPI',[34,1.64,-34],.85)}</>)}
 {tag('greenhouse-ethernet-tracks',<><mesh geometry={copper}><meshStandardMaterial color={color('greenhouse-ethernet-tracks','#397d85')} roughness={.7} side={DoubleSide}/></mesh>{layout.smds.map((p,i)=><mesh key={i} position={[p.x,1.65,-p.y]} rotation={[0,p.rotation*Math.PI/180,0]}><boxGeometry args={[p.dx,.08,p.dy]}/><meshStandardMaterial color={color('greenhouse-ethernet-tracks','#b3bac0')} metalness={.8} roughness={.35}/></mesh>)}{[...layout.pads,...layout.vias].map(p=>ring(p.x,p.y,p.drill,p.diameter))}</>)}
 {tag('greenhouse-ethernet-mounts',<>{layout.holes.map(h=>ring(h.x,h.y,h.drill,4.4,1.63,'greenhouse-ethernet-mounts'))}</>)}
 {greenhouseShieldSockets.map(p=>{const id='greenhouse-ethernet-socket-'+p.name;return <group key={p.name} position={[p.x,0,-p.y]}>{tag(id,<>{[-1,1].map(side=><group key={side}>{box(id,[side*.97,5.85,0],[.6,8.5,2.54],'#202832')}{box(id,[0,5.85,side*.97],[1.34,8.5,.6],'#202832')}{box(id,[side*.4,5.05,0],[.18,6.9,.72],'#b9ad80',.8)}</group>)}{box(id,[0,1.6,0],[.98,.3,.72],'#b9ad80',.8)}{box(id,[0,-3.05,0],[.64,9.3,.64],'#b9ad80',.8)}{print(p.name,[0,1.65,p.y>25?2.65:-2.65],.85)}</>)}</group>;})}
 {tag('greenhouse-ethernet-spi',<>{layout.pads.filter(p=>p.element==='ICSP').map(p=><group key={p.name} position={[p.x,0,-p.y]}>{[-1,1].map(side=><group key={side}>{box('greenhouse-ethernet-spi',[side*.97,-5.1,0],[.6,10.2,2.54],'#252d35')}{box('greenhouse-ethernet-spi',[0,-5.1,side*.97],[1.34,10.2,.6],'#252d35')}{box('greenhouse-ethernet-spi',[side*.355,-4.75,0],[.16,9.2,.65],'#b7a979',.8)}</group>)}{box('greenhouse-ethernet-spi',[0,-.15,0],[.98,.3,.65],'#b7a979',.8)}{box('greenhouse-ethernet-spi',[0,.7,0],[.6,2,.6],'#b7a979',.8)}</group>)}{print('ICSP',[63,1.65,-24.5],1)}</>)}
 {tag('greenhouse-ethernet-rj45-shell',<group position={[-4.318,1.6,-38.354]}>{box('greenhouse-ethernet-rj45-shell',[10.875,.18,0],[21.75,.36,15.5],'#b8bec5',.85)}{box('greenhouse-ethernet-rj45-shell',[10.875,13.15,0],[21.75,.4,15.5],'#b8bec5',.85)}{[-1,1].map(side=>box('greenhouse-ethernet-rj45-shell',[10.875,6.6,side*7.58],[21.75,12.9,.34],'#b8bec5',.85))}{box('greenhouse-ethernet-rj45-shell',[21.55,6.6,0],[.4,12.9,15.5],'#b8bec5',.85)}{box('greenhouse-ethernet-rj45-shell',[.175,12,0],[.35,2.3,15.5],'#c4c9ce',.65)}{box('greenhouse-ethernet-rj45-shell',[.175,1.35,0],[.35,2.7,15.5],'#c4c9ce',.65)}{[-1,1].map(side=>box('greenhouse-ethernet-rj45-shell',[.175,6.65,side*6.98],[.35,8.9,1.55],'#c4c9ce',.65))}{layout.pads.filter(p=>p.element==='UC1'&&p.name.startsWith('CH')).map(p=>box('greenhouse-ethernet-rj45-shell',[p.x+4.318,-1.5,38.354-p.y],[.65,6,1.2],'#b8bec5',.85))}</group>)}
 {tag('greenhouse-ethernet-rj45-insert',<group position={[-4.318,1.6,-38.354]}>{box('greenhouse-ethernet-rj45-insert',[17.4,6.65,0],[7.5,12.4,14.7],'#232b31')}{[-1,1].map(side=>box('greenhouse-ethernet-rj45-insert',[6.6,6.5,side*6.9],[13.2,11.8,1],'#232b31'))}{box('greenhouse-ethernet-rj45-insert',[6.6,1.3,0],[13.2,2,12.8],'#232b31')}{box('greenhouse-ethernet-rj45-insert',[6.6,12.3,0],[13.2,1,12.8],'#232b31')}</group>)}
 {tag('greenhouse-ethernet-rj45-contacts',<>{Array.from({length:8},(_,i)=>{const a=new Vector3(-1,6.5,-38.354+(i-3.5)*1.02),b=new Vector3(9.5,11.7,-38.354+(i-3.5)*1.02),delta=b.clone().sub(a),q=new Quaternion().setFromUnitVectors(new Vector3(0,1,0),delta.clone().normalize());return <mesh key={i} position={a.add(b).multiplyScalar(.5)} quaternion={q}><boxGeometry args={[.34,delta.length(),.22]}/><meshStandardMaterial color={color('greenhouse-ethernet-rj45-contacts','#c8b068')} metalness={.85} roughness={.25}/></mesh>;})}{layout.pads.filter(p=>p.element==='UC1'&&!p.name.startsWith('CH')).map(p=>box('greenhouse-ethernet-rj45-contacts',[p.x,-.7,-p.y],[.48,4.4,.48],'#b8b9a5',.8))}</>)}
 {layout.elements.filter(e=>!headerNames.has(e.name)&&!['ICSP','UC1','ZZ1','U$1'].includes(e.name)&&!e.name.startsWith('FID')).map(e=>{
  const id='greenhouse-ethernet-component-'+e.name,led=['ON','L','ACT','FDX1','100M1','LINK1'].includes(e.name),optional=['D5','D6','A2','A3','TWI1','TWI2'].includes(e.name),on=powered&&(e.name==='ON'||e.name==='LINK1'&&linked||e.name==='ACT'&&activity||e.name==='100M1'&&linked),pads=layout.smds.filter(p=>p.element===e.name);
  return <group key={e.name} position={[e.x,1.7,-e.y]} rotation={[0,e.rotation*Math.PI/180,0]}>{tag(id,<>
   {e.name==='IC6'?<>{box(id,[0,.8,0],[7,1.6,7],'#252a2f')}{print('W5500',[0,1.62,0],1.15)}{pads.map(p=>{const r=e.rotation*Math.PI/180,dx=p.x-e.x,dy=p.y-e.y,x=dx*Math.cos(r)+dy*Math.sin(r),y=-dx*Math.sin(r)+dy*Math.cos(r);return box(id,[x,.22,-y],[p.dx,.32,p.dy],'#b9bdc0',.8);})}</>:
   e.name==='X1'?<>{box(id,[1.925,.35,-3.9],[14.03,.7,12.6],'#333a3e')}{box(id,[1.925,1.8,-3.9],[14.03,.25,12.6],'#bec2c7',.8)}{[-1,1].map(side=>box(id,[1.925+side*6.9,1.1,-3.9],[.25,1.4,12.6],'#bec2c7',.8))}{box(id,[1.925,1.1,-10.1],[14.03,1.4,.25],'#bec2c7',.8)}</>:
   e.name==='RESET'?<>{box(id,[0,.8,0],[6,1.6,6],'#b9bdc3',.65)}<mesh position={[0,2,0]}><cylinderGeometry args={[1.8,1.8,1.2,24]}/><meshStandardMaterial color={color(id,'#eee9df')}/></mesh></>:
   optional?<>{box(id,[0,.35,0],[e.name.startsWith('TWI')?10:7.6,.7,6],'#dddacf')}{[-1,1].map(side=>box(id,[0,3.1,side*2.75],[e.name.startsWith('TWI')?10:7.6,5.5,.5],e.name.startsWith('TWI')?'#339a9f':e.name.startsWith('D')?'#e4974c':'#e3e1d5'))}{[-1,1].map(side=>box(id,[side*(e.name.startsWith('TWI')?4.75:3.55),3.1,0],[.5,5.5,5.5],e.name.startsWith('TWI')?'#339a9f':e.name.startsWith('D')?'#e4974c':'#e3e1d5'))}{Array.from({length:e.name.startsWith('TWI')?4:3},(_,i)=>box(id,[(i-(e.name.startsWith('TWI')?1.5:1))*2.54,2.8,0],[.5,4.4,.5],'#b7b8ab',.75))}</>:
   led?<>{box(id,[0,.3,0],[1.25,.6,2],'#d4d0b6')}<mesh position={[0,.65,0]}><boxGeometry args={[.9,.16,1.25]}/><meshStandardMaterial color={e.value==='Yellow'?'#d0ac50':'#5fbd70'} emissive={on?'#4fbf6a':'#000000'} emissiveIntensity={on?1.5:0}/></mesh></>:
   e.package==='PANASONIC_D'?<><mesh position={[0,2.8,0]}><cylinderGeometry args={[3.1,3.1,5.6,32]}/><meshStandardMaterial color={color(id,'#b9bfc1')} metalness={.7} roughness={.35}/></mesh>{print(e.value,[0,5.62,0],1,'#28313d')}{box(id,[0,5.65,0],[4,.08,.15],'#323b43')}</>:
   e.name==='IC2'?<>{box(id,[0,.9,0],[3.7,1.8,6.5],'#29323c')}{box(id,[0,.15,-3.8],[3.1,.3,2],'#bfc2c6',.8)}{[-2.3,0,2.3].map(x=>box(id,[x,.25,3.8],[.7,.5,2],'#bfc2c6',.8))}</>:
   e.name==='Q2'?<>{box(id,[0,.5,0],[3.2,1,2.5],'#b6c1c6',.85)}{print('25',[0,1.02,0],.8,'#313b47')}</>:
   <>{box(id,[0,e.package.startsWith('SC70')?.45:.35,0],e.package.startsWith('CAY')?[3.2,.7,1.6]:e.package.startsWith('SC70')?[2,.9,1.25]:e.package.startsWith('SOT')?[2.9,1.1,1.5]:e.package==='SMC_B'?[3.5,1.1,2.8]:e.package==='SMC_A'?[3.2,1.1,1.6]:e.package==='R0402'?[1,.4,.5]:[1.6,.7,.8],e.name.startsWith('C')?'#bc9d78':'#30343b')}{[-1,1].map(side=>box(id,[side*.7,.35,0],[.3,.73,.82],'#b7bdc1',.75))}</>}
  </>)}</group>;
 })}
 </group>;
}
