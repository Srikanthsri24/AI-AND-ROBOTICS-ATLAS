import {useMemo,useRef,useLayoutEffect,type ReactNode} from 'react';
import {useFrame,type ThreeEvent} from '@react-three/fiber';
import {Text} from '@react-three/drei';
import {Box3,Group,Matrix4,Path,Quaternion,Shape,Vector2,Vector3} from 'three';
import {lineChassis as C,lineCradles,lineUnoMounts,lineSensorMounts} from '../data/line-chassis-layout';
import {linePowerMounts} from '../data/line-power-layout';
import {lineDriverMounts} from '../data/line-driver-layout';
import {lineMechanicalPose,type LineMechanicalState} from '../data/line-chassis-assembly';
import {BluetoothCarWheel} from './BluetoothCarMechanics';
import {pickDriveD} from '../data/pick-rover-drive-hub';

type P=[number,number,number];type Pick=(id:string,e?:ThreeEvent<MouseEvent>)=>void;
const font=new URL('./fonts/NotoSans-Regular.ttf',document.baseURI).href;
const options=new Map<number,{depth:number;bevelEnabled:boolean;curveSegments:number}>();
const opt=(depth:number)=>{if(!options.has(depth))options.set(depth,{depth,bevelEnabled:false,curveSegments:48});return options.get(depth)!;};
const shaftQ=new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(new Vector3(0,1,0),new Vector3(0,0,1),new Vector3(1,0,0)));
function rectangle(w:number,h:number){const s=new Shape();s.moveTo(-w/2,-h/2);s.lineTo(w/2,-h/2);s.lineTo(w/2,h/2);s.lineTo(-w/2,h/2);s.closePath();return s;}
function hole(s:Shape,x:number,y:number,r:number){const h=new Path();h.absarc(x,y,r,0,Math.PI*2,true);s.holes.push(h);}
function ring(r:number,bore=0,hex=false){const s=new Shape();if(hex){for(let i=0;i<6;i++){const a=i*Math.PI/3;i?s.lineTo(r*Math.cos(a),r*Math.sin(a)):s.moveTo(r,0);}s.closePath();}else s.absarc(0,0,r,0,Math.PI*2,false);if(bore)hole(s,0,0,bore);return s;}
export function LineMechanicalPlacement({id,state,children,inspectionOffset}:{id:string;state?:{current:LineMechanicalState};children:ReactNode;inspectionOffset?:P}){
 const ref=useRef<Group>(null),pivot=useRef<Vector3|null>(null);useFrame(()=>{if(!ref.current)return;const g=ref.current;if(!state){g.visible=true;g.matrixAutoUpdate=false;g.matrix.makeTranslation(...(inspectionOffset??[0,0,0]as P));g.matrixWorldNeedsUpdate=true;return;}const p=lineMechanicalPose(state.current,id);if(!pivot.current){g.updateWorldMatrix(true,true);pivot.current=new Box3().setFromObject(g,true).getCenter(new Vector3());}g.visible=p.visible;g.matrixAutoUpdate=false;const axis=id.startsWith('lf-drive-')?new Vector3(1,0,0):new Vector3(0,1,0),q=new Quaternion().setFromAxisAngle(axis,p.turn),v=pivot.current;g.matrix.makeTranslation(...p.offset).multiply(new Matrix4().makeTranslation(v.x,v.y,v.z)).multiply(new Matrix4().makeRotationFromQuaternion(q)).multiply(new Matrix4().makeTranslation(-v.x,-v.y,-v.z));g.matrixWorldNeedsUpdate=true;},-.35);
 return <group ref={ref} name={id+'-placement'} userData={{placementId:id}}>{children}</group>;
}
/** Instance-local highlight includes the actual raised tread and trim. */
function LineTyre(props:{hubBore:Path;spin:number;selected:boolean;name:string}){
 const root=useRef<Group>(null),base=useRef(new Map<any,any>());
 useLayoutEffect(()=>{root.current?.traverse((o:any)=>{if(!o.isMesh)return;for(const material of Array.isArray(o.material)?o.material:[o.material]){if(!material.color)continue;if(!base.current.has(material))base.current.set(material,material.color.clone());material.color.copy(props.selected?base.current.get(material).clone().set('#bd95f4'):base.current.get(material));}});},[props.selected]);
 return <group ref={root}><BluetoothCarWheel {...props} selected={false}/></group>;
}
/** The detailed 65 mm tyre/hub is a reused physical part. The notched chassis,
 * drive cradles, nose/cable window, sensor posts and placement ledger are specific
 * to this line follower. All contact/retention openings are real geometry. */
