import {useMemo,useRef,useEffect,type ReactNode,type RefObject} from 'react';
import {useFrame} from '@react-three/fiber';
import {BufferGeometry,Float32BufferAttribute,Vector2,Vector3,Mesh,Shape,Path,Group} from 'three';
import ClassroomBreadboard from './ClassroomBreadboard';
import {trackerHeadWireCurve} from './TrackerSensorHead';
import {trackerDividerChannels as channels,trackerDividerOrigin,trackerDividerTies,trackerDividerAdvance,trackerDividerPose,trackerDividerVisible,trackerDividerHole,trackerDividerRail,trackerDividerPaths,trackerGroundCurve,type TrackerDividerAssembly,type TrackerDividerPose} from '../data/solar-tracker-divider';
const rings=120,sides=8;
function makeJacket(){const g=new BufferGeometry(),indices=[];g.setAttribute('position',new Float32BufferAttribute(new Float32Array((rings+1)*(sides+1)*3),3));g.setAttribute('normal',new Float32BufferAttribute(new Float32Array((rings+1)*(sides+1)*3),3));for(let i=0;i<rings;i++)for(let j=0;j<sides;j++){const a=i*(sides+1)+j,b=a+sides+1;indices.push(a,b,a+1,b,b+1,a+1);}g.setIndex(indices);return g;}
export function updateTrackerGroundGeometry(g:BufferGeometry,channel:number,ends:readonly[number,number]){
 const curve=trackerGroundCurve(channel,ends),p=g.attributes.position,n=g.attributes.normal,a=curve.v0,b=curve.v2,normal=new Vector3(-(b.z-a.z),0,b.x-a.x).normalize(),point=new Vector3(),tangent=new Vector3(),binormal=new Vector3();
 for(let i=0;i<=rings;i++){const t=i/rings;curve.getPoint(t,point);curve.getTangent(t,tangent);binormal.crossVectors(tangent,normal).normalize();for(let j=0;j<=sides;j++){const theta=j/sides*Math.PI*2,nx=normal.x*Math.cos(theta)+binormal.x*Math.sin(theta),ny=normal.y*Math.cos(theta)+binormal.y*Math.sin(theta),nz=normal.z*Math.cos(theta)+binormal.z*Math.sin(theta),index=i*(sides+1)+j;p.setXYZ(index,point.x+nx*.42,point.y+ny*.42,point.z+nz*.42);n.setXYZ(index,nx,ny,nz);}}
 p.needsUpdate=true;n.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere();g.userData={length:curve.getLength(),ends:[...ends]};
}
function guardedRay(this:Mesh,raycaster:Parameters<Mesh['raycast']>[0],hits:Parameters<Mesh['raycast']>[1]){let p:Group|Mesh|null=this;while(p){if(!p.visible)return;p=p.parent as Group|null;}Mesh.prototype.raycast.call(this,raycaster,hits);}
export default function TrackerDividerBench({assembly,selected='',choose=()=>{},cutaway=false,controlled=false,onBoundary=()=>{}}:{assembly:RefObject<TrackerDividerAssembly>;selected?:string;choose?:(id:string)=>void;cutaway?:boolean;controlled?:boolean;onBoundary?:()=>void}){
 const root=useRef<Group>(null),last=useRef<TrackerDividerPose|null>(null),contacts=useRef(''),initial=trackerDividerPose(assembly.current);
 const geometry=useMemo(()=>channels.map((_,i)=>{const g=makeJacket();updateTrackerGroundGeometry(g,i,initial.ends[i]);return g;}),[]);
 const resistorLeads=useMemo(()=>channels.map(c=>c.resistorHoles.map((hole,i)=>{const target=trackerDividerHole(hole),sign=i===0?-1:1;return trackerHeadWireCurve([[0,14.6,sign*3.1],[0,14.6,target[2]],[0,6,target[2]]]);})),[]);
 const profile=useMemo(()=>[[0,-3.15],[.7,-3.15],[.95,-2.8],[1.05,-2.35],[1.05,2.35],[.95,2.8],[.7,3.15],[0,3.15]].map(([x,y])=>new Vector2(x,y)),[]);
 const boot=useMemo(()=>{const s=new Shape();s.absarc(0,0,.62,0,Math.PI*2,false);const h=new Path();h.absarc(0,0,.43,0,Math.PI*2,true);s.holes.push(h);return s;},[]);
 useEffect(()=>()=>geometry.forEach(g=>g.dispose()),[geometry]);
 useFrame((_,dt)=>{if(!root.current)return;const before=assembly.current,next=controlled?before:trackerDividerAdvance(before,document.hidden?0:Math.min(100,dt*1000));assembly.current=next;const pose=trackerDividerPose(next),visible=trackerDividerVisible(next);
  for(let i=0;i<4;i++){const c=channels[i],resistor=root.current.getObjectByName(c.resistorId)!;resistor.position.y=pose.resistors[i];resistor.visible=visible.has(c.resistorId);for(const[end,suffix]of[[0,'tie-end'],[1,'rail-end']] as const){const tip=root.current.getObjectByName(c.wireId+'-'+suffix)!;tip.position.y=pose.ends[i][end];tip.visible=visible.has(c.wireId);}const jacket=root.current.getObjectByName(c.wireId)!;jacket.visible=visible.has(c.wireId);if(!last.current||pose.ends[i].some((v,j)=>v!==last.current!.ends[i][j]))updateTrackerGroundGeometry(geometry[i],i,pose.ends[i]);}
  root.current.userData={pose,assembly:next};last.current=pose;const signature=trackerDividerPaths(pose).map(p=>`${p.resistor}/${p.tie}/${p.rail}`).join('|'),changed=signature!==contacts.current;contacts.current=signature;if(before.completed!==next.completed||changed)onBoundary();
 },-.2);
 const c=(id:string,color:string)=>selected===id?'#b78be8':color;
 const part=(id:string,node:ReactNode)=><group key={id} name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>{node}</group>;
 return <group name="tracker-divider-bench" position={trackerDividerOrigin}>
  <ClassroomBreadboard bench="switch" origin={[0,0,0]} idPrefix="tracker-bb-" ties={trackerDividerTies} selected={selected} choose={choose} cutaway={cutaway} cpuGlyphs/>
  <group ref={root} name="tracker-divider-actors">
  {channels.map((ch,i)=>part(ch.resistorId,<group position={[trackerDividerHole(ch.resistorHoles[0])[0],0,0]}>
   <mesh name={ch.resistorId+'-body'} position={[0,14.6,0]} rotation={[Math.PI/2,0,0]} castShadow raycast={guardedRay}><latheGeometry args={[profile,32]}/><meshStandardMaterial color={c(ch.resistorId,'#c5aa7c')} roughness={.6}/></mesh>
   {['#714126','#242629','#d77839','#baa264'].map((color,n)=><mesh key={n} position={[0,14.6,[-1.8,-.9,0,1.9][n]]} rotation={[Math.PI/2,0,0]} raycast={guardedRay}><cylinderGeometry args={[1.065,1.065,.38,32]}/><meshStandardMaterial color={c(ch.resistorId,color)} roughness={.5} metalness={n===3?.45:0}/></mesh>)}
   {resistorLeads[i].map((curve,j)=><group key={j}><mesh raycast={guardedRay}><tubeGeometry args={[curve,50,.275,10,false]}/><meshStandardMaterial color={c(ch.resistorId,'#bdc3c7')} metalness={.8} roughness={.3}/></mesh><mesh position={[0,6,trackerDividerHole(ch.resistorHoles[j])[2]]} rotation={[Math.PI/2,0,0]} raycast={guardedRay}><circleGeometry args={[.275,20]}/><meshStandardMaterial color={c(ch.resistorId,'#bdc3c7')} metalness={.8} roughness={.3}/></mesh></group>)}
  </group>))}
  {channels.map((ch,i)=>part(ch.wireId,<mesh geometry={geometry[i]} castShadow raycast={guardedRay}><meshStandardMaterial color={c(ch.wireId,'#343842')} roughness={.62}/></mesh>))}
  {channels.flatMap(ch=>(['tie-end','rail-end'] as const).map((suffix,end)=>{const id=ch.wireId+'-'+suffix,p=end===0?trackerDividerHole(ch.returnHole):trackerDividerRail(ch.slot);return part(id,<group position={[p[0],0,p[2]]}>
   <mesh position={[0,8.6,0]} raycast={guardedRay}><cylinderGeometry args={[.26,.26,5.2,16]}/><meshStandardMaterial color={c(id,'#bbc2c7')} metalness={.8} roughness={.28}/></mesh>
   <mesh position={[0,10,0]} rotation={[-Math.PI/2,0,0]} raycast={guardedRay}><extrudeGeometry args={[boot,{depth:1.8,bevelEnabled:false,curveSegments:24}]}/><meshStandardMaterial color={c(id,'#333640')} roughness={.6}/></mesh>
  </group>);} ))}
  </group>
 </group>;
}
