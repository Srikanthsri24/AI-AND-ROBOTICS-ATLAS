import {greenhouseUnoParts} from '../data/greenhouse-uno-parts';
import {greenhouseWiringPose,greenhouseWiringApproach,greenhouseWiringSections,greenhouseWiringStepCount,greenhouseWiringInstruction,greenhouseWiringTargets} from '../data/greenhouse-wiring-workflow';
import {greenhouseFittedWires} from '../data/greenhouse-fitted-circuit';
import {greenhouseCabinetParts} from '../data/greenhouse-bench-layout';
import {greenhouseSensorParts} from '../data/greenhouse-sensors';
import {greenhouseDriverParts} from '../data/greenhouse-drivers';
import {greenhouseFanParts} from '../data/greenhouse-fan';
import {greenhousePlumbingParts} from '../data/greenhouse-plumbing';
import {greenhouseUsbParts} from '../data/greenhouse-usb';
import {greenhouseSoilWithdrawal} from '../data/greenhouse-soil-harness';
import '../styles/greenhouse-wiring-workspace.css';
import Network from '../modules/GreenhouseNetworkParts';
import {greenhouseNetworkParts} from '../data/greenhouse-network-fitting';
import {greenhouseEthernetParts} from '../data/greenhouse-ethernet';
import Usb from '../modules/GreenhouseUsbParts';
import {useRef,useState,useLayoutEffect} from 'react';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import {Box3,Vector3,type Group,type PerspectiveCamera} from 'three';
import Bench from '../modules/GreenhouseBench';
import Soil from '../modules/GreenhouseSoilHarness';
import Temperature from '../modules/GreenhouseTemperatureHarness';
import Loom,{greenhouseLoomParts} from '../modules/GreenhouseCableLoom';
import Jumpers from '../modules/GreenhouseReferenceJumpers';
import Supply from '../modules/GreenhouseLoadSupply';
import Feeds from '../modules/GreenhouseLoadFeeds';
import {greenhouseSupplyClampRelease,greenhouseSupplyParts} from '../data/greenhouse-load-supply';
import FanOutput from '../modules/GreenhouseFanOutput';
import {greenhouseFanOutputPress,greenhouseFanOutputParts} from '../data/greenhouse-fan-output';
import PumpLeads from '../modules/GreenhousePumpLeads';
import {greenhousePumpClampPress,greenhousePumpLeadParts} from '../data/greenhouse-pump-leads';
import DriverHarness from '../modules/GreenhouseDriverHarness';
import {greenhouseDriverHarnessParts} from '../data/greenhouse-driver-harness';
import Studio from '../modules/SchoolBellStudioLight';
import Label from '../modules/CraneSurfaceLabel';
import {greenhouseReferenceParts} from '../data/greenhouse-reference-jumpers';
import {greenhouseSoilHarnessParts} from '../data/greenhouse-soil-harness';
import {greenhouseTemperatureHarnessParts} from '../data/greenhouse-temperature-harness';
import {greenhouseFluidInitial} from '../data/greenhouse-fluid';
import {floodOwner,floodSurfaceAnchor,floodAnchorWorld,type FloodAnchor} from '../data/flood-surface';
import {framePickGuidePoints} from '../modules/pick-rover-guide-view';
import {inspectCraneSurface} from '../modules/crane-inspection';
import {pickRoverVisibleEvents} from '../modules/pick-rover-visible-events';
const fluid=greenhouseFluidInitial(120,'pot');
const parts=[...greenhouseLoomParts,...greenhouseUnoParts,...greenhouseCabinetParts,...greenhouseSensorParts,...greenhouseDriverParts,...greenhouseFanParts,...greenhousePlumbingParts,...greenhouseEthernetParts,...greenhouseSoilHarnessParts,...greenhouseTemperatureHarnessParts,...greenhouseReferenceParts,...greenhouseDriverHarnessParts,...greenhousePumpLeadParts,...greenhouseFanOutputParts,...greenhouseSupplyParts,...greenhouseUsbParts.map(([id,label,what,how])=>({id,label,description:what+' '+how})),...greenhouseNetworkParts];
function Scene({cursor,setCursor,playing,play,target,reverse,selected,choose,focusRequest,overviewRequest}:{reverse:boolean;focusRequest:number;overviewRequest:number;target:number;cursor:number;setCursor:(v:number)=>void;playing:boolean;play:(v:boolean)=>void;selected:string;choose:(v:string)=>void}){
 const pose=greenhouseWiringPose(cursor),{fittings}=pose,motion=useRef(pose.usb);motion.current=pose.usb;
 const clampRelease=greenhouseSupplyClampRelease(fittings.supply),pumpOutputPress=greenhousePumpClampPress(fittings.pump),fanOutputPress=greenhouseFanOutputPress(fittings.fan);

 const r=useThree(),root=useRef<Group>(null),anchor=useRef<FloodAnchor|null>(null),frames=useRef(0),lastFocus=useRef(0),lastOwner=useRef(''),lastOverview=useRef(0);
 useLayoutEffect(()=>{frames.current=0;},[r.size.width,r.size.height]);
 useFrame((_,dt)=>{if(!root.current)return;const model=root.current;model.updateWorldMatrix(true,true);
  if(frames.current++<3){const box=new Box3().setFromObject(model,true),points=[];for(const x of[box.min.x,box.max.x])for(const y of[box.min.y,box.max.y])for(const z of[box.min.z,box.max.z])points.push(new Vector3(x,y,z));framePickGuidePoints(r.camera as PerspectiveCamera,r.controls,points,r.size.width,r.size.height,new Vector3(.2,.55,1).normalize());}
  if(lastOverview.current!==overviewRequest){lastOverview.current=overviewRequest;frames.current=0;anchor.current=null;}
  const step=Math.min(36,playing&&cursor===target&&!reverse?Math.max(0,Math.ceil(cursor)-1):Math.floor(cursor)),ownerId=greenhouseWiringTargets[step];
  if(lastFocus.current!==focusRequest||(playing&&lastOwner.current!==ownerId)){
   lastFocus.current=focusRequest;lastOwner.current=ownerId;const owner=model.getObjectByName(ownerId);
   if(owner){const box=new Box3().setFromObject(owner,true).expandByScalar(.15),points=[];for(const x of[box.min.x,box.max.x])for(const y of[box.min.y,box.max.y])for(const z of[box.min.z,box.max.z])points.push(new Vector3(x,y,z));const direction=ownerId.includes('network-host')?new Vector3(0,.4,1):ownerId.includes('network-shield')||ownerId.includes('usb-b')||ownerId.includes('supply-grip')?new Vector3(-1,.4,.3):new Vector3(.8,1,1);framePickGuidePoints(r.camera as PerspectiveCamera,r.controls,points,r.size.width,r.size.height,direction.normalize());frames.current=100;anchor.current=null;choose(ownerId);}
  }
  Object.assign(window,{__greenhouseWiring:{...r,root:model,cursor,playing,selected,pose,anchor:anchor.current,apply:setCursor,metadata:parts,focus:(id:string)=>{const owner=model.getObjectByName(id);if(!owner)return null;const bb=new Box3().setFromObject(owner,true),distance=id.includes('supply-jack')?.1:Math.max(.06,bb.getSize(new Vector3()).length()*1.8),camera=r.camera as PerspectiveCamera;camera.near=distance/500;camera.updateProjectionMatrix();const hit=inspectCraneSurface(model,camera,r.controls as any,id,bb.getCenter(new Vector3()),distance,r.size.width,r.size.height,id.startsWith('greenhouse-ethernet-rj45')?[[-1,.28,0],[-1,.22,.08],[-1,0,0]]:[[1,.2,.2],[1,0,0],[.4,1.5,1],[0,0,-1]]);if(!hit)return null;frames.current=100;const p=floodAnchorWorld(hit).project(camera);return {x:(p.x+1)*r.size.width/2,y:(1-p.y)*r.size.height/2};}}});
  if(playing){if(cursor===target){play(false);return;}setCursor(greenhouseWiringApproach(cursor,target,Math.min(dt,.1)*1000,{usbOn:false,loadOn:false}));}
 },-2);
 return <><Studio/><color attach="background" args={['#f3f0fa']}/><ambientLight intensity={1}/><directionalLight position={[3,6,4]} intensity={2.5}/><group ref={root} scale={.01} onPointerDown={e=>{const id=floodOwner(e.object);if(!parts.some(p=>p.id===id))return;e.stopPropagation();anchor.current=floodSurfaceAnchor(e.object,e.point,e.face,e.instanceId);}}><Bench {...{selected,choose,fluid,pumpOutputPress,fanOutputPress}} opening={1} probeFitted/><Loom {...{selected,choose}}/><Soil {...{selected,choose}} state={fittings.soil} loom/>{cursor>=4&&<Temperature {...{selected,choose}} state={fittings.temperature} loom/>}{cursor>=7&&<Jumpers {...{selected,choose}} state={fittings.references}/>}{cursor>=13&&<DriverHarness {...{selected,choose}} state={fittings.drivers}/>}{cursor>=21&&<PumpLeads {...{selected,choose}} state={fittings.pump}/>}{cursor>=25&&<FanOutput {...{selected,choose}} state={fittings.fan}/>}{cursor>=28&&<><Supply {...{selected,choose,clampRelease}} withdrawal={greenhouseSoilWithdrawal(fittings.supply.barrel)*4/3}/><Feeds {...{selected,choose}} state={fittings.supply}/></>}{cursor>=33&&<Usb {...{selected,choose,motion}} powered={false}/>}{cursor>=35&&<Network {...{selected,choose}} state={pose.network}/>}</group><Label {...{selected,anchor}} targetRadius={.0015} name={parts.find(p=>p.id===selected)?.label??''}/><OrbitControls makeDefault minDistance={.025} maxDistance={20}/></>;
}
export default function GreenhouseWiringWorkspace(){
 const[cursor,setCursor]=useState(0),[target,setTarget]=useState(0),[reverse,setReverse]=useState(false),[playing,play]=useState(false),[selected,choose]=useState(''),[focusRequest,setFocusRequest]=useState(0),[overviewRequest,setOverviewRequest]=useState(0),pose=greenhouseWiringPose(cursor),wired=greenhouseFittedWires(pose.fittings).size,part=parts.find(p=>p.id===selected),instruction=greenhouseWiringInstruction(cursor);
 const animate=(to:number)=>{setTarget(to);setReverse(to<cursor);setFocusRequest(v=>v+1);play(true);};
 return <main className="gh-wiring"><header className="gh-wiring-hero"><div><span className="gh-wiring-eyebrow">SMART GREENHOUSE · PREPARED BENCH</span><h1>Make every connection count.</h1><p>Follow the wire, fit the real connector and see how the circuit comes together.</p></div><span className="gh-wiring-isolated">USB OFF · LOAD OFF</span></header><div className="gh-wiring-layout"><aside className="gh-wiring-stages"><p className="gh-wiring-eyebrow">YOUR WIRING JOURNEY</p>{greenhouseWiringSections.map((s,i)=><div className={s.id===pose.active.id?'is-active':''} key={s.id}><span>{cursor>=s.start+s.count?'✓':String(i+1).padStart(2,'0')}</span><div><strong>{s.title}</strong><small>{s.count} fitting actions</small></div></div>)}<p>The enclosure, supports and threaded leads are prepared here. This wiring preview does not record their installation or a completed greenhouse.</p></aside><section className="gh-wiring-main"><div className="gh-wiring-toolbar"><div><span className="gh-wiring-eyebrow">STEP {Math.min(37,Math.floor(cursor)+1)} OF 37</span><h2>{pose.complete?'Wiring fitted. Next: calibration.':instruction.title}</h2></div><span className="gh-wiring-count">{wired}<small>/21 wires fitted</small></span></div><div className="gh-wiring-canvas"><Canvas events={pickRoverVisibleEvents} camera={{fov:40,near:.001,far:100}}><Scene {...{cursor,setCursor,playing,play,target,reverse,selected,choose,focusRequest,overviewRequest}}/></Canvas><span className="gh-wiring-hint">Drag to orbit · Scroll to zoom · Click a part</span></div><div className="gh-wiring-controls"><button disabled={playing||cursor===0} onClick={()=>animate(Math.max(0,Math.ceil(cursor)-1))}>← Previous step</button><button className="gh-wiring-primary" disabled={cursor===37&&!playing} onClick={()=>playing?play(false):animate(Math.min(37,Math.floor(cursor)+1))}>{playing?'Pause animation':'Animate next step →'}</button><button disabled={playing||cursor===37} onClick={()=>animate(greenhouseWiringStepCount)}>Play all</button><button disabled={playing} onClick={()=>setFocusRequest(v=>v+1)}>Focus connector</button><button disabled={playing} onClick={()=>{setOverviewRequest(v=>v+1);choose('');}}>Whole bench</button><button disabled={playing} onClick={()=>{setCursor(0);setTarget(0);setOverviewRequest(v=>v+1);choose('');}}>Reset wiring</button></div><div className="gh-wiring-progress" role="progressbar" aria-label="Fitting progress" aria-valuemin={0} aria-valuemax={37} aria-valuenow={cursor}><span style={{width:cursor/37*100+'%'}}/></div><div className="gh-wiring-explain"><article><span className="gh-wiring-eyebrow">WHY THIS CONNECTION MATTERS</span><h3>{instruction.title}</h3><p>{instruction.how}</p><p>{pose.active.why}</p><p>Keep both sources OFF while fitting. Hold the insulated connector housing and follow its socket axis.</p></article><article aria-live="polite"><span className="gh-wiring-eyebrow">INSPECT THE ACTUAL PART</span><h3>{part?.label??'Click a component or wire'}</h3><p>{part?.description??'Select a visible part to highlight its real surface and read what it does and how it connects.'}</p></article></div></section></div></main>;
}