export default function LineChassisHardware({selected,choose,state,leftAngle=0,rightAngle=0,casterRoll=0,inspectShaft=null}:{inspectShaft?:'left'|'right'|null;selected:string;choose:Pick;state?:{current:LineMechanicalState};leftAngle?:number;rightAngle?:number;casterRoll?:number}){
 const shapes=useMemo(()=>{
  const deck=new Shape();const points=[[-65,-100],[65,-100],[65,-62],[34,-62],[34,30],[65,30],[65,62],[15,62],[15,88],[-15,88],[-15,62],[-65,62],[-65,30],[-34,30],[-34,-62],[-65,-62]];
  points.forEach(([x,z],i)=>i?deck.lineTo(x,-z):deck.moveTo(x,-z));deck.closePath();
  const window=new Path();[[-7.7,63],[-7.7,74],[7.7,74],[7.7,63]].forEach(([x,z],i)=>i?window.lineTo(x,-z):window.moveTo(x,-z));window.closePath();deck.holes.push(window);
  for(const c of lineCradles)hole(deck,c.side*C.flangeX,-c.z,1.1);
  for(const m of [...lineUnoMounts,...lineSensorMounts,...lineDriverMounts,...linePowerMounts])hole(deck,m.x,-m.z,1.1);
  hole(deck,0,-C.casterZ,3.1);
  const flange=rectangle(18,8),notchedFlange=new Shape();[[-9,-4],[9,-4],[9,4],[2.15,4],[2.15,-.45],[-2.65,-.45],[-2.65,4],[-9,4]].forEach(([x,y],i)=>i?notchedFlange.lineTo(x,y):notchedFlange.moveTo(x,y));notchedFlange.closePath();for(const s of[flange,notchedFlange]){hole(s,-5.5,0,1.1);hole(s,6.5,0,1.1);}
  const clamp=rectangle(32.75,8);for(const x of[-13.875,13.875])hole(clamp,x,0,1.1);
  const post=ring(2.6,1.1),washer=ring(5,1.05),nut=ring(2.3,1.1,true),stemNut=ring(5.5,3.05,true),stemWasher=ring(5,3.1);
  const head=ring(1.9),crossHead=ring(1.9),cut=new Path();for(const[i,[x,y]]of[[-.25,-1.2],[-.25,-.25],[-1.2,-.25],[-1.2,.25],[-.25,.25],[-.25,1.2],[.25,1.2],[.25,.25],[1.2,.25],[1.2,-.25],[.25,-.25],[.25,-1.2]].entries())i?cut.lineTo(x,y):cut.moveTo(x,y);cut.closePath();crossHead.holes.push(cut);
  const shaftBody=pickDriveD(new Shape(),1.8,1.2),shaftTip=pickDriveD(new Shape(),1.8,1.2);hole(shaftTip,0,0,.95);
  const fork=rectangle(8,20);hole(fork,0,-7,1.3);const forkTop=rectangle(16.6,8);hole(forkTop,0,0,3.1);
  const caster=[[1.3,-4.5],[8,-4.5],[9.8,-3],[10,-2],[10,2],[9.8,3],[8,4.5],[1.3,4.5],[1.3,-4.5]].map(v=>new Vector2(...v as[number,number]));
  return{deck,flange,notchedFlange,clamp,post,pillarBase:ring(2.5),pillarTop:ring(2.5,1.1),unoPost:ring(4/Math.sqrt(3),1.1,true),washer,nut,head,crossHead,shaftBody,shaftTip,fork,forkTop,caster,stemNut,stemWasher,bearing:ring(4.5,3.1),axleNut:ring(2.35,1.25,true),axleWasher:ring(2.2,1.25)};
 },[]);
 const radial=C.wheelRadius/Math.hypot(.65,(.062*Math.cos(.3)+.205*Math.sin(.3))/2),axial=C.wheelWidth/.45,shaftRoot=C.wheelX-.215*axial,hubFace=C.wheelX+.215*axial,shaftEnd=hubFace-.2;
 const bore=useMemo(()=>pickDriveD(new Path(),1.85/radial,1.2/radial),[radial]);
 const mat=(id:string,color:string,metalness=0)=>({color:selected===id?'#bd95f4':color,metalness,roughness:metalness?.33:.63});
 const tag=(id:string,node:ReactNode)=><group key={id} name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id,e);}}>{node}</group>;
 const place=(id:string,node:ReactNode)=>{const key=inspectShaft,side=key==='left'?-1:1,withdrawal=key&&id===`lf-drive-${key}-wheel`?28:key&&id===`lf-drive-${key}-washer`?35:key&&id===`lf-drive-${key}-screw`?40:0;return <LineMechanicalPlacement key={id} {...{id,state}} inspectionOffset={[side*withdrawal,0,0]}>{node}</LineMechanicalPlacement>;};
 const box=(id:string,at:P,size:P,color:string,metalness=0)=><mesh name={id+'-solid'} position={at} castShadow><boxGeometry args={size}/><meshStandardMaterial {...mat(id,color,metalness)}/></mesh>;
 const cyl=(id:string,at:P,r:number,length:number,color:string,axis:'x'|'y'|'z'='y',segments=40)=><mesh name={id+'-cylinder'} position={at} rotation={axis==='x'?[0,0,Math.PI/2]:axis==='z'?[Math.PI/2,0,0]:undefined} castShadow><cylinderGeometry args={[r,r,length,segments]}/><meshStandardMaterial {...mat(id,color,.75)}/></mesh>;
 const ex=(id:string,s:Shape,at:P,depth:number,axis:'x'|'y'|'z'='y',color='#aeb8c1',metalness=.7)=><mesh name={id+'-extrusion'} position={at} rotation={axis==='y'?[-Math.PI/2,0,0]:axis==='x'?[0,Math.PI/2,0]:undefined} castShadow><extrudeGeometry args={[s,opt(depth)]}/><meshStandardMaterial {...mat(id,color,metalness)}/></mesh>;
 const screw=(id:string,at:P,length:number,up=false)=>tag(id,<group position={at} rotation={up?[Math.PI,0,0]:undefined}>{cyl(id,[0,-length/2,0],1,length,'#b4bdc5')}{ex(id,shapes.head,[0,0,0],.7)}{ex(id,shapes.crossHead,[0,.7,0],.7)}</group>);
 return <group name="lf-specific-chassis" userData={{inspectionShaft:inspectShaft}}>
 {tag('lf-chassis-deck',<><mesh name="lf-chassis-deck-solid" position={[0,C.bottom,0]} rotation={[-Math.PI/2,0,0]} castShadow receiveShadow><extrudeGeometry args={[shapes.deck,opt(3)]}/><meshStandardMaterial {...mat('lf-chassis-deck','#46576a',.28)} roughness={.43}/></mesh><Text raycast={()=>{}} ref={m=>{if(m)m.gpuAccelerateSDF=false;}} position={[0,33.03,45]} rotation={[-Math.PI/2,0,0]} font={font} fontSize={3} color="#e4e0ef">LINE LAB · 03</Text></>)}
 {lineCradles.map(c=>{const id='lf-cradle-'+c.key,flangeBolt=id+'-deck-bolt',nut=id+'-deck-nut',clamp='lf-clamp-'+c.key;return <group key={id}>
  {place(id,tag(id,<group position={[0,0,c.z]} scale={[c.side,1,1]}>{ex(id,c.side>0&&c.z>0?shapes.notchedFlange:shapes.flange,[32,29,0],1)}{box(id,[52.5,20.9,0],[32.5,1.2,8],'#b2bec8',.7)}{[C.cradleInnerX,C.cradleOuterX].map(x=><group key={x} position={[x,21.5,0]}>{ex(id,shapes.pillarBase,[0,0,0],7,'y')}{ex(id,shapes.pillarTop,[0,7,0],8,'y')}{/* Rounded bored pillars leave the gearbox side clear. */}</group>)}</group>))}
  {place(flangeBolt,screw(flangeBolt,[c.side*C.flangeX,33,c.z],8))}
  {place(nut,tag(nut,ex(nut,shapes.nut,[c.side*C.flangeX,27,c.z],2)))}
  {place(clamp,tag(clamp,<group position={[c.side*52.375,36.5,c.z]}>{ex(clamp,shapes.clamp,[0,0,0],1.2)}</group>))}
  {['inner','outer'].map(k=>{const id=clamp+'-'+k+'-screw',x=k==='inner'?C.cradleInnerX:C.cradleOuterX;return place(id,screw(id,[c.side*x,37.7,c.z],8));})}
 </group>;})}
 {(['left','right']as const).map(key=>{return <group key={key}>{place('lf-'+key+'-motor-kit',<group position={[(key==='left'?-1:1)*C.motorX,C.motorY,0]}>
 {tag(`lf-drive-${key}-case`,<>{box(`lf-drive-${key}-case`,[0,0,0],[22.5,15,45],'#e2b62b')}{box(`lf-drive-${key}-case`,[0,2,-15],[21.5,11,17.5],'#e7bf40')}{[-7,7].map(z=><group key={z}>{box(`lf-drive-${key}-case`,[0,0,z],[22.7,15.2,1.3],'#cd9c25')}</group>)}{cyl(`lf-drive-${key}-case`,[(key==='left'?-1:1)*(11.25+(shaftRoot-C.motorX-11.25)/2),3.5,0],5.1,shaftRoot-C.motorX-11.25,'#d8cdb1','x')}{[-16.5,16.5].map(z=><group key={z}>{cyl(`lf-drive-${key}-case`,[(key==='left'?-1:1)*11.4,1.25,z],1.4,1,'#9ba5ad','x',20)}</group>)}</>)}
 {tag(`lf-drive-${key}-can`,<>{cyl(`lf-drive-${key}-can`,[0,0,-34.5],7,24,'#aeb7be','z')}{box(`lf-drive-${key}-can`,[0,0,-47.875],[14.5,12.5,2.75],'#303b47')}{box(`lf-drive-${key}-can`,[0,0,-46.5],[.8,7,.12],'#515e6b',.5)}</>)}
 {['positive','negative'].map((p,n)=>tag(`lf-drive-${key}-${p}`,box(`lf-drive-${key}-${p}`,[(n?1:-1)*3.5,0,-50.25],[1.4,3,2],'#bfa66c',.75)))}
 {tag(`lf-drive-${key}-shaft`,<group name={`lf-drive-${key}-shaft-rotation`} position={[(key==='left'?-1:1)*(shaftRoot-C.motorX),3.5,0]} scale={[key==='left'?-1:1,1,1]} rotation={[key==='left'?leftAngle:rightAngle,0,0]}><mesh quaternion={shaftQ} castShadow><extrudeGeometry args={[shapes.shaftBody,opt(shaftEnd-shaftRoot-7)]}/><meshStandardMaterial {...mat(`lf-drive-${key}-shaft`,'#d7cdb0')}/></mesh><mesh position={[shaftEnd-shaftRoot-7,0,0]} quaternion={shaftQ} castShadow><extrudeGeometry args={[shapes.shaftTip,opt(7)]}/><meshStandardMaterial {...mat(`lf-drive-${key}-shaft`,'#d7cdb0')}/></mesh></group>)}
 </group>)}
 {place(`lf-drive-${key}-wheel`,tag(`lf-drive-${key}-wheel`,<group position={[(key==='left'?-1:1)*C.wheelX,C.wheelY,0]} scale={[axial,radial,radial]}><LineTyre hubBore={bore} spin={key==='left'?leftAngle:rightAngle} selected={selected===`lf-drive-${key}-wheel`} name={`lf-drive-${key}-wheel-rotation`}/></group>))}
 {place(`lf-drive-${key}-washer`,tag(`lf-drive-${key}-washer`,<group name={`lf-drive-${key}-washer-rotation`} position={[(key==='left'?-1:1)*hubFace,C.wheelY,0]} scale={[key==='left'?-1:1,1,1]}>{ex(`lf-drive-${key}-washer`,shapes.washer,[0,0,0],.7,'x')}</group>))}
 {place(`lf-drive-${key}-screw`,tag(`lf-drive-${key}-screw`,<group name={`lf-drive-${key}-screw-rotation`} position={[(key==='left'?-1:1)*hubFace,C.wheelY,0]} scale={[key==='left'?-1:1,1,1]}>{cyl(`lf-drive-${key}-screw`,[-2.65,0,0],.9,6.7,'#b4bdc5','x')}{ex(`lf-drive-${key}-screw`,shapes.head,[.7,0,0],.7,'x')}{ex(`lf-drive-${key}-screw`,shapes.crossHead,[1.4,0,0],.7,'x')}</group>))}
 </group>;})}
 {place('lf-caster-kit',<group position={[0,0,C.casterZ]}>
 <group name="lf-caster-swivel">{tag('lf-caster-fork',<>{[-1,1].map(side=><group key={side}>{ex('lf-caster-fork',shapes.fork,[side*6.8-1.5,17,0],3,'x')}</group>)}{ex('lf-caster-fork',shapes.forkTop,[0,23.5,0],3)}</>)}
 {tag('lf-caster-wheel',<mesh name="lf-caster-wheel-solid" position={[0,10,0]} rotation={[casterRoll,0,Math.PI/2]} castShadow><latheGeometry args={[shapes.caster,48]}/><meshStandardMaterial {...mat('lf-caster-wheel','#2d3742')}/></mesh>)}
 {tag('lf-caster-axle',<>{cyl('lf-caster-axle',[1.5,10,0],1.2,19.6,'#aeb8c1','x')}{cyl('lf-caster-axle',[-8.9,10,0],2.35,1.2,'#aeb8c1','x',6)}</>)}
 {tag('lf-caster-axle-washer',ex('lf-caster-axle-washer',shapes.axleWasher,[8.3,10,0],.5,'x'))}
 {tag('lf-caster-axle-nut',ex('lf-caster-axle-nut',shapes.axleNut,[8.8,10,0],2,'x'))}
 </group>{tag('lf-caster-bearing',ex('lf-caster-bearing',shapes.bearing,[0,26.5,0],3.5))}
 {tag('lf-caster-stem',<>{cyl('lf-caster-stem',[0,30.3,0],3,16,'#aeb8c1')}{cyl('lf-caster-stem',[0,22.9,0],4.5,1.2,'#aeb8c1','y',6)}</>)}
 </group>)}
 {place('lf-caster-top-washer',tag('lf-caster-top-washer',ex('lf-caster-top-washer',shapes.stemWasher,[0,33,C.casterZ],.7)))}
 {place('lf-caster-stem-nut',tag('lf-caster-stem-nut',ex('lf-caster-stem-nut',shapes.stemNut,[0,33.7,C.casterZ],3)))}
 {lineUnoMounts.map(m=><group key={m.id}>{place(m.id+'-post',tag(m.id+'-post',ex(m.id+'-post',shapes.unoPost,[m.x,33,m.z],8,'y','#d7d4c7',0)))}{place(m.id+'-base-screw',screw(m.id+'-base-screw',[m.x,30,m.z],6,true))}{place(m.id+'-screw',screw(m.id+'-screw',[m.x,42.6,m.z],6))}</group>)}
 {lineSensorMounts.map(m=><group key={m.id}>{place(m.id+'-post',tag(m.id+'-post',ex(m.id+'-post',shapes.post,[m.x,7.52,m.z],22.48,'y','#d7d4c7',0)))}{place(m.id+'-top-screw',screw(m.id+'-top-screw',[m.x,33,m.z],8))}{place(m.id+'-bottom-screw',screw(m.id+'-bottom-screw',[m.x,6.5,m.z],7,true))}</group>)}
 </group>;
}
