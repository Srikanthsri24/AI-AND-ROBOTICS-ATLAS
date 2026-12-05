import {useState,useRef,useCallback,useEffect,type RefObject} from 'react';
import {createRoot} from 'react-dom/client';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import {Vector3,PerspectiveCamera} from 'three';
import Enclosure from '../../src/modules/LightInterlockEnclosure';
import Electronics from '../../src/modules/LightInterlockElectronics';
import Wires from '../../src/modules/LightInterlockWires';
import Usb from '../../src/modules/LightInterlockUsbParts';
import Bridge,{type InterlockLive} from '../../src/modules/LightInterlockRuntimeBridge';
import LidMotion from '../../src/modules/LightInterlockLidMotion';
import CycleLight from '../../src/modules/LightInterlockCycleLight';
import Caption from '../../src/modules/SolarMeterPartCaption';
import {solarVisibleBox} from '../../src/data/solar-meter-inspection';
import {interlockRuntimeInitial,interlockCanUpload,interlockRuntimeUpload,interlockRuntimeReset,interlockRuntimeOutput,type InterlockRuntime,type InterlockTarget} from '../../src/data/light-interlock-runtime';
import {interlockEnclosureParts} from '../../src/data/light-interlock-layout';
import {interlockElectronicParts} from '../../src/data/light-interlock-electronics';
import {interlockWireParts,interlockSleeveParts,type InterlockMotions} from '../../src/data/light-interlock-wiring';
import {interlockUsbParts} from '../../src/data/light-interlock-usb';
const parts=[...interlockEnclosureParts,...interlockElectronicParts,...interlockWireParts,...interlockSleeveParts,...interlockUsbParts],noop=()=>{};
function Inspector({runtime,physical}:{runtime:RefObject<InterlockRuntime>;physical:RefObject<InterlockLive>}){const s=useThree();useFrame(()=>Object.assign(window,{__interlockPowered:{...s,runtime:runtime.current,physical:physical.current}}));return null;}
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
function App(){
 const runtime=useRef(interlockRuntimeInitial()),physical=useRef<InterlockLive>({usb:false,usbBusy:false,lidLow:false,startLow:false,ledLoop:true,angle:65,contactClosed:false,pressed:false,wiresBusy:false});
 const [r,showR]=useState(runtime.current),[p,showP]=useState(physical.current),[requested,requestUsb]=useState(false),[usbPaused,pauseUsb]=useState(false),[angle,setAngle]=useState(65),[cutaway,setCutaway]=useState(false),[lidTarget,setLidTarget]=useState(65),[pressed,setPressed]=useState(false),[selected,choose]=useState('interlock-host-body'),[view,setView]=useState<{kind:'whole'|'box'|'usb';tick:number}>({kind:'whole',tick:0}),[target,setTarget]=useState<InterlockTarget>({board:'none',port:'none'}),[fault,setFault]=useState<'none'|'lid'|'led'>('none'),[code,setCode]=useState('');
 useEffect(()=>{fetch('/project-files/visible_light_interlock.ino').then(s=>s.text()).then(setCode);},[]);
 const show=useCallback((s:InterlockRuntime,p:InterlockLive)=>{showR(s);showP({...p});},[]),onAngle=useCallback((a:number)=>setAngle(a),[]),output=interlockRuntimeOutput(r,p),part=parts.find(p=>p.id===selected)!,motions:InterlockMotions=fault==='lid'?{'contact-signal':{from:0,to:12}}:fault==='led'?{'led-cathode':{from:0,to:12}}:{};
 return <main style={{fontFamily:'system-ui',color:'#302344',padding:20,maxWidth:1200,margin:'auto'}}>
 <p>Development fixture · programming and powered trials · visible LED only</p><h1>Program, close, press and observe</h1><p>The complete unpowered build is fitted here. This standalone browser simulates USB and the Arduino sketch; it does not access a physical board.</p>
 <div style={{height:'clamp(380px,50vw,600px)',position:'relative',borderRadius:18,overflow:'hidden'}}><Canvas shadows camera={{position:[420,400,500],fov:42,near:.1,far:2400}}>
 <color attach="background" args={['#eeeaf5']}/><ambientLight intensity={1}/><directionalLight position={[150,350,120]} intensity={2.3} castShadow shadow-mapSize={[2048,2048]} shadow-camera-left={-350} shadow-camera-right={450} shadow-camera-top={400} shadow-camera-bottom={-400}/><directionalLight position={[-160,200,-180]} intensity={.7}/>
 <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.1,0]} receiveShadow><planeGeometry args={[1000,900]}/><meshStandardMaterial color="#d7d0e1" roughness={.9}/></mesh>
 <group name="interlock-powered-bench"><Enclosure {...{angle,selected,choose,cutaway}}/><Electronics {...{selected,choose,pressed}} lit={output.lit} powered={p.usb}/><Wires {...{selected,choose,motions}} animate/><Usb {...{requested,selected,choose}} paused={usbPaused} onPowerChange={noop} onBusyChange={noop} rows={r.controller?.lines??[]}/><CycleLight lit={output.lit}/></group>
 <LidMotion requested={lidTarget} onUpdate={onAngle}/><Bridge {...{runtime,physical}} onUpdate={show}/><Camera {...{view}}/><Caption id={selected} parts={parts}/><OrbitControls makeDefault minDistance={5} maxDistance={1600}/><Inspector {...{runtime,physical}}/>
 </Canvas></div>
 <div style={{display:'flex',flexWrap:'wrap',gap:10,marginBlock:16}}>{(['whole','box','usb']as const).map(kind=><button key={kind} onClick={()=>{setView(v=>({kind,tick:v.tick+1}));if(kind==='box')choose('interlock-led-lens');}}>{kind==='whole'?'Whole workbench':kind==='box'?'View enclosure':'View Uno USB'}</button>)}</div>
 <section style={{background:'#fff',padding:20,border:'1px solid #d8cce9',borderRadius:16}}><h2>1 · Prepare the Arduino C++ sketch</h2><ol><li>Check D2 → reed → GND, D3 → Start → GND, and D9 → 220 Ω → LED anode with the cathode returned to GND.</li><li>Connect USB-A to the computer, then USB-B to the Uno. Wait for both plugs to seat.</li><li>Open <a href="/project-files/visible_light_interlock.ino" download>visible_light_interlock.ino</a> in Arduino IDE. No extra library is required.</li><li>Select Arduino Uno and your board’s USB port, then Upload. The controls below rehearse this with a simulated port.</li><li>Open Serial Monitor at 115200 baud. The sketch uses 35 ms button debounce and an eight-second non-blocking timer.</li></ol>
 <div style={{display:'flex',flexWrap:'wrap',gap:10}}><button disabled={p.wiresBusy} onClick={()=>requestUsb(v=>!v)}>{requested?'Disconnect USB':'Connect USB'}</button><button disabled={!p.usbBusy} onClick={()=>pauseUsb(v=>!v)}>{usbPaused?'Resume USB movement':'Pause USB movement'}</button><label>Board <select aria-label="Programming board" value={target.board} disabled={r.uploading} onChange={e=>setTarget(t=>({...t,board:e.target.value as InterlockTarget['board']}))}><option value="none">Choose board</option><option value="uno">Arduino Uno</option><option value="other">Different board</option></select></label><label>Port <select aria-label="Programming port" value={target.port} disabled={r.uploading} onChange={e=>setTarget(t=>({...t,port:e.target.value as InterlockTarget['port']}))}><option value="none">Choose port</option><option value="workshop">Simulated Uno USB port</option></select></label><button disabled={!interlockCanUpload(r,target,p)} onClick={()=>{runtime.current=interlockRuntimeUpload(runtime.current,target,physical.current);showR(runtime.current);}}>Simulate sketch upload</button></div>
 {r.uploading&&<progress aria-label="Upload progress" max={1800} value={r.uploadMs}/>}<p role="status">{r.notice}</p><p data-usb>{p.usbBusy?'USB connectors moving':p.usb?'USB seated · Uno powered':'USB off · Uno unpowered'}</p>
 <details><summary>Read the program</summary><pre style={{overflowX:'auto',whiteSpace:'pre-wrap'}}>{code}</pre></details></section>
 <section style={{background:'#fff',padding:20,border:'1px solid #d8cce9',borderRadius:16,marginBlock:16}}><h2>2 · Test the real input and output paths</h2><button onClick={()=>setCutaway(v=>!v)}>{cutaway?'Hide inspection cutaway':'Show inspection cutaway'}</button>{cutaway&&<p>Inspection cutaway hides the front panel and contact cover so you can see the light path. The actual lid angle and switch signal stay unchanged.</p>}<p>First press Start with the lid open: the cycle must stay off. Release Start, close the lid, then make a fresh press. Open the lid during a cycle to interrupt it immediately. Closing it again while Start is held must not restart the cycle.</p>
 <div style={{display:'flex',flexWrap:'wrap',gap:10}}><button onClick={()=>setLidTarget(v=>v===0?65:0)}>{lidTarget===0?'Open lid':'Close lid'}</button><button onClick={()=>setPressed(v=>!v)}>{pressed?'Release Start':'Press Start'}</button><button disabled={!p.usb||!r.programmed||r.uploading} onClick={()=>{runtime.current=interlockRuntimeReset(runtime.current,physical.current);showR(runtime.current);}}>Reset controller</button></div>
 <p data-live>Angle {p.angle.toFixed(1)}° · reed {p.contactClosed?'closed':'open'} · D2 {p.lidLow?'LOW':'HIGH'} · D3 {p.startLow?'LOW':'HIGH'} · command {output.command?'HIGH':'LOW'} · visible LED {output.lit?'ON':'OFF'} · {output.running?'Cycle running':'Cycle stopped'} · {(output.remaining/1000).toFixed(1)} seconds left</p>
 <progress aria-label="Cycle remaining" max={8000} value={output.remaining}/><p>The timer reports the controller state. The actual LED also needs the complete resistor and cathode-return path.</p>
 <h3>3 · Compare a disconnected input and output</h3><p>Disconnect USB before moving a conductor. An open D2 input reads HIGH through INPUT_PULLUP, so the closed lid cannot start the cycle. An open cathode return leaves the LED dark even if the sketch commands HIGH.</p><div style={{display:'flex',flexWrap:'wrap',gap:10}}><button disabled={requested||p.usb||p.usbBusy} onClick={()=>setFault('lid')}>Unplug D2 signal</button><button disabled={requested||p.usb||p.usbBusy} onClick={()=>setFault('led')}>Unplug LED return</button><button disabled={requested||p.usb||p.usbBusy} onClick={()=>setFault('none')}>Restore wiring</button></div><p data-fault>Wiring: {fault==='none'?'all conductors seated':fault==='lid'?'D2 signal plug withdrawn':'LED cathode return plug withdrawn'}</p>
 <h3>Simulated Serial Monitor · 115200 baud</h3><pre aria-label="Simulated Serial Monitor" style={{whiteSpace:'pre-wrap'}}>{r.controller?.lines.join('\n')??'USB off or sketch not prepared.'}</pre></section>
 <article data-selected={selected}><h2>{part.label}</h2><p>{part.does}</p><p>{part.connects}</p></article><p>Visible light is a teaching demonstration, not disinfection. Geometry, magnetic threshold, cable motion and light intensity are authored illustrations.</p>
 </main>;
}
createRoot(document.getElementById('root')!).render(<App/>);
