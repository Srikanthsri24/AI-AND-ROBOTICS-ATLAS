/** CC BY-SA adaptation of Adafruit source layout. See
 * asset-sources/solar-tracker-sht31 for original notices and adaptation notes. */
import {useMemo,type ReactNode} from 'react';
import {Text} from '@react-three/drei';
import {Shape,Path} from 'three';
import {trackerShtLayout as L,trackerShtPoint as at,trackerShtPads,trackerShtAngle as angle,type TrackerShtPoint as Point} from '../data/solar-tracker-sht31';
import FlatCopperTracks from './FlatCopperTracks';
const font = new URL('./fonts/NotoSans-Regular.ttf',document.baseURI).href;
const trackLayer=(layer:string)=>L.tracks.filter(t=>t.layer===layer).map(t=>({x1:String(t.x1),y1:String(t.y1),x2:String(t.x2),y2:String(t.y2),width:String(t.width)}));
const topTracks=trackLayer('1'),bottomTracks=trackLayer('16');
export default function TrackerSht31Board({selected='',choose=()=>{},headers=false,powered=false}:{selected?:string;choose?:(id:string)=>void;headers?:boolean;powered?:boolean}){
  const color=(id:string,c:string)=>id===selected?'#b78be8':c;
  const tag=(id:string,children:ReactNode)=><group key={id} name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>{children}</group>;
  const box=(id:string,p:Point,size:Point,c:string,metal=0)=><mesh position={p} castShadow><boxGeometry args={size}/><meshStandardMaterial color={color(id,c)} roughness={metal?.3:.58} metalness={metal}/></mesh>;
  const shape=useMemo(()=>{
    const s=new Shape(),r=2.54,w=L.width,h=L.height;s.moveTo(r,0);s.lineTo(w-r,0);s.absarc(w-r,r,r,-Math.PI/2,0,false);s.lineTo(w,h-r);s.absarc(w-r,h-r,r,0,Math.PI/2,false);s.lineTo(r,h);s.absarc(r,h-r,r,Math.PI/2,Math.PI,false);s.lineTo(0,r);s.absarc(r,r,r,Math.PI,Math.PI*1.5,false);
    for(const p of [...trackerShtPads,...L.holes]){const hole=new Path();hole.absarc(p.x,p.y,p.drill/2,0,Math.PI*2,true);s.holes.push(hole);}
    const slot=L.outline.filter(w=>w.width>0),hole=new Path();hole.moveTo(slot[0].x1,slot[0].y1);for(const w of slot)hole.lineTo(w.x2,w.y2);hole.closePath();s.holes.push(hole);return s;
  },[]);
  return <group name="tracker-sht-board" userData={{units:'mm',source:L.source}}>
    {tag('tracker-sht-pcb',<><mesh name="tracker-sht-pcb-solid" position={[-12.7,-.8,8.89]} rotation={[-Math.PI/2,0,0]} castShadow><extrudeGeometry args={[shape,{depth:1.6,bevelEnabled:false,curveSegments:32}]}/><meshStandardMaterial color={color('tracker-sht-pcb','#1f2327')} roughness={.6}/></mesh>{L.text.map((t,i)=><Text key={i} ref={m=>{if(m)m.gpuAccelerateSDF=false;}} raycast={()=>{}} position={at(t.x,t.y,.825)} rotation={[-Math.PI/2,0,0]} font={font} fontSize={t.size*.8} color="#e8e9de">{t.text}</Text>)}</>)}
    {tag('tracker-sht-tracks',<><FlatCopperTracks tracks={topTracks} scale={1} centreX={12.7} centreY={8.89} height={.815} color={color('tracker-sht-tracks','#3a4540')}/><group rotation={[Math.PI,0,0]}><FlatCopperTracks tracks={bottomTracks.map(t=>({...t,y1:String(17.78-+t.y1),y2:String(17.78-+t.y2)}))} scale={1} centreX={12.7} centreY={8.89} height={.815} color={color('tracker-sht-tracks','#3a4540')}/></group></>)}
    {tag('tracker-sht-mounts',<>{trackerShtPads.filter(p=>p.element!=='JP1').flatMap(p=>[-1,1].map(side=><mesh key={p.element+side} position={at(p.x,p.y,side*.815)} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[p.drill/2,p.diameter/2,32]}/><meshStandardMaterial color={color('tracker-sht-mounts','#b5a476')} metalness={.7} roughness={.3} side={2}/></mesh>))}</>)}
    {trackerShtPads.filter(p=>p.element==='JP1').map(p=>{const id='tracker-sht-header-'+p.pad;return tag(id,<group position={at(p.x,p.y,0)}>{[-1,1].map(side=><mesh key={side} position={[0,side*.815,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[p.drill/2,p.diameter/2,24]}/><meshStandardMaterial color={color(id,'#c2aa6e')} metalness={.7} roughness={.3} side={2}/></mesh>)}{headers&&<>{box(id,[0,2.05,0],[2.45,2.45,2.45],'#20242b')}{box(id,[0,2,0],[.64,10,.64],'#c7ae75',.7)}</>}</group>);})}
    {L.elements.filter(e=>['C5','C6','R5','R1','D1','U2','CONN3','CONN4','SJ1'].includes(e.name)).map(e=>{
      const id='tracker-sht-'+e.name,rot='rot'in e?e.rot:undefined,bottom=rot?.includes('M');
      return tag(id,<group position={at(e.x,e.y,bottom?-.82:.82)} rotation={[bottom?Math.PI:0,angle(rot),0]}>
        {e.footprint.smd.map(p=><group key={p.name} position={[p.x,.035,-p.y]} rotation={[0,angle('rot'in p?p.rot:undefined),0]}>{box(id,[0,0,0],[p.dx,.07,p.dy],'#bab6a3',.65)}</group>)}
        {e.name.startsWith('CONN')?<>{box(id,[0,.25,0],[6,.5,4.2],'#282b2d')}{box(id,[0,2.55,0],[6,.5,4.2],'#282b2d')}{box(id,[0,1.4,-1.85],[6,2.5,.5],'#282b2d')}{[-1,1].map(side=><group key={side}>{box(id,[side*2.75,1.4,0],[.5,2.5,4.2],'#282b2d')}</group>)}{[-1.5,-.5,.5,1.5].map(x=><group key={x}>{box(id,[x,.6,0],[.22,.22,3.2],'#b59d66',.8)}</group>)}</>:
        e.name==='U2'?<>{box(id,[0,.45,0],[2.5,.9,2.5],'#b8bfc1',.5)}{e.footprint.smd.filter(p=>p.name!=='THERMAL').map(p=><group key={p.name}>{box(id,[p.x,.12,-p.y],[.6,.2,.25],'#c1c2bd',.7)}</group>)}</>:
        e.name==='SJ1'?null:
        <>{box(id,[0,.3,0],e.name==='R5'?[3.2,.6,1.6]:e.name==='C5'?[2,.6,1.25]:[1.6,.6,.8],e.name.startsWith('C')?'#b69b70':e.name==='D1'?'#acc59b':'#2b2a2b')}{e.name==='D1'&&<mesh position={[0,.62,0]}><boxGeometry args={[1,.04,.55]}/><meshStandardMaterial color={color(id,'#689e55')} emissive="#57d26b" emissiveIntensity={powered?1:0}/></mesh>}{[-1,1].map(side=><group key={side}>{box(id,[side*(e.name==='C5'?.9:e.name==='R5'?1.4:.65),.3,0],[.25,.64,e.name==='C5'?1.26:e.name==='R5'?1.61:.81],'#b9bdbf',.7)}</group>)}</>}
      </group>);
    })}
    {tag('tracker-sht-filter',<group position={at(12.7635,10.3505,1.8)}>{box('tracker-sht-filter',[0,0,0],[1.75,.12,1.75],'#e6e8e5')}{Array.from({length:36},(_,i)=><mesh key={i} position={[(i%6-2.5)*.25,.065,(Math.floor(i/6)-2.5)*.25]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.033,6]}/><meshStandardMaterial color={color('tracker-sht-filter','#c2c9c7')}/></mesh>)}</group>)}
  </group>;
}
