import {useState,useRef,useCallback,useEffect,type RefObject} from 'react';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {OrbitControls,Line} from '@react-three/drei';
import {Box3,Group,Vector3,type Object3D} from 'three';
import Model from './ParkingPreviewModel';
import Course from './ParkingCourse';
import Lighting from './ParkingStudioLighting';
import Label from './TrackerPartLabel';
import {trackerSurfaceAnchor} from './tracker-surface-anchor';
import {trackerPointerEvents} from './tracker-pointer-events';
import {parkingPreviewParts} from './parking-kit-parts';
import {parkingCourse,parkingInsideBay,parkingSonar,parkingEchoLimitMm,type ParkingWorld,type ParkingCourse} from '../data/self-parking-world';
import {parkingDemoInitial,parkingDemoStart,parkingDemoAdvance,parkingDemoCutoff,parkingDemoResult,type ParkingDemo} from '../data/self-parking-demo';
import './tracker-live-workbench.css';
import './parking-finished-demo.css';
type View='follow'|'lane'|'part';
const phases=[
 ['SCAN','1 · Scan the curb','The right sensor sees the first block, then times the opening. Front clearance must remain valid.'],
 ['ARC_IN','2 · Reverse into the bay','Unequal reverse wheel commands turn the real chassis into the measured opening. The rear sensor checks travel clearance.'],
 ['ARC_OUT','3 · Countersteer','The wheel-speed difference swaps to turn the chassis back toward the lane direction.'],
 ['CENTER','4 · Centre and stop','A short final movement is followed by STBY LOW. Success also requires the complete car inside the bay.'],
] as const;
function owner(scene:Object3D,id:string){let found:Object3D|null=null;scene.traverse(o=>{if(!found&&o.userData.partId===id)found=o;});return found;}
function Driver({live,world,publish}:{live:RefObject<ParkingDemo>;world:RefObject<ParkingWorld>;publish:(s:ParkingDemo)=>void}){
 const elapsed=useRef(0);
 useFrame((_,dt)=>{
  if(document.hidden)return;
  const before=live.current,next=parkingDemoAdvance(before,Math.min(100,dt*1000));
  live.current=next;world.current=next.world;
  if(next===before)return;
  elapsed.current+=Math.min(100,dt*1000);
  if(elapsed.current>=80||next.mode!==before.mode||next.world.controller.phase!==before.world.controller.phase){elapsed.current=0;publish(next);}
 },-.5);
 return null;
}
function Inspection({live,world,view,selected,onParts}:{live:RefObject<ParkingDemo>;world:RefObject<ParkingWorld>;view:View;selected:string;onParts:(ids:string[])=>void}){
 const state=useThree(),anchor=useRef<Group>(null),last=useRef(''),previousTarget=useRef(new Vector3());
 const frame=useCallback((id?:string,direction?:[number,number,number])=>{
  state.scene.updateMatrixWorld(true);
  const target=id==='course'?state.scene.getObjectByName('parking-course'):id?owner(state.scene,id):state.scene.getObjectByName('parking-preview-car');
  if(!target)return;
  const box=new Box3().setFromObject(target),center=box.getCenter(new Vector3());
  const heading=direction?new Vector3(...direction):state.camera.position.clone().sub((state.controls as any)?.target??center);
  if(heading.lengthSq()<1)heading.set(-1,1.1,1.3);heading.normalize();
  const right=new Vector3().crossVectors(new Vector3(0,1,0),heading).normalize(),up=new Vector3().crossVectors(heading,right).normalize();
  const tangent=Math.tan(((state.camera as any).fov??42)*Math.PI/360),aspect=state.size.width/Math.max(1,state.size.height);
  let distance=15;
  for(const x of[box.min.x,box.max.x])for(const y of[box.min.y,box.max.y])for(const z of[box.min.z,box.max.z]){
   const corner=new Vector3(x,y,z).sub(center),depth=corner.dot(heading);
   distance=Math.max(distance,depth+Math.abs(corner.dot(right))*1.15/(tangent*aspect),depth+Math.abs(corner.dot(up))*1.15/tangent);
  }
  state.camera.position.copy(center).add(heading.multiplyScalar(distance));
  state.camera.lookAt(center);(state.controls as any)?.target.copy(center);(state.controls as any)?.update();
 },[state.scene,state.camera,state.controls,state.size.width,state.size.height]);
 useEffect(()=>{const ids=new Set<string>();state.scene.traverse(o=>{if(o.userData.partId)ids.add(o.userData.partId);});onParts([...ids]);},[state.scene,onParts]);
 useFrame(()=>{
  const key=view+':'+(view==='part'?selected:''),p=world.current.pose,target=new Vector3(p.x,45,p.z);
  if(last.current!==key){
   if(view==='lane'){
    frame('course',[-1,1.3,1.15]);
   }else frame(view==='part'?selected:undefined);
   last.current=key;previousTarget.current.copy(target);
  }else if(view==='follow'){
   const delta=target.clone().sub(previousTarget.current);state.camera.position.add(delta);(state.controls as any)?.target.add(delta);(state.controls as any)?.update();previousTarget.current.copy(target);
  }
  const chosen=selected?owner(state.scene,selected):null;
  if(chosen&&anchor.current){const point=trackerSurfaceAnchor(chosen);if(point)anchor.current.position.copy(point);anchor.current.visible=!!point;}
  else if(anchor.current)anchor.current.visible=false;
  (window as any).__parkingDemo={...state,state:live.current,world:world.current,selected,view,frame,find:(id:string)=>owner(state.scene,id),insideBay:parkingInsideBay(world.current.pose,parkingCourse(live.current.narrow,live.current.obstacle))};
 });
 useEffect(()=>()=>{if((window as any).__parkingDemo?.scene===state.scene)delete (window as any).__parkingDemo;},[state.scene]);
 return <group ref={anchor}><Label anchor={anchor} text={parkingPreviewParts.find(p=>p.id===selected)?.label??''}/></group>;
}
function Rays({world,course,missing}:{world:ParkingWorld;course:ParkingCourse;missing:readonly number[]}){
 return <>{[0,1,2].map(i=>{if(missing.includes(i))return null;const r=parkingSonar(world.pose,i,course),distance=r.distanceMm??parkingEchoLimitMm;return <Line key={i} raycast={()=>{}} points={[[r.origin.x,84,r.origin.z],[r.origin.x+r.direction.x*distance,84,r.origin.z+r.direction.z*distance]]} color={['#d2b77c','#8bc7d2','#b9a0ec'][i]} lineWidth={1.5} dashed dashSize={25} gapSize={15}/>;})}</>;
}
export default function SelfParkingDemo(){
 const [data,publish]=useState(parkingDemoInitial),live=useRef(data),world=useRef(data.world),toolbar=useRef<HTMLDivElement>(null);
 const [selected,select]=useState(''),[view,setView]=useState<View>('follow'),[rays,setRays]=useState(false),[available,setAvailable]=useState<string[]>([]);
 const update=useCallback((next:ParkingDemo)=>{live.current=next;world.current=next.world;publish(next);},[]);
 const choose=useCallback((id:string)=>{if(!id){select('');setView('follow');return;}if(!parkingPreviewParts.some(p=>p.id===id))return;select(id);setView('part');if(live.current.mode==='running')update({...live.current,paused:true});},[update]);
 const setup=(narrow=data.narrow,obstacle=data.obstacle,missing=data.missing)=>{update(parkingDemoInitial(narrow,obstacle,missing));select('');setView('follow');};
 const start=()=>{update(parkingDemoStart(live.current));select('');setView('follow');requestAnimationFrame(()=>toolbar.current?.scrollIntoView({block:'start',behavior:'instant'}));};
 const running=data.mode==='running',powered=data.mode!=='ready',course=parkingCourse(data.narrow,data.obstacle),part=parkingPreviewParts.find(p=>p.id===selected);
 const actualParts=parkingPreviewParts.filter(p=>available.includes(p.id));
 return <section className="parking-finished-demo" aria-label="Sensor-driven parking demonstration">
  <div className="pfd-stage">
   <header><div><span className="gp-overline">Prepared kit · sensor-driven demonstration</span><h3>Watch the complete parking car work</h3></div><div className="pfd-views" role="group" aria-label="Demo camera">
    <button className="gp-button gp-secondary" aria-pressed={view==='follow'} onClick={()=>setView('follow')}>Follow car</button>
    <button className="gp-button gp-secondary" aria-pressed={view==='lane'} onClick={()=>setView('lane')}>Whole course</button>
   </div></header>
   <div ref={toolbar} className="pfd-actions pfd-run-controls" role="group" aria-label="Parking playback">
    <button className="gp-button" disabled={running} onClick={start}>{data.mode==='ready'?'Start parking':'Replay this course'}</button>
    <button className="gp-button gp-secondary" disabled={!running} onClick={()=>update({...live.current,paused:!live.current.paused})}>{data.paused?'Resume parking':'Pause parking'}</button>
    <button className="gp-button gp-secondary" disabled={!running} onClick={()=>update(parkingDemoCutoff(live.current))}>Motor cutoff</button>
    <button className="gp-button gp-secondary" onClick={()=>setup()}>Reset to start</button>
   </div>
   <div className="pfd-canvas" role="region" aria-label="Detailed 3D parking car and measured course">
    <Canvas shadows events={trackerPointerEvents} camera={{position:[-500,550,700],fov:42,near:.5,far:12000}} dpr={[1,1.25]}>
     <color attach="background" args={['#242d42']}/><Lighting/><Course course={course} isolated={false}/>
     <Model world={world} selected={selected} choose={choose} motorPower={powered&&!data.cutoff} logicPower={powered}/>
     <Driver live={live} world={world} publish={publish}/>
     {rays&&powered&&<Rays world={data.world} course={course} missing={data.missing}/>}
     <OrbitControls makeDefault minDistance={15} maxDistance={10000}/>
     <Inspection live={live} world={world} view={view} selected={selected} onParts={setAvailable}/>
    </Canvas>
   </div>
   <div className="pfd-status" role="status">{parkingDemoResult(data)}</div>
   <div className="pfd-readings" aria-label="Live parking readings">
    {['Right curb','Front','Rear'].map((name,i)=><div key={name}><span>{name}</span><strong>{!powered?'Off':!data.world.samples[i]?'Waiting':data.world.controller.range[i]<0?'No echo':data.world.controller.range[i]+' cm'}</strong></div>)}
    <div><span>Driver</span><strong>{!powered?'Power off':data.cutoff?'VM off':data.world.controller.standby?'Enabled':'STBY LOW'}</strong></div>
   </div>
   <div className="pfd-inspector">
    <label>Inspect an actual component or wire<select aria-label="Finished parking part" value={selected} onChange={e=>choose(e.target.value)}><option value="">Choose a part, or click its surface</option>{actualParts.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</select></label>
    <h4>{part?.label??'The same detailed kit you assemble'}</h4><p>{part?.why??'Click a real tyre, sonar can, board, connector, wire or fastener. The actual part highlights purple and its label follows the car. Inspection pauses a moving trial; Resume continues from the same position.'}</p>
    <div className="pfd-telemetry"><span>Left PWM <b>{data.world.controller.left}</b></span><span>Right PWM <b>{data.world.controller.right}</b></span><span>Whole car in bay <b>{parkingInsideBay(data.world.pose,course)?'Yes':'No'}</b></span></div>
   </div>
  </div>
  <aside className="pfd-controls">
   <span className="gp-overline">Try · observe · explain</span><h3>Run a parking experiment</h3>
   <p>Start samples the three real scene targets, then makes a fresh Start press. The car moves from the measured echoes and wheel commands, not a preset path.</p>
   <fieldset disabled={running}><legend>1 · Choose the opening</legend><div className="pfd-actions">
    <button aria-pressed={!data.narrow} onClick={()=>setup(false)}>130 cm wide bay</button><button aria-pressed={data.narrow} onClick={()=>setup(true)}>45 cm short bay</button>
   </div><label className="pfd-toggle"><input type="checkbox" checked={data.obstacle} onChange={e=>setup(data.narrow,e.target.checked)}/>Place a target inside the bay</label></fieldset>
   <fieldset disabled={running}><legend>2 · Optional missing-echo experiment</legend><label>Sonar signal<select aria-label="Demo missing echo" value={data.missing[0]??-1} onChange={e=>setup(data.narrow,data.obstacle,Number(e.target.value)<0?[]:[Number(e.target.value)])}><option value={-1}>All three modules available</option><option value={0}>Right curb echo missing</option><option value={1}>Front echo missing</option><option value={2}>Rear echo missing</option></select></label></fieldset>
   <label className="pfd-toggle"><input type="checkbox" checked={rays} onChange={e=>setRays(e.target.checked)}/>Show sensor rays (approximation)</label>
   <ol className="pfd-phases" aria-label="Parking sequence">{phases.map(([id,title,why])=><li key={id} aria-current={data.world.controller.phase===id?'step':undefined} data-seen={data.phases.includes(id)}><strong>{title}</strong><p>{why}</p></li>)}</ol>
   <details><summary>Controller messages and model limits</summary><pre>{data.world.controller.lines.join('\n')}</pre><p>The source treats a missing right echo after finding the curb as open space. Missing front/rear echoes stop travel in their direction. A displayed Parked message only passes this course when the whole car is inside the bay without contact.</p><p>Motion is an illustrative equal-wheel, no-slip model at 900 mm/s full PWM. Sonar uses central rays, not acoustic waves. This demonstration does not model motor current, tyre slip or upload to real hardware. Motor cutoff halts this demonstration independently of the firmware; retained PWM values do not mean powered movement.</p></details>
  </aside>
 </section>;
}
