import {useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import {Vector3,type PerspectiveCamera} from 'three';
import {MotionServoBenchHardware,motionServoBenchParts} from '../../src/modules/MotionPickServoWiringStudy';
import Harness,{type MotionServoHarnessApi} from '../../src/modules/MotionPickServoHarness';
import Lighting from '../../src/modules/MimicStudioLighting';
import Surface from '../../src/modules/MotionPickWorkbenchSurface';
import {fitMotionPhysicalView} from '../../src/modules/motion-fit-physical-view';
import {trackerPointerEvents} from '../../src/modules/tracker-pointer-events';

type Pose={lift:number;jaw:number;liftFit:number;jawFit:number};
const off=()=>{};
function Engine({api,pose,selected}:{api:{current:MotionServoHarnessApi|null};pose:Pose;selected:string}){
 const state=useThree(),framed=useRef(false);
 useFrame(()=>{
  if(!api.current)return;
  const progresses=[1,1,1,pose.liftFit,pose.jawFit,1,1];
  api.current.apply(progresses,pose.lift,pose.jaw);state.scene.updateMatrixWorld(true);
  if(!framed.current){const view=fitMotionPhysicalView(state.scene.getObjectByName('motion-moving-hardware')!,state.camera as PerspectiveCamera,new Vector3(1.3,.85,-1.3),1.2);if(view){(state.controls as any)?.target.copy(view.target);(state.controls as any)?.update();framed.current=true;}}
  let ready=framed.current;state.scene.traverse(o=>{if('text'in o&&!(o as any).textRenderInfo)ready=false;});
  (window as any).__motionMoving={...state,api:api.current,parts:motionServoBenchParts,ready,selected,state:{...pose,progresses}};
 });return null;
}
function Fixture(){
 const [pose,setPose]=useState<Pose>({lift:90,jaw:70,liftFit:1,jawFit:1}),[selected,choose]=useState('motion-servo-jaw-wire-signal'),api=useRef<MotionServoHarnessApi|null>(null);
 return <main className="hws"><h1>Moving cable clearance · physical inspection only</h1><p>This fixture changes rendered poses without completing or saving a guided assembly.</p>
  <div className="hws-view-tools">{([['Lift angle','lift',70,112,1],['Jaw angle','jaw',70,110,1],['Lift plug progress','liftFit',0,1,.01],['Jaw plug progress','jawFit',0,1,.01]] as const).map(([label,key,min,max,step])=><label key={key}>{label} <output>{pose[key]}</output><input aria-label={label} type="range" min={min} max={max} step={step} value={pose[key]} onChange={e=>setPose(p=>({...p,[key]:+e.target.value}))}/></label>)}</div>
  <div className="hws-canvas" style={{height:700}}><Canvas events={trackerPointerEvents} shadows camera={{position:[400,300,-400],fov:38,near:.1,far:3500}} dpr={[1,1.5]}><color attach="background" args={['#eeedf7']}/><Lighting/><Surface/>
   <group name="motion-moving-hardware"><MotionServoBenchHardware {...{selected,choose,lift:pose.lift,jaw:pose.jaw}} wheelOn={false} servoOn={false} usbOn={false} onWheel={off} onServo={off} onUsb={off}/><Harness {...{selected,choose}} onReady={value=>{api.current=value;}}/></group>
   <OrbitControls makeDefault enableDamping={false}/><Engine {...{api,pose,selected}}/>
  </Canvas></div>
 </main>;
}
createRoot(document.getElementById('root')!).render(<Fixture/>);
