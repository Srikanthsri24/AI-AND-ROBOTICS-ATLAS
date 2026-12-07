import {useEffect,useRef,useState} from 'react';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import {Box3,Vector3,Matrix4,type Mesh,type InstancedMesh,type Group,type Object3D,type PerspectiveCamera} from 'three';
import Chassis from './MotionPickChassis';
import Electronics from './MotionPickElectronics';
import Sources from './MotionPickSources';
import Sonar from './MotionPickSonar';
import Mechanism from './MotionPickMechanism';
import Lighting from './MimicStudioLighting';
import Label from './HorizonStudyLabel';
import {trackerSurfaceAnchor} from './tracker-surface-anchor';
import {trackerPointerEvents} from './tracker-pointer-events';
import {motionChassisParts,motionElectronicsParts} from '../data/motion-pick-rover-layout';
import {motionMechanismParts} from '../data/motion-pick-mechanism';
import {motionSonarParts} from '../data/motion-pick-sonar';
import {motionSourceParts,motionLogicConnected} from '../data/motion-pick-sources';
import './horizon-workshop-study.css';
import './motion-pick-pad-study.css';

const parts=new Map([...motionChassisParts,...motionElectronicsParts,...motionMechanismParts,...motionSonarParts,...motionSourceParts].map(p=>[p.id,p]));
type State={wheelOn:boolean;servoOn:boolean;usbOn:boolean;usbWithdrawal:number;wheelWithdrawal:number;leftAngle:number;rightAngle:number;lift:number;jaw:number;logicPower:boolean};
function Engine({selected,state}:{selected:string;state:State}){
 const s=useThree(),anchor=useRef<Group>(null),frames=useRef(0);
 const frame=(id='',view?:'top'|'under')=>{
  s.scene.updateMatrixWorld(true);const box=new Box3(),targets:Object3D[]=[];s.scene.traverse(o=>{if(id?o.userData.partId===id:o.name==='motion-rover-fit-study'){targets.push(o);box.union(new Box3().setFromObject(o));}});if(box.isEmpty())return false;
  const side=id.includes('left')?-1:1;
  let direction=new Vector3(1,.85,-1.3);
  if(id)direction=new Vector3(.1,1,.1);
  if(id.includes('standoffs'))direction=new Vector3(id.startsWith('motion-uno')?-1:1,.025,-.2);
  if(id==='motion-breadboard-mount')direction=new Vector3(1,.025,.4);
  if(/^motion-(left|right)-(motor|terminal|supports)/.test(id))direction=new Vector3(side,-.65,.7);
  if(/^motion-(left|right)-wheel/.test(id)||id.startsWith('motion-drive-'))direction=new Vector3(side,.2,-.4);
  if(/^motion-drive-.*-shaft$/.test(id))direction=new Vector3(.05,1,.1);
  if(id.startsWith('motion-caster-'))direction=id.endsWith('top-washer')||id.endsWith('stem-nut')?new Vector3(.1,1,.1):new Vector3(.8,-.7,-.5);
  if(id.startsWith('motion-usb-'))direction=new Vector3(-1,-.45,-.2);
  if(id==='motion-uno-usb')direction=new Vector3(-1,.2,.1);
  if(id.startsWith('motion-sonar-'))direction=id==='motion-sonar-controller'||id==='motion-sonar-sleeves'?new Vector3(.4,.1,1):id==='motion-sonar-foot-fasteners'?new Vector3(1,1,.2):new Vector3(.2,.2,-1);
  if(id==='motion-servo-supply-positive'||id==='motion-servo-supply-negative'||id==='motion-wheel-battery-switch')direction=new Vector3(.1,.25,1);
  if(id==='motion-lift-links')direction=new Vector3(-1,.2,-.6);
  if(id==='motion-grip-carrier-fasteners')direction=new Vector3(-1,-.6,-.4);
  if(id.startsWith('motion-lift-servo'))direction=new Vector3(-1,.3,.3);
  if(id.startsWith('motion-jaw-servo'))direction=id.endsWith('gearcase')?new Vector3(.7,1,.3):new Vector3(.4,-.8,.4);
  if(view)direction=view==='top'?new Vector3(0,1,.001):new Vector3(.35,-1,.4);
  direction.normalize();const centre=box.getCenter(new Vector3()),right=new Vector3(0,1,0).cross(direction).normalize(),up=direction.clone().cross(right),camera=s.camera as PerspectiveCamera,tan=Math.tan(camera.fov*Math.PI/360);let distance=8;
  const point=new Vector3(),matrix=new Matrix4();
  for(const target of targets)target.traverse(o=>{const mesh=o as Mesh;if(!mesh.isMesh||'text'in mesh)return;const positions=mesh.geometry.attributes.position;if(!positions)return;const visit=(world:Matrix4)=>{for(let i=0;i<positions.count;i++){point.fromBufferAttribute(positions,i).applyMatrix4(world).sub(centre);distance=Math.max(distance,point.dot(direction)+1.14*Math.max(Math.abs(point.dot(right))/(tan*camera.aspect),Math.abs(point.dot(up))/tan));}};const instances=mesh as InstancedMesh;if(instances.isInstancedMesh){for(let i=0;i<instances.count;i++){instances.getMatrixAt(i,matrix);matrix.premultiply(mesh.matrixWorld);visit(matrix);}}else visit(mesh.matrixWorld);});
  camera.position.copy(centre).addScaledVector(direction,distance);(s.controls as any)?.target.copy(centre);(s.controls as any)?.update();camera.updateMatrixWorld(true);return true;
 };
 useEffect(()=>{frames.current=0;},[s.size.width,s.size.height]);
 useEffect(()=>()=>{if((window as any).__motionRover?.scene===s.scene)delete(window as any).__motionRover;},[s.scene]);
 useFrame(()=>{
  s.scene.updateMatrixWorld(true);if(frames.current<20){frame();frames.current++;}
  let fontsReady=true;s.scene.traverse(o=>{if('text'in o&&!(o as any).textRenderInfo)fontsReady=false;});
  if(anchor.current){let target:Object3D|null=null;s.scene.traverse(o=>{if(!target&&o.userData.partId===selected)target=o;});const p=target?trackerSurfaceAnchor(target):null;anchor.current.visible=!!p;if(p)anchor.current.position.copy(p);}
  (window as any).__motionRover={...s,parts,selected,ready:frames.current>=20&&fontsReady,frame,state};
 },-.01);
 return <group ref={anchor}><Label anchor={anchor} text={parts.get(selected)?.label??''}/></group>;
}

