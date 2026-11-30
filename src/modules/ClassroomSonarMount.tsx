import{memo,useMemo,type ReactNode}from'react';
import{RoundedBox}from'@react-three/drei';
import{Shape,Path,CatmullRomCurve3,Vector3}from'three';
import{classroomSonarMount as d}from'../data/classroom-sonar-mount';
function ClassroomSonarMount({selected,choose}:{selected:string;choose:(id:string)=>void}){
 const geometry=useMemo(()=>{
  const annulus=(outer:number,inner:number)=>{const s=new Shape();s.absarc(0,0,outer,0,Math.PI*2,false);const h=new Path();h.absarc(0,0,inner,0,Math.PI*2,true);s.holes.push(h);return s;};
  const hex=(radius:number,hole=0)=>{const s=new Shape();for(let i=0;i<6;i++){const a=i*Math.PI/3;i?s.lineTo(radius*Math.cos(a),radius*Math.sin(a)):s.moveTo(radius*Math.cos(a),radius*Math.sin(a));}s.closePath();if(hole){const p=new Path();p.absarc(0,0,hole,0,Math.PI*2,true);s.holes.push(p);}return s;};
  const posts=[-20,20].map(x=>{const s=new Shape();s.moveTo(-d.postWidth/2,d.postBottom);s.lineTo(d.postWidth/2,d.postBottom);s.lineTo(d.postWidth/2,d.postTop);s.lineTo(-d.postWidth/2,d.postTop);s.closePath();for(const h of d.holes.filter(h=>h.x===x)){const p=new Path();p.absarc(0,h.y,d.postBoreRadius,0,Math.PI*2,true);s.holes.push(p);}return{x,shape:s};});
  const length=d.shaftFront-d.shaftBack,run=length-.1,turns=run/d.threadPitch,count=Math.ceil(turns*16),points=Array.from({length:count+1},(_,i)=>{const t=i/count,a=t*turns*Math.PI*2;return new Vector3(d.threadRadius*Math.cos(a),d.threadRadius*Math.sin(a),.05+run*t);});
  return{posts,spacer:annulus(d.spacerOuter,d.spacerInner),washer:annulus(d.washerOuter,d.washerInner),head:hex(d.headRadius),nut:hex(d.nutRadius,d.nutBoreRadius),thread:new CatmullRomCurve3(points),threadSegments:count,postOptions:{depth:d.postFront-d.postBack,bevelEnabled:false,curveSegments:32},spacerOptions:{depth:d.boardBack-d.postFront,bevelEnabled:false,curveSegments:32},washerOptions:{depth:d.washerFront-d.washerBack,bevelEnabled:false,curveSegments:32},headOptions:{depth:d.headFront-d.headBack,bevelEnabled:false},nutOptions:{depth:d.nutFront-d.nutBack,bevelEnabled:false,curveSegments:32}};
 },[]);
 const mat=(id:string,c:string,metal=0)=><meshStandardMaterial color={selected===id?'#c4a2ff':c} metalness={metal} roughness={metal?.28:.62}/>,part=(id:string,node:ReactNode)=><group key={id} name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id)}}>{node}</group>;
 return <group name="class-sonar-mount">
 {part('class-sonar-support',<><RoundedBox name="class-sonar-foot" position={[0,3,-307]} args={[65,6,45]} radius={.65} smoothness={2} castShadow receiveShadow>{mat('class-sonar-support','#69597a')}</RoundedBox>{geometry.posts.map(p=><mesh name={'class-sonar-post-'+p.x} key={p.x} position={[p.x,0,d.postBack]} castShadow><extrudeGeometry args={[p.shape,geometry.postOptions]}/>{mat('class-sonar-support','#7f899c',.65)}</mesh>)}</>)}
 {d.holes.map(h=><group key={h.i} name={'class-sonar-fixing-'+h.i} position={[h.x,h.y,0]}>
 {part('class-sonar-spacer-'+h.i,<mesh name={'class-sonar-spacer-'+h.i+'-solid'} position={[0,0,d.postFront]} castShadow><extrudeGeometry args={[geometry.spacer,geometry.spacerOptions]}/>{mat('class-sonar-spacer-'+h.i,'#ded8ca')}</mesh>)}
 {part('class-sonar-washer-'+h.i,<mesh name={'class-sonar-washer-'+h.i+'-solid'} position={[0,0,d.washerBack]}><extrudeGeometry args={[geometry.washer,geometry.washerOptions]}/>{mat('class-sonar-washer-'+h.i,'#b3bec9',.8)}</mesh>)}
 {part('class-sonar-screw-'+h.i,<><mesh name={'class-sonar-shaft-'+h.i} position={[0,0,(d.shaftBack+d.shaftFront)/2]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[d.shaftCoreRadius,d.shaftCoreRadius,d.shaftFront-d.shaftBack,24]}/>{mat('class-sonar-screw-'+h.i,'#adb9c6',.8)}</mesh><mesh name={'class-sonar-thread-'+h.i} position={[0,0,d.shaftBack]}><tubeGeometry args={[geometry.thread,geometry.threadSegments,d.threadTubeRadius,8,false]}/>{mat('class-sonar-screw-'+h.i,'#c2cbd3',.8)}</mesh><mesh name={'class-sonar-head-'+h.i} position={[0,0,d.headBack]} castShadow><extrudeGeometry args={[geometry.head,geometry.headOptions]}/>{mat('class-sonar-screw-'+h.i,'#b9c4ce',.8)}</mesh></>)}
 {part('class-sonar-nut-'+h.i,<mesh name={'class-sonar-nut-'+h.i+'-solid'} position={[0,0,d.nutBack]} castShadow><extrudeGeometry args={[geometry.nut,geometry.nutOptions]}/>{mat('class-sonar-nut-'+h.i,'#b3bfcb',.8)}</mesh>)}
 </group>)}
 </group>;
}
export default memo(ClassroomSonarMount);
