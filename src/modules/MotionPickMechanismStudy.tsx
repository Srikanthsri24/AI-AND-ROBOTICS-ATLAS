import {useEffect,useRef,useState} from 'react';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import {Box3,Vector3,type Group,type Object3D,type PerspectiveCamera} from 'three';
import Mechanism from './MotionPickMechanism';
import Lighting from './MimicStudioLighting';
import Label from './HorizonStudyLabel';
import {trackerSurfaceAnchor} from './tracker-surface-anchor';
import {trackerPointerEvents} from './tracker-pointer-events';
import {motionMechanismParts,motionLiftPose,motionJawPose} from '../data/motion-pick-mechanism';
import './horizon-workshop-study.css';
import './motion-pick-pad-study.css';

const parts=new Map(motionMechanismParts.map(p=>[p.id,p]));
function Engine({selected,lift,jaw}:{selected:string;lift:number;jaw:number}){
 const s=useThree(),anchor=useRef<Group>(null),frames=useRef(0);
 const frame=(id='')=>{
  s.scene.updateMatrixWorld(true);const box=new Box3();s.scene.traverse(o=>{if(id?o.userData.partId===id:o.name==='motion-card-lift-mechanism')box.union(new Box3().setFromObject(o));});if(box.isEmpty())return false;
  const centre=box.getCenter(new Vector3()),direction=(id.startsWith('motion-lift-servo')?new Vector3(-1,.3,.3):id==='motion-jaw-servo-gearcase'?new Vector3(.7,1,.3):id.startsWith('motion-jaw-servo')?new Vector3(.4,-.8,.4):id==='motion-grip-carrier-fasteners'?new Vector3(-1,-.6,-.4):id==='motion-lift-links'?new Vector3(-1,.2,-.6):id?new Vector3(.15,1,.1):new Vector3(1,.7,-1.25)).normalize(),right=new Vector3(0,1,0).cross(direction).normalize(),up=direction.clone().cross(right),camera=s.camera as PerspectiveCamera,tan=Math.tan(camera.fov*Math.PI/360);let distance=8;
  for(const x of[box.min.x,box.max.x])for(const y of[box.min.y,box.max.y])for(const z of[box.min.z,box.max.z]){const v=new Vector3(x,y,z).sub(centre);distance=Math.max(distance,v.dot(direction)+1.25*Math.max(Math.abs(v.dot(right))/(tan*camera.aspect),Math.abs(v.dot(up))/tan));}
  camera.position.copy(centre).addScaledVector(direction,distance);(s.controls as any)?.target.copy(centre);(s.controls as any)?.update();camera.updateMatrixWorld(true);return true;
 };
 useEffect(()=>{frames.current=0;},[s.size.width,s.size.height]);
 useEffect(()=>()=>{if((window as any).__motionMechanism?.scene===s.scene)delete(window as any).__motionMechanism;},[s.scene]);
 useFrame(()=>{
  s.scene.updateMatrixWorld(true);if(frames.current<20){frame();frames.current++;}
  let fontsReady=true;s.scene.traverse(o=>{if('text'in o&&!(o as any).textRenderInfo)fontsReady=false;});
  if(anchor.current){let target:Object3D|null=null;s.scene.traverse(o=>{if(!target&&o.userData.partId===selected)target=o;});const p=target?trackerSurfaceAnchor(target):null;anchor.current.visible=!!p;if(p)anchor.current.position.copy(p);}
  (window as any).__motionMechanism={...s,parts,selected,ready:frames.current>=20&&fontsReady,frame,lift,jaw,pose:motionLiftPose(lift),jawPose:motionJawPose(jaw)};
 },-.01);
 return <group ref={anchor}><Label anchor={anchor} text={parts.get(selected)?.label??''}/></group>;
}

export default function MotionPickMechanismStudy(){
 const [selected,choose]=useState(''),[lift,setLift]=useState(90),[jaw,setJaw]=useState(70),part=parts.get(selected),pose=motionLiftPose(lift),grip=motionJawPose(jaw);
 return <main className="hws motion-pad-study"><span className="hws-kicker">PRIVATE DEVELOPMENT STUDY · CARD LIFT + TENDON GRIPPER</span><h1>See how the lift and jaws move.</h1><p>Two separate micro-servos operate a layered-card lift and a spring-open gripper. Inspect their physical parts, mounting holes and cable routes. These sliders are ideal position requests for fit checks; the complete powered rover and payload dynamics are still being integrated.</p><div className="hws-grid"><section><div className="hws-canvas" style={{height:'min(65vh,600px)',minHeight:360}}><Canvas events={trackerPointerEvents} shadows camera={{position:[140,150,-180],fov:38,near:.1,far:2000}} dpr={[1,1.6]}><color attach="background" args={['#eeedf7']}/><Lighting/><Mechanism {...{selected,choose,lift,jaw}}/><OrbitControls makeDefault enableDamping={false} minDistance={4} maxDistance={1000}/><Engine {...{selected,lift,jaw}}/></Canvas></div><div className="hws-view-tools"><button onClick={()=>{(window as any).__motionMechanism?.frame();}}>Whole mechanism</button><button disabled={!selected} onClick={()=>{(window as any).__motionMechanism?.frame(selected);}}>Selected detail</button></div><div className="motion-pad-controls"><label>Lift request · D9 <output>{lift}°</output><input aria-label="Lift request" type="range" min="70" max="112" value={lift} onChange={e=>setLift(+e.target.value)}/></label><label>Jaw request · D10 <output>{jaw}°</output><input aria-label="Jaw request" type="range" min="70" max="110" value={jaw} onChange={e=>setJaw(+e.target.value)}/></label><div className="hws-view-tools"><button onClick={()=>{setLift(70);setJaw(70);}}>Low and open</button><button onClick={()=>{setLift(110);setJaw(110);}}>Raised and closed</button><button onClick={()=>{setLift(90);setJaw(70);}}>Startup requests</button></div></div></section><article className="hws-inspection"><h2>{part?.label??'Click a real mechanism part'}</h2><p>{part?.description??'Inspect the separate servo housings, drilled card links, retaining hardware, fingers, foam pads and two closing tendons. Selecting a real surface highlights its material.'}</p><div className="motion-pad-preview"><h3>What the geometry shows</h3><dl><dt>Carrier height</dt><dd>{pose.tip[1].toFixed(1)} mm</dd><dt>Cable wound per groove</dt><dd>{grip.takeUp.toFixed(2)} mm</dd><dt>Jaw rotation</dt><dd>{(grip.theta*180/Math.PI).toFixed(1)}°</dd><dt>Inner-face centre gap</dt><dd>{grip.contactGap.toFixed(1)} mm</dd></dl></div><p><strong>Why two tendons?</strong> Each finger has its own closing branch. Both enter the same winding side of the reel at different heights. The right branch uses an extra fixed turn so the same servo rotation winds both cables.</p><p><strong>Why an elastic return?</strong> The reel can pull the tendons, but it cannot push a loose string. The return elements bias the fingers open when the reel pays out.</p><small>This authored SG90-size mechanism uses nominal fit envelopes. It does not claim a tested cardboard strength, payload capacity, servo torque or realistic motor dynamics. The complete assembly and calibration journey will be verified before this guide is published.</small></article></div></main>;
}
