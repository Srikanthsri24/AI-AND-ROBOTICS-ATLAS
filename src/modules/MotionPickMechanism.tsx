import {useMemo,type ReactNode} from 'react';
import {Shape,Path,Vector3,Quaternion,CurvePath,LineCurve3} from 'three';
import Servo from './HorizonServo';
import TendonRig,{type MotionTendonRigApi} from './MotionPickTendonRig';
import {motionMechanism as M,motionLiftPose,motionJawPose,motionJawEyelet,motionJawGuide,motionHornBolts,type MotionPoint} from '../data/motion-pick-mechanism';

const opts={depth:1,bevelEnabled:false,curveSegments:32},depthCache=new Map<number,typeof opts>();
function depthOptions(depth:number){let value=depthCache.get(depth);if(!value){value={...opts,depth};depthCache.set(depth,value);}return value;}
function bore(s:Shape,x:number,y:number,r:number){const p=new Path();p.absarc(x,y,r,0,Math.PI*2,true);s.holes.push(p);}
function rect(w:number,h:number,cx=0,cy=0){const s=new Shape();s.moveTo(cx-w/2,cy-h/2);s.lineTo(cx+w/2,cy-h/2);s.lineTo(cx+w/2,cy+h/2);s.lineTo(cx-w/2,cy+h/2);s.closePath();return s;}
function link(width:number,length:number,r:number){const s=new Shape(),half=width/2;s.moveTo(-half,0);s.absarc(0,0,half,Math.PI,2*Math.PI);s.lineTo(half,length);s.absarc(0,length,half,0,Math.PI);s.closePath();bore(s,0,0,r);return s;}
function cable(points:MotionPoint[]){const c=new CurvePath<Vector3>();for(let i=1;i<points.length;i++)c.add(new LineCurve3(new Vector3(...points[i-1]),new Vector3(...points[i])));return c;}

/** Millimetre-scale single-pivot card lift with a dual-groove closing tendon.
 * Requests are ideal kinematic inputs here; torque/contact dynamics and the
 * electrical leads are composed by the workshop, never implied by this model. */
