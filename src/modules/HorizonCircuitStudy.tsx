import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Box3, Vector3, type Group } from 'three';
import { Play, Pause, Power, RotateCcw, ArrowLeft, Unplug, Plug } from 'lucide-react';
import Head from './HorizonMechanicalModel';
import CircuitModel from './HorizonCircuitModel';
import Lighting from './MimicStudioLighting';
import Caption from './HorizonStudyLabel';
import Usb from './HorizonUsb';
import Learning from './HorizonLearningPanel';
import type{HorizonEvidence,HorizonTrialContext}from'../data/horizon-learning';
import{horizonUsbInitial,horizonUsbTick,horizonUsbConnected,horizonUsbParts,horizonUsbRestParts}from'../data/horizon-usb';
import type{TapUsbMotion}from'../data/tap-usb';
import { trackerPointerEvents } from './tracker-pointer-events';
import { trackerSurfaceAnchor } from './tracker-surface-anchor';
import { horizonPreparedMechanics } from '../data/horizon-mechanics';
import { horizonStudyInitial, horizonStudyTick, horizonStudyPress, type HorizonStudyRuntime } from '../data/horizon-study-runtime';
import { horizonElectricalInitial, horizonElectricalPrepared, horizonElectricalFits, horizonElectricalStart, horizonElectricalTick, horizonElectricalUndo, horizonCircuit, type HorizonCircuitPose } from '../data/horizon-circuit';
import { horizonStudyParts } from '../data/horizon-study-parts';
import { horizonCircuitParts } from '../data/horizon-circuit-parts';
import './horizon-workshop-study.css';
const parts = [...horizonStudyParts, ...horizonCircuitParts,...horizonUsbParts,...horizonUsbRestParts], mechanics = horizonPreparedMechanics();
type Runtime = {
    study: HorizonStudyRuntime;
    session:number;presses:number;
    electrical: HorizonCircuitPose['assembly'];
    usbMotion:TapUsbMotion;
};
type Inputs = {
    usb: boolean;
    supply: boolean;
    program: boolean;
    paused: boolean;
    lamp: number;
    brightness: number;
    covered: boolean;
    withdrawn?: string;
};
function Engine({ runtime, heading, livePose, usbPose, inputs, publish, selected, focus }: {
    runtime: RefObject<Runtime>;livePose:RefObject<HorizonCircuitPose>;usbPose:RefObject<TapUsbMotion>;
    heading: RefObject<{
        pose: number;
    }>;
    inputs: Inputs;
    publish: (s: Runtime) => void;
    selected: string;
    focus: {
        id: string;
        token: number;
    };
}) {
    const s = useThree(), anchor = useRef<Group>(null), last = useRef(-1), elapsed = useRef(0);
    const frame = useCallback((id: string) => { s.scene.updateMatrixWorld(true); const bounds = new Box3(); s.scene.traverse(o => { if (o.userData.partId !== id && o.name !== id)
        return; for (let p: typeof o | null = o; p; p = p.parent)
        if (!p.visible)
            return; bounds.union(new Box3().setFromObject(o)); }); if (bounds.isEmpty())
        return false; if(runtime.current.electrical.active&&horizonElectricalFits[runtime.current.electrical.done]?.id===id){const fitting=s.scene.getObjectByName(id+'-fitting');const delta=fitting?.parent?fitting.parent.localToWorld(new Vector3()).sub(fitting.getWorldPosition(new Vector3())):new Vector3(0,-25,0);bounds.union(bounds.clone().translate(delta));} const centre = bounds.getCenter(new Vector3()), dir = (id==='horizon-usb-a-contacts'?new Vector3(-1,.6,.3):id==='horizon-usb-b-contacts'?new Vector3(1,.5,.25):id === 'horizon-ldr' ? new Vector3(0, 0, 1).applyAxisAngle(new Vector3(0, 1, 0), runtime.current.study.pose * Math.PI / 180) : new Vector3(.7, 1.1, 1.2)).normalize(), right = new Vector3().crossVectors(new Vector3(0, 1, 0), dir).normalize(), up = new Vector3().crossVectors(dir, right), camera = s.camera as any, tan = Math.tan(camera.fov * Math.PI / 360); let d = 14; for (const x of [bounds.min.x, bounds.max.x])
        for (const y of [bounds.min.y, bounds.max.y])
            for (const z of [bounds.min.z, bounds.max.z]) {
                const v = new Vector3(x, y, z).sub(centre);
                d = Math.max(d, v.dot(dir) + Math.max(Math.abs(v.dot(right)) / (tan * camera.aspect), Math.abs(v.dot(up)) / tan) * 1.2);
            } camera.position.copy(centre).addScaledVector(dir, d); (s.controls as any)?.target.copy(centre); (s.controls as any)?.update(); camera.updateProjectionMatrix(); return true; }, [s]);
    useEffect(() => () => { if ((window as any).__horizonCircuit?.scene === s.scene)
        delete (window as any).__horizonCircuit; }, [s.scene]);
    useFrame((_, dt) => { const ms = Math.min(100, dt * 1000), p = runtime.current, usbMotion=horizonUsbTick(p.usbMotion,ms,inputs.usb,inputs.paused),connected=horizonUsbConnected(usbMotion,inputs.usb),electrical = horizonElectricalTick(p.electrical, ms, inputs.paused), pose = { assembly: electrical, withdrawn: inputs.withdrawn }, circuit = horizonCircuit(pose, connected, inputs.supply), study = horizonStudyTick(p.study, ms, { usb: circuit.logic, servo: circuit.servoReady, program: inputs.program ? 'scan' : 'none', paused: inputs.paused, lamp: inputs.lamp, brightness: inputs.brightness, covered: inputs.covered, sensorReady: circuit.sensorReady }); runtime.current = { study, electrical,usbMotion,session:p.session+(!p.study.controller&&study.controller?1:0),presses:p.presses };usbPose.current=usbMotion; heading.current = study;livePose.current=pose; for (const name of ['horizon-yaw', 'horizon-servo-output']) {
        const o = s.scene.getObjectByName(name);
        if (o)
            o.rotation.y = study.pose * Math.PI / 180;
    } s.scene.updateMatrixWorld(true); if (last.current !== focus.token && frame(focus.id))
        last.current = focus.token; elapsed.current += dt; if (elapsed.current > (electrical.active ? 1 / 30 : .08)) {
        elapsed.current = 0;
        publish(runtime.current);
    } (window as any).__horizonCircuit = { scene: s.scene, camera: s.camera, gl: s.gl,pointer:s.pointer,raycaster:s.raycaster, controls: s.controls, frame, selected, parts, inputs, circuit, get state() { return runtime.current; } }; }, -1);
    useFrame(()=>{s.scene.updateMatrixWorld(true); if (anchor.current) {
        let target: Group | null = null;
        s.scene.traverse(o => { if (!target && o.userData.partId === selected)
            target = o as Group; });
        const p = target ? trackerSurfaceAnchor(target) : null;
        anchor.current.visible = !!p;
        if (p)
            anchor.current.position.copy(p);
    }},-.01);
    return <group ref={anchor}><Caption anchor={anchor} text={parts.find(p => p.id === selected)?.label ?? ''}/></group>;
}
export type HorizonCircuitCheckpoint={electrical:HorizonCircuitPose['assembly'];pose:number;loaded:boolean;lamp:number;brightness:number;covered:boolean;selected:string;withdrawn?:string;rows?:HorizonEvidence[]};
export default function HorizonCircuitStudy({ prepared = false,initialCheckpoint,onCheckpoint,onCanLeave,onBack,embedded=false }: {
    prepared?: boolean;embedded?:boolean;initialCheckpoint?:HorizonCircuitCheckpoint;onCheckpoint?:(s:HorizonCircuitCheckpoint)=>void;onCanLeave?:(safe:boolean)=>void;onBack?:()=>void;
}) {
    const runtime = useRef<Runtime>({session:0,presses:0, study: { ...horizonStudyInitial(), assembly: mechanics, pose: initialCheckpoint?.pose??0 }, electrical: initialCheckpoint?.electrical??(prepared ? horizonElectricalPrepared() : horizonElectricalInitial()),usbMotion:horizonUsbInitial() }), heading = useRef({ pose: 0 }), [view, publish] = useState(runtime.current), [rows,setRows]=useState<HorizonEvidence[]>(initialCheckpoint?.rows??[]),[usb, setUsb] = useState(false), [supply, setSupply] = useState(false), [program, setProgram] = useState(initialCheckpoint?.loaded??false), [paused, setPaused] = useState(initialCheckpoint?.electrical.active??false), [lamp, setLamp] = useState(initialCheckpoint?.lamp??40), [brightness, setBrightness] = useState(initialCheckpoint?.brightness??88), [covered, setCovered] = useState(initialCheckpoint?.covered??false), [withdrawn, setWithdrawn] = useState<string|undefined>(initialCheckpoint?.withdrawn), [selected, choose] = useState(initialCheckpoint?.selected??''), [focus, setFocus] = useState({ id: prepared || initialCheckpoint ? 'horizon-circuit-hardware' : 'horizon-uno-supports', token: 0 }), [notice, setNotice] = useState(initialCheckpoint?'Wiring checkpoint restored. Sources are off; USB reconnect starts a fresh sketch session.':prepared ? 'Prepared circuit inspection example. This does not complete a learner build.' : 'The mechanical head is prepared here. Assemble the circuit with both sources off.');
    const update = (s: Runtime) => { runtime.current = s; publish(s); }, inspect = (id: string) => { choose(id === 'horizon-uno-board' ? 'horizon-uno-pcb' : id); setFocus(f => ({ id, token: f.token + 1 })); }, complete = view.electrical.done === horizonElectricalFits.length, connected=horizonUsbConnected(view.usbMotion,usb),locked = usb || supply || view.usbMotion.unoWithdrawal<12 || view.usbMotion.hostWithdrawal<12, fit = horizonElectricalFits[view.electrical.done], pose = { assembly: view.electrical, withdrawn }, circuit = horizonCircuit(pose, connected, supply), part = parts.find(p => p.id === selected), controller = view.study.controller, inputs = { usb, supply, program, paused, lamp, brightness, covered, withdrawn };
    const livePose=useRef<HorizonCircuitPose>(pose),usbPose=useRef<TapUsbMotion>(view.usbMotion);
    const snapshot=useRef(()=>({electrical:runtime.current.electrical,pose:runtime.current.study.pose,loaded:program,lamp,brightness,covered,selected,withdrawn,rows}));snapshot.current=()=>({electrical:runtime.current.electrical,pose:runtime.current.study.pose,loaded:program,lamp,brightness,covered,selected,withdrawn,rows});
    useEffect(()=>{if(!onCheckpoint)return;const timer=setInterval(()=>onCheckpoint(snapshot.current()),300);return()=>{clearInterval(timer);onCheckpoint(snapshot.current());};},[onCheckpoint]);
    useEffect(()=>{onCanLeave?.(!locked&&!view.electrical.active);},[locked,view.electrical.active,onCanLeave]);
    heading.current = runtime.current.study;
    const press = () => { const c = horizonCircuit({ assembly: runtime.current.electrical, withdrawn }, horizonUsbConnected(runtime.current.usbMotion,usb), supply); if (!paused && c.buttonReady && program && runtime.current.study.controller?.phase === 'IDLE') {
        update({ ...runtime.current, presses:runtime.current.presses+1, study: horizonStudyPress(runtime.current.study) });document.querySelector('.hws-electric .hws-canvas')?.scrollIntoView({block:'center'});
        setFocus(f => ({ id: 'horizon-circuit-hardware', token: f.token + 1 }));
    } };
    const sourceToggle = () => { if (complete && !paused && !view.electrical.active)
        {setSupply(v => !v);setFocus(f=>({id:'horizon-source-cover',token:f.token+1}));document.querySelector('[aria-label="Interactive tracker electrical bench"]')?.scrollIntoView({block:'center'});} };
    const start = () => { const electrical = horizonElectricalStart(runtime.current.electrical, locked); if (electrical.active) {
        inspect(horizonElectricalFits[electrical.done].id);
        update({ ...runtime.current, electrical });
        setPaused(false);document.querySelector('[aria-label="Interactive tracker electrical bench"]')?.scrollIntoView({block:'center'});
    } };
    const plug = selected.match(/^horizon-wire-.+-(from|to)$/) ? selected : selected === 'horizon-servo-plug' ? selected : selected === 'horizon-sensor-positive-pin' ? 'horizon-sensor-positive' : selected === 'horizon-sensor-signal-pin' ? 'horizon-sensor-signal' : undefined;
    const reset = () => {setRows([]); setUsb(false); setSupply(false); setProgram(false); setWithdrawn(undefined); setPaused(false); choose(''); update({session:runtime.current.session+1,presses:0, study: { ...horizonStudyInitial(), assembly: mechanics, pose: 0 }, electrical: horizonElectricalInitial(),usbMotion:horizonUsbInitial() }); setNotice('Empty circuit. The head remains the explicitly prepared mechanical fixture.'); };
    const trialContext:HorizonTrialContext={session:view.session,presses:view.presses,paused,lamp,brightness,covered,supply,withdrawn,logic:circuit.logic,sensor:circuit.sensorReady,button:circuit.buttonReady,servo:circuit.servoReady,complete};
    const Heading=embedded?'h2':'h1';
    return <section className={'hws hws-electric'+(embedded?' hws-embedded':'')}><header className="hws-header"><div><span className="hws-kicker">{embedded?'CIRCUIT / CODE / OBSERVED RESULTS':'ATLAS / PRIVATE CIRCUIT STUDY'}</span><Heading>Connect the search.</Heading><p>Route the sensor, switch and servo leads. Follow the signal all the way to the moving head.</p></div><span className="hws-status">{embedded?(prepared?'Prepared coding example':`${view.electrical.done} /24 electrical fittings`):'24 electrical fittings · development preview'}</span></header><aside className="hws-scope"><b>Prepared head, real circuit geometry.</b> Sensor extensions are individually soldered and insulated before mounting the head. This study seats their free ends. USB power is gated by the visible host-first / Uno-last plug seating. These are simulated contacts; the browser does not connect to physical USB hardware. Open A0 inputs are invalid: this preview substitutes0 counts while showing the invalid circuit, not a prediction of real floating-input voltage.</aside>
 <div className="hws-layout"><div className="hws-viewer"><div className="hws-canvas" aria-label="Interactive tracker electrical bench"><Canvas shadows events={trackerPointerEvents} camera={{ position: [270, 350, 450], fov: 42, near: .1, far: 2200 }} dpr={[1, 1.5]}><color attach="background" args={['#20263e']}/><Lighting /><Head assembly={mechanics} pose={view.study.pose} {...{ lamp, brightness, covered, selected, choose }}/><Usb motion={usbPose} powered={connected} rows={view.study.controller?.lines??[]} {...{selected,choose}}/><CircuitModel {...{ pose, livePose, heading, selected, choose, supply }} usb={connected} pressed={view.study.clock < view.study.pressUntil} onScan={press} onSupply={sourceToggle}/><OrbitControls makeDefault enableDamping={false} minDistance={10} maxDistance={1300}/><Engine {...{ runtime, heading, livePose, usbPose, inputs, publish, selected, focus }}/></Canvas>{!complete&&<div className="hws-fit-overlay"><span>{view.electrical.done+1} /24 · {fit?.title}</span><button disabled={locked||view.electrical.active||paused} onClick={start}>{view.electrical.active?'Fitting…':'Next connection'}</button></div>}<span className="hws-view-hint">Click actual parts, plugs and wires · drag to rotate</span></div><div className="hws-view-tools"><button onClick={() => setFocus(f => ({ id: 'horizon-bench', token: f.token + 1 }))}>Whole bench</button><button onClick={()=>document.getElementById('horizon-learning')?.scrollIntoView({block:'start'})}>Experiments & instructions</button><button onClick={() => setFocus(f => ({ id: 'horizon-circuit-hardware', token: f.token + 1 }))}>Circuit view</button><button onClick={() => setFocus(f => ({ id: 'horizon-mini-board', token: f.token + 1 }))}>Breadboard close-up</button><button aria-pressed={paused} onClick={() => {publish(runtime.current);setPaused(v => !v);}}>{paused ? <Play size={16}/> : <Pause size={16}/>} {paused ? 'Resume' : 'Pause'}</button></div><div className="hws-readings"><div><span>Actual heading</span><strong>{view.study.pose.toFixed(1)}°</strong></div><div><span>Commanded</span><strong>{controller?.heading ?? '—'}°</strong></div><div><span>Valid sensor</span><strong>{circuit.sensorReady ? 'YES' : 'NO'}</strong></div><div><span>Servo ready</span><strong>{circuit.servoReady ? 'YES' : 'NO'}</strong></div></div><article className="hws-inspection"><span className="hws-kicker">ACTUAL PART / CONNECTION</span><h2>{part?.label ?? 'Select a part or plug'}</h2><p>{part?.what}</p><p><b>Connection:</b> {part?.connection}</p></article></div>
 <div className="hws-controls"><article className="hws-card"><span className="hws-kicker">ELECTRICAL ASSEMBLY</span><h2>{complete ? 'All circuit fittings seated' : fit?.title}</h2><p>{complete ? 'Seat both USB plugs, rehearse loading the scan sketch, then enable the separate servo source.' : fit?.why}</p><progress max={horizonElectricalFits.length} value={view.electrical.done}/><p className="hws-progress">{view.electrical.done} / {horizonElectricalFits.length} actions seated</p><button className="hws-primary" disabled={locked || complete || view.electrical.active || paused} onClick={start}><Play size={17}/>Fit next connection</button><button disabled={locked || !view.electrical.done || view.electrical.active || paused} onClick={() => { setRows([]);setProgram(false); setWithdrawn(undefined); update({ ...runtime.current, electrical: horizonElectricalUndo(runtime.current.electrical) }); }}><ArrowLeft size={17}/>Undo last connection</button></article><article className="hws-card"><span className="hws-kicker">TWO SEPARATE SOURCES</span><h2>Power and run the wired circuit</h2><div className="hws-power"><button disabled={!complete || paused || view.electrical.active} aria-pressed={usb} onClick={() => {setUsb(v => !v);setFocus(f=>({id:'horizon-usb-set',token:f.token+1}));document.querySelector('[aria-label="Interactive tracker electrical bench"]')?.scrollIntoView({block:'center'});}}><Power size={17}/>{usb ? 'Disconnect USB' : 'Connect USB'}</button><button disabled={!complete || paused || view.electrical.active} aria-pressed={supply} onClick={sourceToggle}><Power size={17}/>{supply ? 'Servo 5V ON' : 'Servo 5V OFF'}</button></div><small>{connected?'USB seated · Uno logic live':usb?'USB seating · Uno off':view.usbMotion.unoWithdrawal<12||view.usbMotion.hostWithdrawal<12?'USB disconnecting':'USB disconnected'}</small><button className="hws-primary" disabled={!complete || !connected || supply || paused} onClick={() => { setProgram(true); update({ ...runtime.current, study: { ...runtime.current.study, controller: null, clock: 0, pressUntil: 0 } }); setNotice('Virtual upload complete. The real Arduino C++ sketch is available below.'); }}>Load scan sketch</button><a href="./project-files/automatic_solar_sweep.ino" download>Download Arduino C++ sketch</a><label>Lamp direction <b>{lamp}°</b><input aria-label="Lamp direction" type="range" min="-60" max="60" step="10" value={lamp} disabled={paused || controller?.phase === 'SCAN' || controller?.phase === 'RETURN'} onChange={e => setLamp(+e.target.value)}/></label><button className="hws-primary" disabled={!circuit.buttonReady || !program || paused || controller?.phase !== 'IDLE'} onClick={press}><Play size={17}/>Press Scan</button><button disabled={paused} aria-pressed={covered} onClick={() => setCovered(v => !v)}>{covered ? 'Remove sensor cover' : 'Cover sensor aperture'}</button><p>Click the actual Scan cap to operate the switch. USB runs the code even if a missing D9 / REF connection prevents physical motion.</p></article>
 <article className="hws-card"><span className="hws-kicker">FOLLOW A DISCONNECTION</span><h2>What breaks this path?</h2><p>Switch both sources off, select an actual removable plug, then lift it. Re-enable power and compare commanded heading with actual movement.</p><button disabled={!complete || locked || paused || !plug || !!withdrawn} onClick={() => { setWithdrawn(plug); setNotice('Selected plug lifted25mm. Its contact no longer overlaps the socket spring.'); }}><Unplug size={17}/>Lift selected plug</button><button disabled={locked || paused || !withdrawn} onClick={() => { setWithdrawn(undefined); setNotice('Plug reseated. Reconnect both sources and test again.'); }}><Plug size={17}/>Reseat lifted plug</button><p>{withdrawn ? 'Lifted: ' + withdrawn : 'All introduced plugs remain in their current assembly positions.'}</p></article><p className="hws-notice" role="status">{notice}</p><button onClick={reset}><RotateCcw size={16}/>Start empty circuit</button>{onBack&&<button disabled={locked||view.electrical.active} onClick={()=>{onCheckpoint?.(snapshot.current());onBack();}}>Back to mechanical guide</button>}</div></div>
 <article className="hws-card"><span className="hws-kicker">LIVE SKETCH SAMPLES</span><h2>{!circuit.sensorReady ? 'Sensor circuit not valid' : controller?.phase === 'SCAN' ? 'Sweeping the wired head' : controller?.dim ? 'Dim sweep · earlier heading preserved' : 'Read the signal, then watch the result'}</h2><p>Sampled {controller?.samples.length ?? 0} /13 headings. Retained heading: {controller?.retained ?? '—'}°. Automatic re-scan remains enabled25 seconds after return.</p><div className="hws-table"><table><thead><tr><th>Command</th><th>Actual pose</th><th>A0 count</th><th>Interpretation</th></tr></thead><tbody>{controller?.samples.map(p => <tr key={p.heading}><td>{p.heading}°</td><td>{p.actual.toFixed(1)}°</td><td>{circuit.sensorReady ? p.count : 'Invalid'}</td><td>{Math.abs(p.actual - p.heading) < .1 ? 'Output followed command' : 'Code ran; output did not reach command'}</td></tr>)}</tbody></table></div></article>
 <Learning controller={controller} context={trialContext} actual={view.study.pose} rows={rows} onRows={setRows} focus={id=>setFocus(f=>({id,token:f.token+1}))}/>
 </section>;
}
