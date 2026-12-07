import {useEffect,useMemo,useRef,useState} from 'react';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import {Box3,Vector3,type Group,type Object3D,type PerspectiveCamera} from 'three';
import Pad from './MotionPickPad';
import Lighting from './MimicStudioLighting';
import Label from './HorizonStudyLabel';
import {trackerSurfaceAnchor} from './tracker-surface-anchor';
import {trackerPointerEvents} from './tracker-pointer-events';
import {motionPadParts} from '../data/motion-pick-pad';
import {motionPadSample,motionRawForAngles,type MotionPickController} from '../data/motion-pick-controller';
import {MotionPickStartup} from '../data/motion-pick-startup';
import {MotionPickRuntime} from '../data/motion-pick-runtime';
import './horizon-workshop-study.css';
import './motion-pick-pad-study.css';

const parts=new Map(motionPadParts.map(p=>[p.id,p]));
type Input={pitch:number;roll:number;enable:boolean;gripper:boolean;badRead:boolean;clearance:number};
type Snapshot={atUs:number;accepted:number;state:MotionPickController|null};
function Engine({selected,input,running,reset,onSnapshot}:{selected:string;input:{current:Input};running:boolean;reset:number;onSnapshot:(s:Snapshot)=>void}){
 const scene=useThree(),anchor=useRef<Group>(null),startup=useRef(new MotionPickStartup()),runtime=useRef<MotionPickRuntime|null>(null),clock=useRef(0),lastPublish=useRef(-1),frames=useRef(0);
 const advance=(us:number)=>{
  clock.current+=us;
  if(!startup.current.result)startup.current.advance(clock.current,()=>motionPadSample(motionRawForAngles(input.current.pitch,input.current.roll),{enable:input.current.enable,bytes:input.current.badRead?0:6,costUs:400}));
  if(startup.current.result&&!runtime.current)runtime.current=new MotionPickRuntime(startup.current.result);
  runtime.current?.advance(clock.current,()=>({pad:motionPadSample(motionRawForAngles(input.current.pitch,input.current.roll),{enable:input.current.enable,bytes:input.current.badRead?0:6,costUs:400}),gripper:input.current.gripper,echoUs:Math.round(input.current.clearance*58),echoCostUs:Math.round(input.current.clearance*58)}));
  if(clock.current-lastPublish.current>=20000||!running){lastPublish.current=clock.current;onSnapshot({atUs:clock.current,accepted:startup.current.accepted,state:runtime.current?.state??null});}
 };
 const frame=(id='')=>{
  scene.scene.updateMatrixWorld(true);const box=new Box3();
  scene.scene.traverse(o=>{if(id?o.userData.partId===id:o.name==='motion-handheld-pad')box.union(new Box3().setFromObject(o));});
  if(box.isEmpty())return false;
  const c=box.getCenter(new Vector3()),direction=(id==='motion-pad-nuts'?new Vector3(.5,-.5,.5):id.endsWith('-leads')?new Vector3(.3,-1,.5):id==='motion-pad-spacers'?new Vector3(-1,.45,.8):id?new Vector3(.1,1,.1):new Vector3(-.4,1,.65)).normalize(),right=new Vector3(0,1,0).cross(direction).normalize(),up=direction.clone().cross(right),camera=scene.camera as PerspectiveCamera,tan=Math.tan(camera.fov*Math.PI/360);
  let distance=5;
  for(const x of[box.min.x,box.max.x])for(const y of[box.min.y,box.max.y])for(const z of[box.min.z,box.max.z]){const v=new Vector3(x,y,z).sub(c);distance=Math.max(distance,v.dot(direction)+1.25*Math.max(Math.abs(v.dot(right))/(tan*camera.aspect),Math.abs(v.dot(up))/tan));}
  camera.position.copy(c).addScaledVector(direction,distance);(scene.controls as any)?.target.copy(c);(scene.controls as any)?.update();camera.updateMatrixWorld(true);return true;
 };
 useEffect(()=>{startup.current=new MotionPickStartup();runtime.current=null;clock.current=0;lastPublish.current=-1;onSnapshot({atUs:0,accepted:0,state:null});},[reset]);
 useEffect(()=>{frames.current=0;},[scene.size.width,scene.size.height]);
 useEffect(()=>()=>{if((window as any).__motionPad?.scene===scene.scene)delete(window as any).__motionPad;},[scene.scene]);
 useFrame((_,dt)=>{
  if(running)advance(Math.min(100000,Math.round(dt*1000000)));
  scene.scene.updateMatrixWorld(true);
  if(frames.current<20){frame();frames.current++;}
  let fontsReady=true;scene.scene.traverse(o=>{if('text'in o&&!(o as any).textRenderInfo)fontsReady=false;});
  if(anchor.current){let target:Object3D|null=null;scene.scene.traverse(o=>{if(!target&&o.userData.partId===selected)target=o;});const p=target?trackerSurfaceAnchor(target):null;anchor.current.visible=!!p;if(p)anchor.current.position.copy(p);}
  (window as any).__motionPad={...scene,parts,selected,ready:frames.current>=20&&fontsReady,frame,advance,clockUs:clock.current,accepted:startup.current.accepted,state:runtime.current?.state??null,input:input.current};
 },-.01);
 return <group ref={anchor}><Label anchor={anchor} text={parts.get(selected)?.label??''}/></group>;
}