export default function MotionPickMechanism({lift=90,jaw=70,selected='',choose=()=>{},routing=true,onRoutingReady}:{lift?:number;jaw?:number;selected?:string;choose?:(id:string)=>void;routing?:boolean;onRoutingReady?:(api:MotionTendonRigApi)=>void}){
 const p=motionLiftPose(lift),j=motionJawPose(jaw);
 const shapes=useMemo(()=>{
  const base=rect(82,50);for(const x of[-32,32])for(const z of[-17,17])bore(base,x,z,2.2);
  const tower=rect(28,89,0,44.5);bore(tower,0,77,1.8);
  const arm=link(12,75,1.8),leftArm=link(12,75,2.7);for(const shape of[arm,leftArm]){bore(shape,0,75,1.8);bore(shape,0,65,1.8);}for(const [x,y]of motionHornBolts)bore(leftArm,x,y,.75);
  const carrierTab=rect(20,12,-5,0);bore(carrierTab,0,0,1.8);bore(carrierTab,-10,0,1.8);
  const leftTower=tower.clone();leftTower.holes=[];leftTower.holes.push(rect(12.6,23.6,0,71.5));for(const y of[57.85,85.15])bore(leftTower,0,y,1.1);
  const spacer=new Shape();spacer.absarc(0,0,2.2,0,Math.PI*2);bore(spacer,0,0,1.1);
  const finger=link(8,50,1.15);bore(finger,0,12,.6);
  const palm=rect(84,50,0,12),opening=rect(23.6,12.6,5.5,8);palm.holes.push(opening as unknown as Path);
  for(const x of[-8.15,19.15])bore(palm,x,8,1.1);for(const x of[-36,36])bore(palm,x,20,1.15);
  const horn=new Shape();horn.absarc(0,0,6,0,Math.PI*2);const spline=new Path();for(let n=0;n<40;n++){const a=n*Math.PI/20,r=n%2?1.41:1.56;n?spline.lineTo(r*Math.cos(a),r*Math.sin(a)):spline.moveTo(r*Math.cos(a),r*Math.sin(a));}spline.closePath();horn.holes.push(spline);for(const[x,y]of motionHornBolts)bore(horn,x,y,.75);
  const hub=new Shape();hub.absarc(0,0,2.5,0,Math.PI*2);hub.holes.push(spline.clone());
  const keyhole=(radius:number)=>{const shape=new Shape(),mouth=.22,edge=Math.sqrt(radius**2-mouth**2),a=Math.asin(mouth/radius);shape.moveTo(edge,mouth);shape.absarc(0,0,radius,a,Math.PI*2-a);shape.lineTo(5.4,-mouth);shape.lineTo(5.4,-.4);shape.lineTo(4.6,-.4);shape.lineTo(4.6,.4);shape.lineTo(5.4,.4);shape.lineTo(5.4,mouth);shape.closePath();shape.holes.push(spline.clone());return shape;};const reel=keyhole(5.8),flange=keyhole(6.6);
  return{base,tower,leftTower,arm,leftArm,finger,palm,horn,hub,reel,flange,carrierTab,spacer};
 },[]);
 const pinShapes=useMemo(()=>new Map<number,{washer:Shape;nut:Shape}>(),[]),guideBrace=useMemo(()=>cable([[-8,11.45,-30],[-6,11.45,-32]]),[]);
 const mat=(id:string,color:string,metalness=0)=>({color:selected===id?'#bc95fa':color,metalness,roughness:metalness?.3:.79});
 const owner=(id:string,node:ReactNode)=><group name={id} key={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>{node}</group>;
 const card=(id:string,shape:Shape,position:MotionPoint,rotation:MotionPoint)=><group position={[...position]} rotation={[...rotation]}>{[0,1,2].map(n=><mesh key={n} position={[0,0,n]} castShadow receiveShadow><extrudeGeometry args={[shape,opts]}/><meshStandardMaterial {...mat(id,n===1?'#ac8551':'#d0b38b')}/></mesh>)}</group>;
 const box=(id:string,position:MotionPoint,size:MotionPoint,color:string)=><mesh position={[...position]} castShadow><boxGeometry args={[...size]}/><meshStandardMaterial {...mat(id,color)}/></mesh>;
 const pin=(id:string,position:MotionPoint,length:number,axis:'x'|'y'='y',radius=1,nutDepth=1.6)=>{
  let shapes=pinShapes.get(radius);if(!shapes){const washer=new Shape();washer.absarc(0,0,radius*1.9,0,Math.PI*2);bore(washer,0,0,radius+.12);const nut=new Shape();for(let n=0;n<6;n++){const a=n*Math.PI/3;n?nut.lineTo(radius*1.85*Math.cos(a),radius*1.85*Math.sin(a)):nut.moveTo(radius*1.85,0);}nut.closePath();bore(nut,0,0,radius+.12);shapes={washer,nut};pinShapes.set(radius,shapes);}const{washer,nut}=shapes;
  return <group position={[...position]} rotation={axis==='x'?[0,0,-Math.PI/2]:[0,0,0]}><group name={id+'-screws'}><mesh position={[0,-(.4+nutDepth)/2,0]} castShadow><cylinderGeometry args={[radius,radius,length+.4+nutDepth,24]}/><meshStandardMaterial {...mat(id,'#b8bcc0',.8)}/></mesh><mesh position={[0,length/2+.4,0]}><cylinderGeometry args={[radius*1.8,radius*1.8,.8,24]}/><meshStandardMaterial {...mat(id,'#a9afb8',.8)}/></mesh></group><group name={id+'-washers'}><mesh position={[0,-length/2-.4,0]} rotation={[-Math.PI/2,0,0]}><extrudeGeometry args={[washer,depthOptions(.4)]}/><meshStandardMaterial {...mat(id,'#b7bdc2',.8)}/></mesh></group><group name={id+'-nuts'}><mesh position={[0,-length/2-.4-nutDepth,0]} rotation={[-Math.PI/2,0,0]}><extrudeGeometry args={[nut,depthOptions(nutDepth)]}/><meshStandardMaterial {...mat(id,'#a1aab2',.8)}/></mesh></group></group>;
 };

 const guide=(at:MotionPoint,normal:Vector3)=><mesh position={[...at]} quaternion={new Quaternion().setFromUnitVectors(new Vector3(0,0,1),normal.normalize())}><torusGeometry args={[1.25,.3,10,28]}/><meshStandardMaterial {...mat('motion-grip-guides','#ab8b55',.65)}/></mesh>;
 return <group name="motion-card-lift-mechanism" userData={{units:'mm',authoredTeachingGeometry:true}}>
  {owner('motion-lift-base',card('motion-lift-base',shapes.base,[0,38,0],[-Math.PI/2,0,0]))}
  {owner('motion-lift-towers',<>{[-25.5,22.5].map(x=><group key={x} name={x<0?'motion-lift-tower-left':'motion-lift-tower-right'}>{card('motion-lift-towers',x<0?shapes.leftTower:shapes.tower,[x,38,0],[0,Math.PI/2,0])}{box('motion-lift-towers',[x+1.5,41,0],[3,6,35],'#be9b69')}</group>)}</>)}
  <group name="motion-lift-servo-module" position={[-57.5,M.pivotY,0]} rotation={[0,0,-Math.PI/2]}><Servo partPrefix="motion-lift-servo" selected={selected} choose={choose} pose={lift-110}/></group>
  {owner('motion-lift-servo-mounts',<>{[95.85,123.15].map(y=><group key={y}><mesh name="motion-lift-servo-spacers" position={[-27.5,y,0]} rotation={[0,Math.PI/2,0]}><extrudeGeometry args={[shapes.spacer,depthOptions(2)]}/><meshStandardMaterial {...mat('motion-lift-servo-mounts','#e2d6bd')}/></mesh>{pin('motion-lift-servo-mounts',[-26,y,0],7,'x',.9)}</group>)}</>)}
  {owner('motion-lift-pivot',pin('motion-lift-pivot',[22.5,M.pivotY,0],6,'x',1.55))}
  <group position={[0,M.pivotY,0]} rotation={[p.angle-Math.PI/2,0,0]}>
   <group name="motion-driven-link-subassembly">
   {owner('motion-lift-links',<group name="motion-lift-link-left">{card('motion-lift-links',shapes.leftArm,[-22.5,0,0],[0,Math.PI/2,0])}</group>)}
   {owner('motion-lift-horn',<><group name="motion-lift-horn-body"><mesh position={[-23.7,0,0]} rotation={[0,Math.PI/2,0]}><extrudeGeometry args={[shapes.horn,depthOptions(1.2)]}/><meshStandardMaterial {...mat('motion-lift-horn','#e4ddcc')}/></mesh><mesh position={[-22.5,0,0]} rotation={[0,Math.PI/2,0]}><extrudeGeometry args={[shapes.hub,depthOptions(.8)]}/><meshStandardMaterial {...mat('motion-lift-horn','#e4ddcc')}/></mesh></group>{motionHornBolts.map(([x,y],i)=><group key={i}>{pin('motion-lift-horn',[-21.6,y,-x],4.2,'x',.65,.8)}</group>)}<group name="motion-lift-horn-centre-screw" position={[-21.7,0,0]} rotation={[0,0,-Math.PI/2]}><mesh position={[0,-1.3,0]}><cylinderGeometry args={[.5,.5,2.6,24]}/><meshStandardMaterial {...mat('motion-lift-horn','#b8bcc0',.8)}/></mesh><mesh position={[0,.4,0]}><cylinderGeometry args={[2.1,2.1,.8,32]}/><meshStandardMaterial {...mat('motion-lift-horn','#a9afb8',.8)}/></mesh></group></>)}
   </group>
   {owner('motion-lift-links',<group name="motion-lift-link-right">{card('motion-lift-links',shapes.arm,[19.5,0,0],[0,Math.PI/2,0])}</group>)}
  </group>
  <group position={[...p.tip]} rotation={[p.angle,0,0]}>
   {owner('motion-grip-palm',<>{card('motion-grip-palm',shapes.palm,[0,2,0],[-Math.PI/2,0,0])}{[-25.5,22.5].map(x=><group key={x}>{card('motion-grip-palm',shapes.carrierTab,[x,0,0],[0,Math.PI/2,0])}</group>)}</>)}
   {owner('motion-grip-carrier-fasteners',<>{[-1,1].flatMap(side=>[0,10].map(z=><group key={side+':'+z}>{pin('motion-grip-carrier-fasteners',[side*22.5,0,z],6,'x',1.5)}</group>))}</>)}
   <group name="motion-jaw-servo-module" position={[0,-28,-8]}><Servo partPrefix="motion-jaw-servo" selected={selected} choose={choose} pose={jaw-70}/></group>
   {owner('motion-jaw-servo-mounts',<>{[-8.15,19.15].map(x=><group key={x}>{pin('motion-jaw-servo-mounts',[x,2.5,-8],5,'y',.9)}</group>)}</>)}
   {owner('motion-grip-pivots',<>{[-36,36].map(x=><group key={x}>{pin('motion-grip-pivots',[x,5,-20],6)}</group>)}</>)}
   {([-1,1] as const).map(side=>{const which=side<0?'left':'right',id='motion-grip-finger-'+which,padId='motion-grip-pad-'+which;return <group key={side} position={[side*36,5,-20]} rotation={[0,side*j.theta,0]}>
    {owner(id,<>{card(id,shapes.finger,[0,0,0],[-Math.PI/2,0,0])}<mesh position={[0,(side<0?9.2:12.7)-5,-12]} rotation={[0,Math.PI/2,0]}><torusGeometry args={[.8,.2,8,24]}/><meshStandardMaterial {...mat(id,'#ad8f58',.7)}/></mesh><mesh position={[0,((side<0?9.2:12.7)-6)/2,-12]}><cylinderGeometry args={[.25,.25,(side<0?9.2:12.7)-6,16]}/><meshStandardMaterial {...mat(id,'#ad8f58',.7)}/></mesh></>)}
    {owner(padId,box(padId,[-side*5,-9,-45],[2,20,20],'#697d83'))}
   </group>;})}
   {owner('motion-grip-reel',<group position={[0,0,-8]} rotation={[0,j.turn,0]}><group name="motion-grip-reel-body"><mesh position={[0,6.2,0]} rotation={[-Math.PI/2,0,0]}><extrudeGeometry args={[shapes.reel,depthOptions(7.5)]}/><meshStandardMaterial {...mat('motion-grip-reel','#e7d9b9')}/></mesh>{[7.4,10.2,13.5].map(y=><mesh key={y} position={[0,y-.175,0]} rotation={[-Math.PI/2,0,0]}><extrudeGeometry args={[shapes.flange,depthOptions(.35)]}/><meshStandardMaterial {...mat('motion-grip-reel','#dad0b9')}/></mesh>)}</group><group name="motion-grip-reel-centre-screw"><mesh position={[0,10.25,0]}><cylinderGeometry args={[.5,.5,6.9,24]}/><meshStandardMaterial {...mat('motion-grip-reel','#b8bcc0',.8)}/></mesh><mesh position={[0,14.1,0]}><cylinderGeometry args={[2.1,2.1,.8,32]}/><meshStandardMaterial {...mat('motion-grip-reel','#a9afb8',.8)}/></mesh></group></group>)}
   {routing&&owner('motion-grip-guides',<>{([-1,1] as const).map(side=>{const g=motionJawGuide(side),height=g[1]-1.25-5;return <group key={side} name={side<0?'motion-tendon-guide-left':'motion-tendon-guide-right'}>{guide(g,new Vector3(-side,0,1))}{box('motion-grip-guides',[side*6,5+height/2,-32],[.65,height,.65],'#b99c72')}</group>;})}<group name="motion-tendon-guide-turn">{guide([-6,12.7,-32],new Vector3(-1,0,1))}{box('motion-grip-guides',[-8,8.225,-30],[.65,6.45,.65],'#b99c72')}<mesh><tubeGeometry args={[guideBrace,8,.3,8,false]}/><meshStandardMaterial {...mat('motion-grip-guides','#ab8b55')}/></mesh></group></>)}
   {routing&&<TendonRig {...{jaw,selected,choose}} allFitted={!onRoutingReady} onReady={onRoutingReady}/>}
  </group>
 </group>;
}
