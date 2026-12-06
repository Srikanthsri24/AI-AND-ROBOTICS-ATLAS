import {bleArmWireFits,bleArmWiringReady,bleArmWireView} from '../data/ble-arm-wiring';
import {BleArmCompleteModel} from './BleArmWorkshopPreview';
import HarnessBench from './BleArmHarnessBench';
import {BleArmLogicLabels} from './BleArmLogicHarness';
import {BleArmUsbLabels} from './BleArmUsbHardware';
import {BleArmPowerLabels} from './BleArmPowerHardware';
import {BleArmHarnessLabels} from './BleArmExtensionHarness';
import {useCallback,useEffect,useMemo,useRef,useState,type RefObject} from 'react';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import {Box3,Vector3,type Group,type Object3D} from 'three';
import {Check,ChevronRight,Pause,Play,Power,Radio,RotateCcw} from 'lucide-react';
import {bleArmAssemblyInitial,bleArmAssemblyAct,bleArmMechanicsReady,bleArmControllersReady,type BleArmAssemblyAction,type BleArmAssemblyFlow} from '../data/ble-arm-assembly-flow';
import {bleArmCalibrationChecks,bleArmServiceLessons,bleArmServiceCommandText,bleArmServiceObserve} from '../data/ble-arm-calibration';
import {bleArmBenchOutputs} from '../data/ble-arm-bench';
import {bleArmBoardFits} from '../data/ble-arm-board-assembly';
import BoardAssembly from './BleArmBoardAssembly';
import {armNames} from '../data/ble-arm';
import {raArmMechanicalFits} from '../data/rover-arm-assembly';
import {raArmNeutral} from '../data/rover-arm-mechanics';
import {raArmUnoAt,raArmPcaAt} from '../data/rover-arm-electronics';
import {raServoParts} from '../data/rover-arm-servo';
import {raCalibrationServoAt,raCalibrationLeadParts} from '../data/rover-arm-calibration-jig';
import {raArmSupplyParts} from '../data/rover-arm-supply';
import {bleArmRadioAt} from '../data/ble-arm-logic-harness';
import {bleArmWorkshopParts} from '../data/ble-arm-workshop-parts';
import BleArmBenchMounts from './BleArmBenchMounts';
import {RaCalibrationServoLead} from './RoverArmCalibrationJig';
import Servo from './RoverArmServoParts';
import Arm from './RoverArmMechanics';
import Anchors from './RoverArmAnchors';
import Uno from './BluetoothCarUno';
import Pca from './RoverArmPcaParts';
import RadioBoard from './BluetoothWorkshopBoards';
import Supply from './RoverArmSupplyParts';
import Usb from './BleArmUsbHardware';
import Logic from './BleArmLogicHarness';
import Lighting from './MimicStudioLighting';
import Label from './TrackerPartLabel';
import {trackerSurfaceAnchor} from './tracker-surface-anchor';
import {trackerPointerEvents} from './tracker-pointer-events';
import {retainedTubeRaycast} from './retained-tube-raycast';
import './ble-arm-assembly.css';