export default function MotionPickPadStudy(){
 const [selected,choose]=useState(''),[pitch,setPitch]=useState(0),[roll,setRoll]=useState(0),[enable,setEnable]=useState(false),[gripper,setGripper]=useState(false),[badRead,setBadRead]=useState(false),[clearance,setClearance]=useState(30),[running,setRunning]=useState(false),[reset,setReset]=useState(0),[snapshot,onSnapshot]=useState<Snapshot>({atUs:0,accepted:0,state:null});
 const holds=useRef(new Map<string,'enable'|'gripper'>());
 const syncHolds=()=>{setEnable([...holds.current.values()].includes('enable'));setGripper([...holds.current.values()].includes('gripper'));};
 const input=useRef<Input>({pitch,roll,enable,gripper,badRead,clearance});input.current={pitch,roll,enable,gripper,badRead,clearance};
 const raw=useMemo(()=>motionRawForAngles(pitch,roll),[pitch,roll]),part=parts.get(selected),s=snapshot.state;
 useEffect(()=>{
  const down=(e:KeyboardEvent)=>{if(['INPUT','TEXTAREA','SELECT'].includes((e.target as HTMLElement)?.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;if(e.code==='KeyE'){e.preventDefault();holds.current.set('KeyE','enable');syncHolds();}if(e.code==='KeyG'){e.preventDefault();holds.current.set('KeyG','gripper');syncHolds();}};
  const up=(e:KeyboardEvent)=>{holds.current.delete(e.code);syncHolds();};
  const pointerUp=(e:PointerEvent)=>{holds.current.delete('pointer:'+e.pointerId);syncHolds();};
  const release=()=>{holds.current.clear();syncHolds();};
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',release);window.addEventListener('pointerup',pointerUp);window.addEventListener('pointercancel',pointerUp);
  return()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',release);window.removeEventListener('pointerup',pointerUp);window.removeEventListener('pointercancel',pointerUp);};
 },[]);
 const momentary=(label:string,held:boolean,kind:'enable'|'gripper')=><button type="button" aria-label={label} aria-pressed={held} onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);holds.current.set('pointer:'+e.pointerId,kind);syncHolds();}} onKeyDown={e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();holds.current.set('button:'+kind,kind);syncHolds();}}} onKeyUp={e=>{if(e.key===' '||e.key==='Enter'){holds.current.delete('button:'+kind);syncHolds();}}} onBlur={()=>{holds.current.delete('button:'+kind);syncHolds();}}>{label} {held?'· held':'· hold'}</button>;
 return <main className="hws motion-pad-study"><span className="hws-kicker">PRIVATE DEVELOPMENT STUDY · NOT A COMPLETED WORKSHOP</span><h1>Point the pad. Understand the command.</h1><p>Inspect the actual pad parts and preview the retained sketch. Inputs and sonar responses below are supplied test values. This isolated study does not show completed rover wiring or claim powered physical hardware.</p>
  <div className="hws-grid"><section><div className="hws-canvas" style={{height:'min(65vh,600px)',minHeight:360}}><Canvas events={trackerPointerEvents} shadows camera={{position:[-100,180,120],fov:38,near:.1,far:1800}} dpr={[1,1.6]}><color attach="background" args={['#eeedf7']}/><Lighting/><Pad raw={raw} selected={selected} choose={choose} enabled={enable} gripper={gripper}/><OrbitControls makeDefault enableDamping={false} minDistance={4} maxDistance={800}/><Engine {...{selected,input,running,reset,onSnapshot}}/></Canvas></div>
   <div className="hws-view-tools"><button onClick={()=>{(window as any).__motionPad?.frame();}}>Whole pad</button><button disabled={!selected} onClick={()=>{(window as any).__motionPad?.frame(selected);}}>Selected detail</button></div>
   <div className="motion-pad-controls"><label>Pitch <output>{pitch}°</output><input aria-label="Pad pitch" type="range" min="-60" max="60" value={pitch} onChange={e=>setPitch(+e.target.value)}/></label><label>Roll <output>{roll}°</output><input aria-label="Pad roll" type="range" min="-60" max="60" value={roll} onChange={e=>setRoll(+e.target.value)}/></label><button onClick={()=>{setPitch(0);setRoll(0);}}>Lay pad flat</button>
    <div className="hws-view-tools">{momentary('Enable (E)',enable,'enable')}{momentary('Gripper mode (G)',gripper,'gripper')}</div>
    <label>Supplied sonar clearance <output>{clearance} cm</output><input aria-label="Supplied sonar clearance" type="range" min="0" max="180" value={clearance} onChange={e=>setClearance(+e.target.value)}/></label>
    <button aria-pressed={badRead} onClick={()=>setBadRead(!badRead)}>{badRead?'Restore complete pad reads':'Inject incomplete pad read'}</button>
   </div>
  </section><article className="hws-inspection"><h2>{part?.label??'Click a real model surface'}</h2><p>{part?.description??'Click the sensor chip, an individual pin, a button cap, switch lead, spacer or screw. The actual part changes colour and receives a surface label.'}</p><p><strong>Pad wiring:</strong> VIN → Uno 5 V; GND → common GND; SDA → A4; SCL → A5. Enable bridges D2 to GND; Gripper mode bridges D3 to GND. The 3Vo and INT pins are unused.</p><p><strong>Startup:</strong> lay the pad flat, release Enable, reset, then run the preview. All 24 samples must be level and stable. A bad live read latches the sketch invalid until reset.</p><div className="motion-pad-preview"><h3>Sketch input preview</h3><div className="hws-view-tools"><button onClick={()=>setRunning(!running)}>{running?'Pause preview':'Run preview'}</button><button disabled={running} onClick={()=>{(window as any).__motionPad?.advance(20000);}}>Step 20 ms</button><button onClick={()=>setReset(v=>v+1)}>Reset controller</button></div><p role="status" aria-label="Controller status">{s?s.calibrated?'Calibration ready':'Reset required':`Calibrating · ${snapshot.accepted}/24 samples`} · {(snapshot.atUs/1000).toFixed(0)} ms</p><dl><dt>Left / right PWM</dt><dd>{s?.leftPwm??0} / {s?.rightPwm??0}</dd><dt>Lift / jaw requests</dt><dd>{s?.liftAngle??90}° / {s?.jawAngle??70}°</dd><dt>Mode interlock</dt><dd>{s?.modeInterlock?'Release Enable':'Clear'}</dd></dl><pre aria-label="Sketch diagnostic">{s?.lines.at(-1)??'Level pad, release Enable, then start calibration.'}</pre></div><small>PCB layout follows the retained Adafruit drawing; package heights and support are authored teaching geometry. This screen is for development verification, not the published sixth stage.</small></article></div>
 </main>;
}
