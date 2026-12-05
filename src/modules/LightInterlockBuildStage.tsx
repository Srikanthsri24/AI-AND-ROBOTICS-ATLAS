import {useState,useRef,useCallback,useEffect,type ReactNode,type RefObject} from 'react';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import {Vector3} from 'three';
import Enclosure from './LightInterlockEnclosure';
import Electronics from './LightInterlockElectronics';
import Actors from './LightInterlockAssemblyActors';
import Camera from './LightInterlockAssemblyCamera';
import Director from './LightInterlockBuildDirector';
import Thread from './LightInterlockContactThread';
import Wires from './LightInterlockWires';
import Caption from './SolarMeterPartCaption';
import {solarVisibleBox} from '../data/solar-meter-inspection';
import {interlockBuildSteps,interlockBuildInitial,interlockBuildNext,interlockBuildPrevious,interlockBuildPose,type InterlockBuildState} from '../data/light-interlock-build';
import {interlockAssemblySteps} from '../data/light-interlock-assembly';
import {interlockEnclosureParts} from '../data/light-interlock-layout';
import {interlockElectronicParts} from '../data/light-interlock-electronics';
import {interlockWireParts,interlockSleeveParts} from '../data/light-interlock-wiring';
const parts=[...interlockEnclosureParts,...interlockElectronicParts,...interlockWireParts,...interlockSleeveParts],noop=()=>{};
function WireCamera({state,active,view}:{state:RefObject<InterlockBuildState>;active:boolean;view:'step'|'whole'}){
 const {scene,camera,controls}=useThree();useFrame(()=>{
  if(!active||view!=='step'||state.current.step<interlockAssemblySteps.length||!controls||!('target'in controls))return;
  const part=scene.getObjectByName(interlockBuildSteps[state.current.step].parts[0]);if(!part)return;
  const box=solarVisibleBox(part);if(box.isEmpty())return;const at=box.getCenter(new Vector3()),c=controls as unknown as{target:Vector3;update:()=>void};c.target.copy(at);camera.position.copy(at).add(new Vector3(-38,35,60));c.update();
 });return null;
}
export default function LightInterlockBuildStage({initial=interlockBuildInitial(),onChange,children}:{children?:ReactNode;initial?:InterlockBuildState;onChange:(s:InterlockBuildState)=>void}){
 const state=useRef({...initial,playing:false}),[snapshot,setSnapshot]=useState(state.current),pose=interlockBuildPose(snapshot),mechanical=useRef(pose.mechanical),transport=useRef(pose.transport),connections=useRef(pose.connections);
 const [active,setActive]=useState(true),[ready,setReady]=useState(false),[selected,choose]=useState(interlockBuildSteps[initial.step].parts[0]),[view,setView]=useState<{kind:'whole'|'step';tick:number}>({kind:'step',tick:0});
 const onReady=useCallback(()=>setReady(true),[]),show=useCallback((s:InterlockBuildState)=>{setSnapshot(s);onChange(s);},[onChange]),step=interlockBuildSteps[snapshot.step],part=parts.find(p=>p.id===selected)!,finished=snapshot.step===interlockBuildSteps.length-1&&snapshot.progress===1;
 const update=(s:InterlockBuildState)=>{state.current=s;const p=interlockBuildPose(s);mechanical.current=p.mechanical;transport.current=p.transport;connections.current=p.connections;setSnapshot({...s});onChange(s);};
 function move(next:boolean){const s=next?interlockBuildNext(state.current):interlockBuildPrevious(state.current);update(s);choose(interlockBuildSteps[s.step].parts[0]);setView(v=>({kind:'step',tick:v.tick+1}));}
 function restart(){update(interlockBuildInitial());choose(interlockBuildSteps[0].parts[0]);setActive(true);setView(v=>({kind:'step',tick:v.tick+1}));}
 const mechanicalPhase=active&&pose.chapter==='mechanical',transportPhase=active&&(pose.chapter==='thread'||pose.chapter==='layout');
 return <section className="ilw-build">
 <header className="ilw-stage-heading"><div><small>ASSEMBLE &amp; WIRE</small><h3>{step.title}</h3></div><span className="ilw-status">USB disconnected</span></header><p>{ready?'Parts ready':'Preparing parts'} · {active?`${step.chapter} · Step ${snapshot.step+1} of ${interlockBuildSteps.length}`:'Connected inspection'}</p>
 <p className="ilw-mobile-step">{step.what}</p><div className="ilw-stage-layout"><div className="ilw-visual"><div className="ilw-canvas">
 <Canvas shadows camera={{position:[350,280,400],fov:42,near:.1,far:2000}}>
 <color attach="background" args={['#eeeaf5']}/><ambientLight intensity={1.4}/><directionalLight position={[150,350,120]} intensity={2.5} castShadow shadow-mapSize={[2048,2048]} shadow-camera-left={-300} shadow-camera-right={300} shadow-camera-top={350} shadow-camera-bottom={-250}/><directionalLight position={[-160,200,-180]} intensity={1}/>
 <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.1,0]} receiveShadow><planeGeometry args={[850,650]}/><meshStandardMaterial color="#d7d0e1" roughness={.9}/></mesh>
 <group name="interlock-mechanical-bench" visible={ready}><Enclosure angle={65} {...{selected,choose}}/><Electronics {...{selected,choose}}/>
 {transportPhase?<Thread phase={pose.chapter==='thread'?'thread':'layout'} motions={pose.transport} controlled={transport} {...{selected,choose}} onUpdate={noop}/>:!active||pose.chapter==='terminals'?<Wires {...{selected,choose}} assemblyPose={active?connections:undefined}/>:null}
 </group>
 <Director {...{state,mechanical,transport,connections,active}} onUpdate={show}/><Actors state={mechanical} {...{active,onReady}} onUpdate={noop}/>
 <Camera state={mechanical} active={mechanicalPhase} request={view}/><WireCamera {...{state,active}} view={view.kind}/>
 <Caption id={selected} parts={parts} target={mechanicalPhase&&selected===step.parts[0]?interlockAssemblySteps[snapshot.step].actors[0]:undefined}/>
 <OrbitControls makeDefault target={[45,100,-20]} minDistance={5} maxDistance={1400}/>
 {children}</Canvas></div>
 {active&&<div className="ilw-playback"> <div className="ilw-actions"><button className="ilw-primary" disabled={snapshot.progress===1} onClick={()=>update({...state.current,playing:!state.current.playing})}>{snapshot.playing?'Pause action':'Play action'}</button><button onClick={()=>update({...state.current,progress:0,playing:false})}>Replay action</button><button disabled={snapshot.playing||snapshot.step===0} onClick={()=>move(false)}>Previous step</button><button disabled={snapshot.playing||snapshot.progress!==1||finished} onClick={()=>move(true)}>Next step</button></div>
 <label style={{display:'block',marginBlock:16}}>Action progress <input aria-label="Action progress" type="range" min="0" max="1" step=".001" value={snapshot.progress} onChange={e=>update({...state.current,progress:+e.target.value,playing:false})}/></label>
 <p role="status">{finished?'Unpowered mechanical and wiring build complete. USB, programming and powered trials follow.':snapshot.progress===1?'Action complete. Check the part, then continue.':snapshot.playing?'Moving the actual part…':'Action paused. USB remains disconnected.'}</p></div>}
 <p className="ilw-hint">Drag to orbit · zoom to inspect · click a component or wire</p><div className="ilw-actions"><button onClick={()=>setView(v=>({kind:'whole',tick:v.tick+1}))}>Whole workbench</button><button disabled={!active} onClick={()=>setView(v=>({kind:'step',tick:v.tick+1}))}>Follow current part</button><button onClick={()=>{update({...state.current,playing:false});setActive(false);setView(v=>({kind:'whole',tick:v.tick+1}));}}>Return to connected inspection</button>{!active&&<button onClick={()=>{choose(interlockBuildSteps[state.current.step].parts[0]);setActive(true);setView(v=>({kind:'step',tick:v.tick+1}));}}>Resume paused build</button>}<button onClick={restart}>Restart build</button></div>
 <article className="ilw-part" data-selected={selected}><small>SELECTED PART</small><h3>{part.label}</h3><p>{part.does}</p><strong>How it connects</strong><p>{part.connects}</p></article></div>{active?<section className="ilw-instructions">
 <span className="ilw-eyebrow">{step.chapter} · {snapshot.step+1} / {interlockBuildSteps.length}</span><h3>{step.title}</h3><p>{step.what}</p><h3>Why this step matters</h3><p>{step.why}</p><h3>Check before continuing</h3><p>{step.check}</p>

 <div className="ilw-actions ilw-part-buttons">{step.parts.map(id=><button key={id} aria-pressed={selected===id} onClick={()=>choose(id)}>{parts.find(p=>p.id===id)?.label??id}</button>)}</div>
 </section>:<p>All mechanical parts and conductors are restored to their fitted positions. This inspection is unpowered. Resume returns to the exact paused build checkpoint.</p>}
 </div>
 <p className="ilw-hint">Prepared classroom subassemblies and illustrated cable motion. Check every connection before programming.</p>
 </section>;
}