const parts=new Map([...bleArmWorkshopParts,...raServoParts('ra-calibration-servo','Unloaded servo'),...raCalibrationLeadParts,...raArmSupplyParts,
 {id:'ra-calibration-plug',label:'Selected channel · three-contact service plug',description:'Its three spring contacts seat on the selected PCA9685 channel’s GND, V+ and signal pins. Brown is return, red is the separate servo supply and orange carries the position command.'},
 {id:'ble-service-unloaded-servo',label:'Unloaded servo on the service jig',description:'The case stays still while the bare output spline turns. The horn and arm link are deliberately removed for these checks. The three-wire plug connects only the selected driver channel.'},
].map(p=>[p.id,p]));
const activeFitting=(flow:BleArmAssemblyFlow)=>flow.phase==='wiring'?flow.wiring.active:flow.phase==='boards'?flow.boards.active:flow.assembly.active;
function visible(o:Object3D){for(let n:Object3D|null=o;n;n=n.parent)if(!n.visible)return false;return true;}
function SceneModel({flow,selected,choose}:{flow:BleArmAssemblyFlow;selected:string;choose:(id:string)=>void}){
 const root=useRef<Group>(null);useEffect(()=>{root.current?.traverse(o=>{const mesh=o as any;if(mesh.isMesh&&mesh.geometry?.type==='TubeGeometry')mesh.raycast=retainedTubeRaycast;});},[flow.phase]);
 const service=flow.service,b=service.bench,supply={on:b.servo,voltage:6,positive:{source:0,terminal:0,tight:true},negative:{source:0,terminal:0,tight:true}};
 if(flow.phase==='wiring'){const bench=flow.wiring.bench;return <group ref={root} name="ble-assembly-scene"><HarnessBench {...{selected,choose}}/><BleArmCompleteModel {...{bench,selected,choose}} cutaway={false} toggleServo={()=>{}}/><BleArmLogicLabels fit={bench.logicFit} selected={selected}/><BleArmUsbLabels fit={bench.usbFit} selected={selected}/><BleArmPowerLabels power={bench.power} selected={selected}/><BleArmHarnessLabels fit={bench.harness} angles={bench.pose.angles} selected={selected}/></group>;}
 return <group ref={root} name="ble-assembly-scene">
  <BleArmBenchMounts {...{selected,choose}} boardHardware={flow.phase!=='mechanics'} assembly={flow.phase==='boards'?flow.boards:undefined}/>
  {flow.phase==='unloaded-checks'?<group name="ble-service-jig">
   <group position={[...raArmUnoAt]} scale={50}><Uno partPrefix="ble-arm-" selected={selected} select={choose} powered={b.logic} individualHeaders cpuGlyphs exactContacts exactHeaders flatUsbContacts/></group>
   <group position={[...raArmPcaAt]}><Pca {...{selected,choose}}/></group>
   <group position={[...bleArmRadioAt]} scale={1/.03}><RadioBoard kind="bluefruit" idPrefix="ble-arm-radio" selected={selected} select={choose} powered={b.logic} connected={b.connected} uart={b.uart} individualHeaders individualComponents cpuGlyphs flatHeaderPins/></group>
   <Logic fit={b.logicFit} {...{selected,choose}}/><Supply state={supply} {...{selected,choose}}/><Usb fit={b.usbFit} host={b.host} {...{selected,choose}}/>
   <group name="ble-service-unloaded-servo" userData={{partId:'ble-service-unloaded-servo'}} position={[...raCalibrationServoAt]}><Servo prefix="ra-calibration-servo" {...{selected,choose}} angle={b.pose.angles[service.channel]-raArmNeutral[service.channel]} hornVisible={false} leadVisible={false} shaftIndexMark/></group>
   <RaCalibrationServoLead channel={service.channel} {...{selected,choose}}/>
  </group>:<group name="ble-assembly-mechanism"><Arm {...{selected,choose}} angles={raArmNeutral} assembly={flow.assembly}/><Anchors {...{selected,choose}} assembly={flow.assembly}/>{flow.phase==='boards'&&<BoardAssembly assembly={flow.boards} {...{selected,choose}}/>}</group>}
 </group>;
}
function Runtime({state,paused,selected,focus,publish}:{state:RefObject<BleArmAssemblyFlow>;paused:boolean;selected:string;focus:{id:string;token:number};publish:(s:BleArmAssemblyFlow)=>void}){
 const s=useThree(),anchor=useRef<Group>(null),lastFocus=useRef(-1),elapsed=useRef(0);
 useEffect(()=>()=>{if((window as any).__bleArmAssemblyFlow?.scene===s.scene)delete (window as any).__bleArmAssemblyFlow;},[s.scene]);
 const frame=useCallback((id:string)=>{
  let target=s.scene.getObjectByName(id);if(!target)s.scene.traverse(o=>{if(!target&&o.userData.partId===id)target=o;});if(!target||!visible(target))return false;s.scene.updateMatrixWorld(true);
  const bounds=new Box3(),points:Vector3[]=[];target.traverse(o=>{const mesh=o as any;if(!mesh.isMesh||'text' in mesh||!visible(o))return;mesh.geometry.computeBoundingBox();const box=mesh.geometry.boundingBox;if(!box)return;bounds.union(box.clone().applyMatrix4(mesh.matrixWorld));for(const x of[box.min.x,box.max.x])for(const y of[box.min.y,box.max.y])for(const z of[box.min.z,box.max.z])points.push(new Vector3(x,y,z).applyMatrix4(mesh.matrixWorld));});
  if(bounds.isEmpty())return false;
  if(activeFitting(state.current)){bounds.expandByScalar(state.current.phase==='wiring'?14:state.current.phase==='boards'?30:60);points.length=0;for(const x of[bounds.min.x,bounds.max.x])for(const y of[bounds.min.y,bounds.max.y])for(const z of[bounds.min.z,bounds.max.z])points.push(new Vector3(x,y,z));}
  const centre=bounds.getCenter(new Vector3()),aspect=s.size.width/s.size.height,vertical=Math.tan(42*Math.PI/360)*.88,approach=state.current.phase==='wiring'?bleArmWireView(id,state.current.wiring.bench.pose.angles):null,direction=(approach?new Vector3(...approach):id==='ble-controller-boards'?new Vector3(-.2,1.8,.6):new Vector3(-1,/(?:^|-)(?:nut|nuts)(?:-|$)/.test(id)?-.55:.8,1.2)).normalize(),right=new Vector3(0,1,0).cross(direction).normalize(),up=direction.clone().cross(right).normalize();let distance=25;
  for(const point of points){const v=point.sub(centre),depth=v.dot(direction);distance=Math.max(distance,depth+Math.abs(v.dot(right))/(vertical*aspect),depth+Math.abs(v.dot(up))/vertical);}
  s.camera.position.copy(centre).addScaledVector(direction,distance);(s.controls as any)?.target.copy(centre);(s.controls as any)?.update();return true;
 },[s.scene,s.camera,s.controls,s.size.width,s.size.height,state]);
 useFrame((_,dt)=>{
  const current=state.current,active=current.phase==='unloaded-checks'?current.service.bench.host||current.service.bench.servo:!!activeFitting(current);
  if(!paused&&!document.hidden&&active){state.current=bleArmAssemblyAct(current,{type:'advance',ms:Math.min(100,dt*1000)*(current.phase==='wiring'?.4:1)});elapsed.current+=dt*1000;if(elapsed.current>=40||current.phase!=='unloaded-checks'&&activeFitting(current)&&!activeFitting(state.current)){publish(state.current);elapsed.current=0;}}
  if(lastFocus.current!==focus.token&&frame(focus.id))lastFocus.current=focus.token;
  let target:Object3D|undefined;s.scene.traverse(o=>{if(!target&&o.userData.partId===selected&&visible(o))target=o;});const at=target?trackerSurfaceAnchor(target):null;
  if(anchor.current){anchor.current.visible=!!at;if(at)anchor.current.position.copy(at);}
  (window as any).__bleArmAssemblyFlow={get flow(){return state.current;},paused,selected,scene:s.scene,camera:s.camera,gl:s.gl,parts,frame};
 });
 return <group ref={anchor}><Label anchor={anchor} text={state.current.phase==='wiring'&&(/^ble-arm-wire-/.test(selected)||/^ble-arm-power-/.test(selected)||/^ra-arm-usb-/.test(selected)||/^ble-arm-servo-\d-(ground|power|signal)-extension/.test(selected))?'':parts.get(selected)?.label??''}/></group>;
}
export default function BleArmAssemblyPreview({initialFlow=bleArmAssemblyInitial}:{initialFlow?:()=>BleArmAssemblyFlow}={}){
 const[flow,setFlow]=useState(initialFlow),state=useRef(flow),[paused,setPaused]=useState(false),[selected,setSelected]=useState('ra-calibration-servo-shaft'),[focus,setFocus]=useState({id:'ble-service-unloaded-servo',token:0}),[notice,setNotice]=useState(''),[reviewId,setReviewId]=useState('');
 const publish=useCallback((next:BleArmAssemblyFlow)=>{state.current=next;setFlow(next);},[]),inspect=useCallback((id:string)=>{setSelected(id);},[]),show=useCallback((id:string)=>setFocus(f=>({id,token:f.token+1})),[]),chooseFromModel=useCallback((id:string)=>{setSelected(id);setReviewId('');},[]);
 const act=(action:BleArmAssemblyAction)=>{try{const next=bleArmAssemblyAct(state.current,action);publish(next);setNotice('');if(['fit','begin-mechanics','begin-boards','begin-wiring','select'].includes(action.type))setReviewId('');if(action.type==='fit'){const fit=(next.phase==='wiring'?bleArmWireFits:next.phase==='boards'?bleArmBoardFits:raArmMechanicalFits).find(f=>f.id===action.id)!;inspect(fit.part);show(fit.part);}if(action.type==='begin-mechanics'||action.type==='begin-boards'||action.type==='begin-wiring'){inspect('ble-arm-benchplate');show('ble-assembly-scene');}if(action.type==='select'){inspect('ra-calibration-servo-shaft');show('ble-service-unloaded-servo');}if(innerWidth<=800&&(['request','observe','fit','begin-mechanics','begin-boards','begin-wiring'].includes(action.type)||(['power','connect'].includes(action.type)&&next.service.bench.logic&&next.service.bench.servo&&next.service.bench.connected)))requestAnimationFrame(()=>document.querySelector('.baf-visual')?.scrollIntoView({behavior:'smooth',block:'start'}));}catch(e){setNotice((e as Error).message);}};
 const service=flow.service,b=service.bench,step=bleArmCalibrationChecks[service.observed.length],lesson=step?bleArmServiceLessons[step]:null,mounting=flow.phase==='boards',wiring=flow.phase==='wiring',fits=wiring?bleArmWireFits:mounting?bleArmBoardFits:raArmMechanicalFits,fitState=wiring?flow.wiring:mounting?flow.boards:flow.assembly,current=fits[fitState.completed.length],reviewFit=fits.find(f=>f.id===reviewId),displayFit=reviewFit??current,part=parts.get(selected),recorded=flow.assembly.calibrated.map(c=>c.channel),mechanicsReady=bleArmMechanicsReady(flow),controllersReady=bleArmControllersReady(flow),wiringReady=wiring&&bleArmWiringReady(flow.wiring),stageReady=wiring?wiringReady:mounting?controllersReady:mechanicsReady,delivered=bleArmBenchOutputs(b)[service.channel].pulseUs;

 const canObserve=useMemo(()=>{if(!step)return false;try{bleArmServiceObserve(service,step);return true;}catch{return false;}},[service,step]);
 useEffect(()=>{if(mechanicsReady){inspect('ra-arm-palm');show('ble-assembly-mechanism');}if(controllersReady){inspect('ble-arm-radio-pcb');show('ble-controller-boards');}},[mechanicsReady,controllersReady,inspect,show]);
 const returnToCurrent=()=>{setReviewId('');inspect(stageReady?(wiring?'ra-arm-usb-a-grip':mounting?'ble-arm-radio-pcb':'ra-arm-palm'):fits[fitState.completed.length-1]?.part??'ble-arm-benchplate');show(wiring?'ble-assembly-scene':mounting?(fitState.completed.some(id=>id.endsWith('-board'))?'ble-controller-boards':'ble-assembly-scene'):'ble-assembly-mechanism');};
 const rootUrl=new URL('./',document.baseURI).href;
 return <main className="baf-workshop">
  <header className="baf-heading"><a href={rootUrl+'#/project-builder/directory-64/overview'}>← Project overview</a><div><span className="baf-eyebrow">GUIDED 3D WORKSHOP · ASSEMBLY PREVIEW</span><h1>Build your Bluetooth robotic arm</h1><p>Check the servos, assemble the arm, mount its controllers and connect the final wiring.</p></div><button className="baf-reset" onClick={()=>{publish(bleArmAssemblyInitial());setReviewId('');setPaused(false);inspect('ra-calibration-servo-shaft');show('ble-service-unloaded-servo');setNotice('');}}><RotateCcw size={16}/> Restart preview</button></header>
  <nav className="baf-phases" aria-label="Workshop stages">
   <div className={flow.phase==='unloaded-checks'?'active':'complete'}><span>{flow.phase!=='unloaded-checks'?<Check size={17}/>:1}</span><div><strong>Unloaded servo checks</strong><small>{recorded.length} of 6 checked and recorded</small></div></div><ChevronRight size={20}/>
   <div className={flow.phase==='mechanics'?'active':mounting||wiring?'complete':''}><span>{mounting||wiring?<Check size={17}/>:2}</span><div><strong>Assemble the mechanism</strong><small>{flow.assembly.completed.length} of {raArmMechanicalFits.length} fittings</small></div></div><ChevronRight size={20}/>
   <div className={mounting?'active':wiring?'complete':''}><span>{wiring?<Check size={17}/>:3}</span><div><strong>Mount the controllers</strong><small>{flow.boards.completed.length} of {bleArmBoardFits.length} fittings</small></div></div><ChevronRight size={20}/>
   <div className={wiring?'active':''}><span>4</span><div><strong>Connect the wiring</strong><small>{flow.wiring.completed.length} of {bleArmWireFits.length} connections</small></div></div>
  </nav>
  <div className="baf-layout"><section className="baf-visual">
   <div className="baf-scene-heading"><div><span className="baf-eyebrow">{flow.phase==='unloaded-checks'?'PREWIRED SERVICE JIG':wiring?'FINAL WIRING':mounting?'CONTROLLER MOUNTING':'MECHANICAL FITTING'}</span><h2>{flow.phase==='unloaded-checks'?armNames[service.channel]+' · unloaded servo':reviewFit?'Review: '+reviewFit.title:stageReady?(wiring?'Final wiring connected':mounting?'Controllers mounted':'Mechanism assembled'):current?.title}</h2></div><button onClick={()=>setPaused(p=>!p)} aria-label={paused?'Resume animation':'Pause animation'}>{paused?<Play size={16}/>:<Pause size={16}/>} {paused?'Resume':'Pause'}</button></div>
   <div className="baf-canvas"><Canvas camera={{position:[-110,100,170],fov:42,near:.1,far:5000}} shadows events={trackerPointerEvents}><Lighting/><SceneModel {...{flow,selected}} choose={chooseFromModel}/><Runtime state={state} {...{paused,selected,focus,publish}}/><OrbitControls makeDefault minDistance={10} maxDistance={2000}/></Canvas><div className="baf-scene-hint">Drag to orbit · Scroll to zoom · Click a part to inspect it</div></div>
   <div className="baf-mobile-actions">
    {flow.phase!=='unloaded-checks'?<><p>{displayFit?.instruction??(wiring?'Final wiring is connected with both sources off. Operating checks and the transfer trial remain separate.':mounting?'The controllers are mounted. Continue with the final wiring.':'The mechanism is assembled. Continue by mounting the controllers.')}</p>{reviewFit?<button aria-label="3D view: Return to current stage" onClick={returnToCurrent}>Return to current stage</button>:current&&<button className="primary" aria-label="3D view: Fit this part" disabled={paused||!!fitState.active} onClick={()=>act({type:'fit',id:current.id})}>{fitState.active?'Fitting '+Math.round(fitState.progress*100)+'%':'Fit this part'}</button>}{mechanicsReady&&!reviewFit&&<button className="primary" aria-label="3D view: Continue to controller mounting" onClick={()=>act({type:'begin-boards'})}>Mount the controllers</button>}{controllersReady&&!reviewFit&&<button className="primary" aria-label="3D view: Continue to final wiring" onClick={()=>act({type:'begin-wiring'})}>Connect the final wiring</button>}</>:service.recorded?<><p>{armNames[service.channel]} checked · {recorded.length} of 6 recorded.</p>{recorded.length===6?<button className="primary" aria-label="3D view: Continue to mechanical assembly" onClick={()=>act({type:'begin-mechanics'})}>Assemble the mechanism</button>:<button onClick={()=>document.querySelector('.baf-servos')?.scrollIntoView({behavior:'smooth',block:'center'})}>Choose the next servo</button>}</>:!step?<><p>Return checked. Switch the servo supply off, then USB logic, before recording.</p>{b.servo?<button aria-label="3D view: Switch servo supply off" onClick={()=>act({type:'power',source:'servo',on:false})}>Servo supply off</button>:b.host?<button aria-label="3D view: Switch USB logic off" onClick={()=>act({type:'power',source:'logic',on:false})}>USB logic off</button>:<button className="primary" aria-label="3D view: Record unloaded check" onClick={()=>act({type:'record'})}>Record unloaded check</button>}</>:!b.logic||!b.servo||!b.connected?<><p>Prepare the service-jig power and phone connection before running the check.</p><button onClick={()=>document.querySelector('.baf-power')?.scrollIntoView({behavior:'smooth',block:'center'})}>Power and phone controls</button></>:<><p><strong>{lesson?.title}</strong><span>{lesson?.lookFor}</span></p><div><button className="primary" aria-label={'3D view: Send '+bleArmServiceCommandText(service.channel,step)} disabled={paused||service.requested===step} onClick={()=>act({type:'request',check:step})}>Send {bleArmServiceCommandText(service.channel,step)}</button><button aria-label={'3D view: Confirm '+step} disabled={paused||!canObserve} onClick={()=>act({type:'observe',check:step})}>{canObserve?'Confirm check':service.requested===step?'Waiting for shaft…':'Confirm '+step}</button><small>{b.controller.current[service.channel]} units · {delivered===null?'—':delivered.toFixed(2)+' µs'}</small></div></>}
   </div>
   <div className="baf-view-actions"><button disabled={mounting&&!fitState.completed.some(id=>id.endsWith('-board'))&&!fitState.active?.endsWith('-board')} onClick={()=>show(flow.phase==='unloaded-checks'?'ble-service-unloaded-servo':wiring?'ble-arm-complete-model':mounting?'ble-controller-boards':'ble-assembly-mechanism')}>{flow.phase==='unloaded-checks'?'Show servo':wiring?'Show all connections':mounting?'Show controllers':'Show mechanism'}</button><button onClick={()=>show('ble-assembly-scene')}>Show full setup</button>{selected&&<button onClick={()=>show(selected)}>Focus selected part</button>}</div>
   <article className="baf-inspector" aria-live="polite"><span className="baf-eyebrow">PART INSPECTOR</span><h3>{part?.label??'Select a visible part'}</h3><p>{part?.description??'Click a component in the 3D view to highlight it and learn its job.'}</p></article>
  </section><aside className="baf-controls">
   {flow.phase==='unloaded-checks'?<>
    <section className="baf-panel"><div className="baf-panel-title"><h2>Choose the servo</h2><span>{recorded.length}/6</span></div><div className="baf-servos">{armNames.map((name,ch)=><button key={name} className={(ch===service.channel?'selected ':'')+(recorded.includes(ch)?'recorded':'')} aria-label={'Choose '+name+' servo'} aria-pressed={ch===service.channel} disabled={recorded.includes(ch)||b.host||b.servo||service.observed.length===3&&!service.recorded} onClick={()=>act({type:'select',channel:ch})}><span>{recorded.includes(ch)?<Check size={15}/>:ch}</span>{name}</button>)}</div><p className="baf-help">Keep the horn and link off the selected servo. Change the service connection only with both sources off.</p></section>
    <section className="baf-panel"><h2>Power and connect</h2><div className="baf-power"><button role="switch" aria-label="Service USB logic" aria-checked={b.host} disabled={b.host?b.servo:service.observed.length===3} onClick={()=>act({type:'power',source:'logic',on:!b.host})}><Power size={17}/><span>USB logic<strong>{b.host?'On':'Off'}</strong></span></button><button role="switch" aria-label="Service servo supply" aria-checked={b.servo} disabled={!b.logic&&!b.servo||!b.servo&&service.observed.length===3} onClick={()=>act({type:'power',source:'servo',on:!b.servo})}><Power size={17}/><span>Servo supply<strong>{b.servo?'On':'Off'}</strong></span></button></div><button className="baf-phone" disabled={!b.logic} onClick={()=>act({type:'connect',connected:!b.connected})}><Radio size={17}/>{b.connected?'Phone connected · UART':'Connect phone · UART'}</button><p className="baf-help">Start USB logic first, then the servo supply. This service jig is prewired; it does not complete the final arm wiring.</p></section>
    <section className="baf-panel baf-check-panel"><div className="baf-check-steps">{bleArmCalibrationChecks.map((check,i)=><span key={check} className={service.observed.some(o=>o.check===check)?'done':step===check?'current':''}>{service.observed.some(o=>o.check===check)?<Check size={14}/>:i+1} {check==='neutral'?'Neutral':check==='jog'?'Small jog':'Return'}</span>)}</div>{lesson&&step?<><h2>{lesson.title}</h2><p>{lesson.instruction}</p><div className="baf-command"><span>Send</span><code>{bleArmServiceCommandText(service.channel,step)}</code><small>{armNames[service.channel]}</small></div><div className="baf-check-actions"><button className="primary" disabled={paused||!b.logic||!b.servo||!b.connected||service.requested===step} onClick={()=>act({type:'request',check:step})}>Send {bleArmServiceCommandText(service.channel,step)}</button><button disabled={paused||!canObserve} onClick={()=>act({type:'observe',check:step})}>Confirm {step==='jog'?'small jog':step}</button></div><p className="baf-status" role="status">{service.requested===step?(canObserve?'Settled. Inspect the shaft and confirm this check.':'Running the source command. Watch the shaft and pulse reading…'):'Ready for the next source command.'}</p><div className="baf-explanation"><strong>Why this matters</strong><p>{lesson.why}</p><strong>Look for</strong><p>{lesson.lookFor}</p></div></>:<><h2>{service.recorded?'Servo check recorded':'Three checks complete'}</h2><p>{service.recorded?'Choose the next unchecked servo. Once all six are recorded, continue to mechanical assembly.':'Switch the servo supply off, then USB logic off. Record this unloaded result before fitting its horn.'}</p><button className="primary" disabled={service.recorded||b.host||b.servo} onClick={()=>act({type:'record'})}>{service.recorded?'Recorded':'Record unloaded check'}</button></>}
     <div className="baf-readings"><div><small>Source value</small><strong>{b.controller.current[service.channel]} <span>units</span></strong></div><div><small>Delivered pulse</small><strong>{delivered===null?'—':delivered.toFixed(2)} <span>µs</span></strong></div></div>
     <p className="baf-help">Virtual unloaded response. These checks are not measurements of your physical kit.</p>
    </section><button className="baf-next primary" disabled={recorded.length!==6||b.host||b.servo} onClick={()=>act({type:'begin-mechanics'})}>Continue to mechanical assembly <ChevronRight size={18}/></button>
   </>:<section className="baf-panel baf-fitting">
    <span className="baf-eyebrow">{reviewFit?'REVIEW COMPLETED FITTING':stageReady?(wiring?'FINAL WIRING COMPLETE':mounting?'CONTROLLER MOUNTING COMPLETE':'MECHANICAL STAGE COMPLETE'):`FITTING ${fitState.completed.length+1} / ${fits.length}`}</span>
    <h2>{reviewFit?reviewFit.title:stageReady?(wiring?'Your final wiring is connected':mounting?'Your controllers are mounted':'Your mechanism is assembled'):current?.title}</h2>
    {displayFit&&(reviewFit||!stageReady)?<>
     <p>{displayFit.instruction}</p><div className="baf-explanation"><strong>Why this part matters</strong><p>{displayFit.why}</p><strong>Check the result</strong><p>{displayFit.check}</p></div>
     {reviewFit?<div className="baf-review-note"><p><Check size={14}/> This fitting is complete. Reviewing it does not change the build.</p><button onClick={returnToCurrent}>Return to current stage</button></div>:<>
      <button className="primary baf-fit-button" disabled={paused||!!fitState.active} onClick={()=>act({type:'fit',id:current.id})}>{fitState.active?'Fitting part…':'Fit this part'}</button>
      <div className="baf-fit-progress" role="progressbar" aria-label="Current fitting progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(fitState.progress*100)}><span style={{width:fitState.progress*100+'%'}}/></div>
      <p className="baf-help">Watch the highlighted part move into place. Pause to inspect its alignment. Both sources stay off during fitting.</p>
     </>}
    </>:<><p>{wiring?'The radio, I²C bus, independent servo distribution, six three-way harnesses and USB are connected. Both sources remain off. Operating checks and the contact-driven transfer trial are the next stages.':mounting?'The Uno, PWM driver and Bluetooth radio are secured on their insulating supports. Next, connect the final wiring with both sources off.':'The base, joints and gripper are fitted. Next, mount the Uno, PWM driver and Bluetooth radio before wiring them.'}</p>{mechanicsReady&&<button className="primary baf-next" onClick={()=>act({type:'begin-boards'})}>Continue to controller mounting <ChevronRight size={18}/></button>}{controllersReady&&<button className="primary baf-next" onClick={()=>act({type:'begin-wiring'})}>Continue to final wiring <ChevronRight size={18}/></button>}</>}
    <ol className="baf-fit-list">{fits.map((fit,i)=><li key={fit.id} className={fitState.completed.includes(fit.id)?'done':fitState.active===fit.id?'active':''}><button aria-label={'Review '+fit.title} disabled={!fitState.completed.includes(fit.id)||!!fitState.active} onClick={()=>{setReviewId(fit.id);inspect(fit.part);show(fit.part);if(innerWidth<=800)requestAnimationFrame(()=>document.querySelector('.baf-visual')?.scrollIntoView({behavior:'smooth',block:'start'}));}}><span>{fitState.completed.includes(fit.id)?<Check size={13}/>:i+1}</span>{fit.title}</button></li>)}</ol>
   </section>}

   {notice&&<p className="baf-notice" role="alert">{notice}</p>}
  </aside></div>
 </main>;
}
