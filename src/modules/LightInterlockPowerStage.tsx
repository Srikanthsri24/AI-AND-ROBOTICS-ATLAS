import {useState,useRef,useCallback,useEffect,type ReactNode,type RefObject} from 'react';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import {Vector3,PerspectiveCamera} from 'three';
import Enclosure from './LightInterlockEnclosure';
import Electronics from './LightInterlockElectronics';
import Wires from './LightInterlockWires';
import Usb from './LightInterlockUsbParts';
import Bridge,{type InterlockLive} from './LightInterlockRuntimeBridge';
import LidMotion from './LightInterlockLidMotion';
import CycleLight from './LightInterlockCycleLight';
import Caption from './SolarMeterPartCaption';
import {solarVisibleBox} from '../data/solar-meter-inspection';
import {interlockRuntimeInitial,interlockCanUpload,interlockRuntimeUpload,interlockRuntimeReset,interlockRuntimeOutput,type InterlockRuntime,type InterlockTarget} from '../data/light-interlock-runtime';
import {interlockEnclosureParts} from '../data/light-interlock-layout';
import {interlockElectronicParts} from '../data/light-interlock-electronics';
import {interlockWireParts,interlockSleeveParts,type InterlockMotions} from '../data/light-interlock-wiring';
import {interlockUsbParts} from '../data/light-interlock-usb';
import {interlockWatchStart,interlockWatchAdvance,interlockWatchIntent,interlockWatchExplanation,type InterlockWatch,type InterlockWatchKind} from '../data/light-interlock-watch';
import {interlockObservation,type InterlockObservation} from '../data/light-interlock-save';
const parts=[...interlockEnclosureParts,...interlockElectronicParts,...interlockWireParts,...interlockSleeveParts,...interlockUsbParts],noop=()=>{};
function Camera({view}:{view:{kind:'whole'|'box'|'usb';tick:number}}){
 const {camera,controls,size,scene}=useThree(),last=useRef('');useFrame(()=>{
  const key=view.kind+'/'+view.tick+'/'+size.width+'/'+size.height;if(key===last.current||!(camera instanceof PerspectiveCamera)||!controls||!('target'in controls))return;
  const c=controls as unknown as{target:Vector3;update:()=>void},d=(view.kind==='box'?new Vector3(.3,.2,1):new Vector3(view.kind==='usb'?-1:1,1,1.2)).normalize();
  let at=new Vector3(125,22,-55),distance=85;
  if(view.kind!=='usb'){
   const root=scene.getObjectByName(view.kind==='box'?'interlock-enclosure':'interlock-powered-bench');if(!root)return;const bounds=solarVisibleBox(root);if(bounds.isEmpty())return;
   at=bounds.getCenter(new Vector3());const right=new Vector3(0,1,0).cross(d).normalize(),up=d.clone().cross(right).normalize(),v=Math.tan(camera.fov*Math.PI/360)*.8,h=v*size.width/size.height;distance=view.kind==='box'?330:680;
   for(const x of[bounds.min.x,bounds.max.x])for(const y of[bounds.min.y,bounds.max.y])for(const z of[bounds.min.z,bounds.max.z]){const q=new Vector3(x,y,z).sub(at),near=q.dot(d);distance=Math.max(distance,near+8,Math.abs(q.dot(right))/h+near,Math.abs(q.dot(up))/v+near);}
  }
  last.current=key;c.target.copy(at);camera.position.copy(at).addScaledVector(d,distance);c.update();
 });return null;
}
export default function LightInterlockPowerStage({programmed=false,onStatus,onObservation,demo=false,children}:{children?:ReactNode;programmed?:boolean;onStatus:(programmed:boolean,safe:boolean)=>void;onObservation:(r:Omit<InterlockObservation,'id'>)=>void;demo?:boolean}){
 const runtime=useRef({...interlockRuntimeInitial(),programmed}),physical=useRef<InterlockLive>({usb:false,usbBusy:false,lidLow:false,startLow:false,ledLoop:true,angle:65,contactClosed:false,pressed:false,wiresBusy:false});
 const [r,showR]=useState(runtime.current),[p,showP]=useState(physical.current),[requested,requestUsb]=useState(demo),[usbPaused,pauseUsb]=useState(false),[angle,setAngle]=useState(65),[cutaway,setCutaway]=useState(false),[lidTarget,setLidTarget]=useState(65),[pressed,setPressed]=useState(false),[selected,choose]=useState(demo?'interlock-led-lens':'interlock-host-body'),[view,setView]=useState<{kind:'whole'|'box'|'usb';tick:number}>({kind:'whole',tick:0}),[target,setTarget]=useState<InterlockTarget>({board:'none',port:'none'}),[fault,setFault]=useState<'none'|'lid'|'led'>('none'),[code,setCode]=useState(''),[watch,setWatch]=useState<InterlockWatch|null>(null);
 const bench=useRef<HTMLDivElement>(null),watchRef=useRef<InterlockWatch|null>(null),statusRef=useRef(''),watching=!!watch&&watch.phase!=='done',sketchUrl=new URL('./project-files/visible_light_interlock.ino',document.baseURI).href;
 useEffect(()=>{let live=true;fetch(sketchUrl).then(s=>s.ok?s.text():Promise.reject()).then(s=>{if(live)setCode(s);}).catch(()=>{});return()=>{live=false;};},[sketchUrl]);
 const show=useCallback((s:InterlockRuntime,p:InterlockLive)=>{
  showR(s);showP({...p});const safe=!p.usb&&!p.usbBusy&&!p.wiresBusy&&p.angle>=65&&!p.pressed&&p.ledLoop&&fault==='none'&&!s.uploading,key=s.programmed+'/'+safe;
  if(statusRef.current!==key){statusRef.current=key;onStatus(s.programmed,safe);}
  const old=watchRef.current;if(old){const next=interlockWatchAdvance(old,s,p);if(next!==old){watchRef.current=next;setWatch(next);if(next.phase==='finish'){const row=interlockObservation(s,p,1);if(row){const{id,...rest}=row;onObservation(rest);}}}}
 },[onStatus,onObservation,fault]),onAngle=useCallback((a:number)=>setAngle(a),[]),output=interlockRuntimeOutput(r,p),part=parts.find(p=>p.id===selected)!,motions:InterlockMotions=fault==='lid'?{'contact-signal':{from:0,to:12}}:fault==='led'?{'led-cathode':{from:0,to:12}}:{};
 useEffect(()=>{if(!watch)return;const intent=interlockWatchIntent(watch);setPressed(intent.pressed);setLidTarget(intent.lid);if(watch.phase==='press')setView(v=>({kind:'box',tick:v.tick+1}));},[watch]);
 function focusBench(){bench.current?.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
 function startWatch(kind:InterlockWatchKind){focusBench();runtime.current=interlockRuntimeReset(runtime.current,physical.current);showR(runtime.current);const w=interlockWatchStart(kind);watchRef.current=w;setWatch(w);setCutaway(true);choose('interlock-led-lens');setView(v=>({kind:'box',tick:v.tick+1}));}
 function stopWatch(){watchRef.current=null;setWatch(null);setPressed(false);runtime.current=interlockRuntimeReset(runtime.current,physical.current);showR(runtime.current);}
 function record(){const row=interlockObservation(runtime.current,physical.current,1);if(row){const{id,...rest}=row;onObservation(rest);}}
 return <section className="ilw-power">
 <header className="ilw-stage-heading"><div><small>{demo?'FINISHED DEMONSTRATION':'PROGRAM & EXPERIMENT'}</small><h3>See why the light stops</h3></div><span className="ilw-status">{p.usb?'USB connected':'USB disconnected'}</span></header>
 <p>Watch a guided example, then change one condition yourself. This standalone simulation follows the downloadable Arduino sketch.</p>

 <div className="ilw-stage-layout"><div className="ilw-visual"><div className="ilw-canvas" ref={bench}><Canvas shadows camera={{position:[420,400,500],fov:42,near:.1,far:2400}}>
 <color attach="background" args={['#eeeaf5']}/><ambientLight intensity={1}/><directionalLight position={[150,350,120]} intensity={2.3} castShadow shadow-mapSize={[2048,2048]} shadow-camera-left={-350} shadow-camera-right={450} shadow-camera-top={400} shadow-camera-bottom={-400}/><directionalLight position={[-160,200,-180]} intensity={.7}/>
 <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.1,0]} receiveShadow><planeGeometry args={[1000,900]}/><meshStandardMaterial color="#d7d0e1" roughness={.9}/></mesh>
 <group name="interlock-powered-bench"><Enclosure {...{angle,selected,choose,cutaway}}/><Electronics {...{selected,choose,pressed}} lit={output.lit} powered={p.usb}/><Wires {...{selected,choose,motions}} animate/><Usb {...{requested,selected,choose}} paused={usbPaused} onPowerChange={noop} onBusyChange={noop} rows={r.controller?.lines??[]}/><CycleLight lit={output.lit}/></group>
 <LidMotion requested={lidTarget} onUpdate={onAngle}/><Bridge {...{runtime,physical}} onUpdate={show}/><Camera {...{view}}/><Caption id={selected} parts={parts}/><OrbitControls makeDefault minDistance={5} maxDistance={1600}/>
 {children}</Canvas></div>
 <p className="ilw-hint">Drag to orbit · zoom to inspect · click the actual parts and wires</p><div className="ilw-actions">{(['whole','box','usb']as const).map(kind=><button key={kind} onClick={()=>{setView(v=>({kind,tick:v.tick+1}));if(kind==='box')choose('interlock-led-lens');}}>{kind==='whole'?'Whole workbench':kind==='box'?'View enclosure':'View Uno USB'}</button>)}</div>
 <section className="ilw-bench-controls"><h3>Watch a guided demonstration</h3><div className="ilw-actions">{(['blocked','complete','interruption']as const).map(kind=><button className="ilw-primary" key={kind} disabled={watching||!r.programmed||!p.usb||p.usbBusy||p.wiresBusy||fault!=='none'||r.uploading} onClick={()=>startWatch(kind)}>{kind==='blocked'?'Watch blocked Start':kind==='complete'?'Watch complete cycle':'Watch lid interruption'}</button>)}{watching&&<button onClick={stopWatch}>Stop guided demo</button>}</div>{watch&&<p className="ilw-watch" role="status">{interlockWatchExplanation(watch)}</p>}<h3>Or try the controls yourself</h3> <div className="ilw-actions"><button disabled={watching} onClick={()=>{setLidTarget(v=>v===0?65:0);focusBench();}}>{lidTarget===0?'Open lid':'Close lid'}</button><button disabled={watching} onClick={()=>{setPressed(v=>!v);focusBench();}}>{pressed?'Release Start':'Press Start'}</button><button disabled={watching||!p.usb||!r.programmed||r.uploading} onClick={()=>{runtime.current=interlockRuntimeReset(runtime.current,physical.current);showR(runtime.current);}}>Reset controller</button></div>
 <div className="ilw-readings" data-live><div><small>LID CONTACT · D2</small><strong>{p.lidLow?'Closed path':'Open path'}</strong><span>D2 {p.lidLow?'LOW':'HIGH'} · {p.angle.toFixed(1)}°</span></div><div><small>START SWITCH · D3</small><strong>{p.startLow?'Pressed':'Released'}</strong><span>D3 {p.startLow?'LOW':'HIGH'}</span></div><div><small>CONTROLLER OUTPUT</small><strong>command {output.command?'HIGH':'LOW'}</strong><span>D9 drives the resistor branch</span></div><div><small>WHAT YOU CAN SEE</small><strong>visible LED {output.lit?'ON':'OFF'}</strong><span>{output.command&&!output.lit?'Check the LED return path':'A complete circuit is required'}</span></div><div className="ilw-timer"><small>EIGHT-SECOND TIMER</small><strong>{output.running?'Cycle running':'Cycle stopped'} · {(output.remaining/1000).toFixed(1)} s left</strong></div></div>
 <progress aria-label="Cycle remaining" max={8000} value={output.remaining}/><p>The timer reports the controller state. The actual LED also needs the complete resistor and cathode-return path.</p>
 </section>
 <article className="ilw-part" data-selected={selected}><small>SELECTED PART</small><h3>{part.label}</h3><p>{part.does}</p><strong>How it connects</strong><p>{part.connects}</p></article></div><div className="ilw-power-panels">
 <section className="ilw-instructions"><h3>1 · Prepare the Arduino C++ sketch</h3><ol><li>Check D2 → reed → GND, D3 → Start → GND, and D9 → 220 Ω → LED anode with the cathode returned to GND.</li><li>Connect USB-A to the computer, then USB-B to the Uno. Wait for both plugs to seat.</li><li>Open <a href={sketchUrl} download>visible_light_interlock.ino</a> in Arduino IDE. No extra library is required.</li><li>Select Arduino Uno and your board’s USB port, then Upload. The controls below rehearse this with a simulated port.</li><li>Open Serial Monitor at 115200 baud. The sketch uses 35 ms button debounce and an eight-second non-blocking timer.</li></ol>
 <div className="ilw-actions"><button disabled={p.wiresBusy||watching} onClick={()=>{requestUsb(v=>!v);focusBench();}}>{requested?'Disconnect USB':'Connect USB'}</button><button disabled={!p.usbBusy||watching} onClick={()=>pauseUsb(v=>!v)}>{usbPaused?'Resume USB movement':'Pause USB movement'}</button><label>Board <select aria-label="Programming board" value={target.board} disabled={r.uploading||watching} onChange={e=>setTarget(t=>({...t,board:e.target.value as InterlockTarget['board']}))}><option value="none">Choose board</option><option value="uno">Arduino Uno</option><option value="other">Different board</option></select></label><label>Port <select aria-label="Programming port" value={target.port} disabled={r.uploading||watching} onChange={e=>setTarget(t=>({...t,port:e.target.value as InterlockTarget['port']}))}><option value="none">Choose port</option><option value="workshop">Simulated Uno USB port</option></select></label><button className="ilw-primary" disabled={watching||!interlockCanUpload(r,target,p)} onClick={()=>{runtime.current=interlockRuntimeUpload(runtime.current,target,physical.current);showR(runtime.current);}}>Simulate sketch upload</button></div>
 {r.uploading&&<progress aria-label="Upload progress" max={1800} value={r.uploadMs}/>}<p role="status">{r.notice}</p><p data-usb>{p.usbBusy?'USB connectors moving':p.usb?'USB seated · Uno powered':'USB off · Uno unpowered'}</p>
 <details><summary>Read the program</summary><pre style={{overflowX:'auto',whiteSpace:'pre-wrap'}}>{code}</pre></details></section>
 <section className="ilw-instructions"><h3>2 · Watch, then try it</h3><button onClick={()=>setCutaway(v=>!v)}>{cutaway?'Hide inspection cutaway':'Show inspection cutaway'}</button>{cutaway&&<p>Inspection cutaway hides the front panel and contact cover so you can see the light path. The actual lid angle and switch signal stay unchanged.</p>}<p>First press Start with the lid open: the cycle must stay off. Release Start, close the lid, then make a fresh press. Open the lid during a cycle to interrupt it immediately. Closing it again while Start is held must not restart the cycle.</p>