export default function MotionPickRoverStudy(){
 const[selected,choose]=useState(''),[wheelOn,setWheelOn]=useState(false),[servoOn,setServoOn]=useState(false),[usbOn,setUsbOn]=useState(false),[usbWithdrawal,setUsbWithdrawal]=useState(0),[wheelWithdrawal,setWheelWithdrawal]=useState(0),[leftAngle,setLeftAngle]=useState(0),[rightAngle,setRightAngle]=useState(0),[lift,setLift]=useState(90),[jaw,setJaw]=useState(70);
 const logicPower=motionLogicConnected(usbOn,usbWithdrawal,usbWithdrawal),state={wheelOn,servoOn,usbOn,usbWithdrawal,wheelWithdrawal,leftAngle,rightAngle,lift,jaw,logicPower},part=parts.get(selected);
 return <main className="hws motion-pad-study"><span className="hws-kicker">PRIVATE FIT CHECK · MOTION-CONTROLLED PICK-AND-PLACE ROVER</span><h1>A chassis built around its actual parts.</h1><p>Inspect the fitted wheels, card mechanism, high sonar, Uno and driver. Three independent sources remain separate. This development scene includes a fitted USB logic cable; the handheld tether and wheel/servo harnesses are not installed yet. Sliders below are unpowered fit inspections, not a running sketch.</p><div className="hws-grid"><section><div className="hws-canvas" style={{height:'min(68vh,650px)',minHeight:380}}><Canvas events={trackerPointerEvents} shadows camera={{position:[240,250,-320],fov:38,near:.1,far:3000}} dpr={[1,1.5]}><color attach="background" args={['#eeedf7']}/><Lighting/><group name="motion-rover-fit-study"><Chassis {...{selected,choose,leftAngle,rightAngle,wheelWithdrawal}}/><Electronics {...{selected,choose,logicPower}}/><Sources {...{selected,choose,wheelOn,servoOn,usbOn,usbWithdrawal}} onWheelToggle={()=>setWheelOn(v=>!v)} onServoToggle={()=>setServoOn(v=>!v)} onUsbToggle={()=>setUsbOn(v=>!v)}/><Mechanism {...{selected,choose,lift,jaw}}/><Sonar {...{selected,choose}}/></group><OrbitControls makeDefault enableDamping={false} minDistance={4} maxDistance={2000}/><Engine {...{selected,state}}/></Canvas></div><div className="hws-view-tools"><button onClick={()=>{(window as any).__motionRover?.frame();}}>Whole rover</button><button disabled={!selected} onClick={()=>{(window as any).__motionRover?.frame(selected);}}>Selected detail</button><button onClick={()=>{(window as any).__motionRover?.frame('','under');}}>Underside</button></div><div className="motion-pad-controls"><div className="hws-view-tools"><button aria-pressed={wheelWithdrawal>0} onClick={()=>setWheelWithdrawal(v=>v?0:32)}>{wheelWithdrawal?'Seat wheel retainers':'Explode wheel retainers'}</button><button aria-pressed={usbWithdrawal>0} onClick={()=>setUsbWithdrawal(v=>v?0:12)}>{usbWithdrawal?'Seat USB plugs':'Withdraw USB plugs'}</button></div><label>Left wheel fit angle <output>{Math.round(leftAngle*180/Math.PI)}°</output><input aria-label="Left wheel fit angle" type="range" min="-180" max="180" value={Math.round(leftAngle*180/Math.PI)} onChange={e=>setLeftAngle(+e.target.value*Math.PI/180)}/></label><label>Right wheel fit angle <output>{Math.round(rightAngle*180/Math.PI)}°</output><input aria-label="Right wheel fit angle" type="range" min="-180" max="180" value={Math.round(rightAngle*180/Math.PI)} onChange={e=>setRightAngle(+e.target.value*Math.PI/180)}/></label><label>Lift fit request <output>{lift}°</output><input aria-label="Lift fit request" type="range" min="70" max="112" value={lift} onChange={e=>setLift(+e.target.value)}/></label><label>Jaw fit request <output>{jaw}°</output><input aria-label="Jaw fit request" type="range" min="70" max="110" value={jaw} onChange={e=>setJaw(+e.target.value)}/></label></div></section><article className="hws-inspection"><h2>{part?.label??'Pick a real part surface'}</h2><p>{part?.description??'Every model owner has a project-specific explanation. Pick a terminal, socket, wheel, support, battery cell or actual mechanism surface to highlight it.'}</p><div className="motion-pad-preview"><h3>Three separate source paths</h3><div className="hws-view-tools"><button aria-pressed={wheelOn} onClick={()=>setWheelOn(!wheelOn)}>Wheel AA source {wheelOn?'ON':'OFF'}</button><button aria-pressed={servoOn} onClick={()=>setServoOn(!servoOn)}>Servo 5V source {servoOn?'ON':'OFF'}</button><button aria-pressed={usbOn} onClick={()=>setUsbOn(!usbOn)}>USB logic source {usbOn?'ON':'OFF'}</button></div><p role="status" aria-label="USB logic status">Uno logic {logicPower?'powered through seated USB contacts':'off'}.</p><p>The AA pack supplies driver VM. The regulated5V source supplies the two servos. Only the USB bank supplies Uno logic. Source indicators show their own switch state; the missing actuator leads are not treated as connected.</p></div><p><strong>Controller map:</strong> D2 Enable, D3 Gripper mode; A4/A5 pad I²C; A0/A1 sonar; D5/D6 PWM; D4/D7 and D8/D11 direction; D12 STBY; D9 lift and D10 jaw. No PWM expander is used.</p><small>This is a private component/fit study. Its wiring, physical assembly journey and working payload demo still need integration before the workshop is published.</small></article></div></main>;
}