<h3>3 · Compare a disconnected input and output</h3><p>Disconnect USB before moving a conductor. An open D2 input reads HIGH through INPUT_PULLUP, so the closed lid cannot start the cycle. An open cathode return leaves the LED dark even if the sketch commands HIGH.</p><div className="ilw-actions"><button disabled={watching||requested||p.usb||p.usbBusy} onClick={()=>setFault('lid')}>Unplug D2 signal</button><button disabled={watching||requested||p.usb||p.usbBusy} onClick={()=>setFault('led')}>Unplug LED return</button><button disabled={watching||requested||p.usb||p.usbBusy} onClick={()=>setFault('none')}>Restore wiring</button></div><p data-fault>Wiring: {fault==='none'?'all conductors seated':fault==='lid'?'D2 signal plug withdrawn':'LED cathode return plug withdrawn'}</p>
 <button disabled={!p.usb||p.usbBusy||!r.programmed||r.uploading||watching} onClick={record}>Record current result</button><h3>Simulated Serial Monitor · 115200 baud</h3><pre aria-label="Simulated Serial Monitor" style={{whiteSpace:'pre-wrap'}}>{r.controller?.lines.join('\n')??'USB off or sketch not prepared.'}</pre></section>
 </div></div><p className="ilw-hint">Visible light demonstrates control logic, not disinfection. Geometry, contact range and light intensity are illustrated rather than measured.</p>
 </section>;
}

