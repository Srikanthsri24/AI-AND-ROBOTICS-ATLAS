import {createRoot} from 'react-dom/client';
import {useRef,useState,useLayoutEffect,useMemo} from 'react';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import {Box3,Vector3,type Group,type PerspectiveCamera} from 'three';
import Bench from '../../src/modules/GreenhouseBench';
import Soil from '../../src/modules/GreenhouseSoilHarness';
import Temperature from '../../src/modules/GreenhouseTemperatureHarness';
import Loom from '../../src/modules/GreenhouseCableLoom';
import Jumpers from '../../src/modules/GreenhouseReferenceJumpers';
import Supply from '../../src/modules/GreenhouseLoadSupply';
import Feeds from '../../src/modules/GreenhouseLoadFeeds';
import {greenhouseSupplyPose,greenhouseSupplyParts,greenhouseSupplyClampRelease} from '../../src/data/greenhouse-load-supply';
import {greenhouseSoilWithdrawal} from '../../src/data/greenhouse-soil-harness';
import FanOutput from '../../src/modules/GreenhouseFanOutput';
import {greenhouseFanOutputPose} from '../../src/data/greenhouse-fan-output';
import PumpLeads from '../../src/modules/GreenhousePumpLeads';
import {greenhousePumpLeadPose} from '../../src/data/greenhouse-pump-leads';
import DriverHarness from '../../src/modules/GreenhouseDriverHarness';
import {greenhouseDriverHarnessPose} from '../../src/data/greenhouse-driver-harness';
import Studio from '../../src/modules/SchoolBellStudioLight';
import Label from '../../src/modules/CraneSurfaceLabel';
import {greenhouseReferencePose} from '../../src/data/greenhouse-reference-jumpers';
import {greenhouseSoilHarnessPose} from '../../src/data/greenhouse-soil-harness';
import {greenhouseTemperatureHarnessPose} from '../../src/data/greenhouse-temperature-harness';
import {greenhouseFluidInitial} from '../../src/data/greenhouse-fluid';
import {floodOwner,floodSurfaceAnchor,floodAnchorWorld,type FloodAnchor} from '../../src/data/flood-surface';
import {framePickGuidePoints} from '../../src/modules/pick-rover-guide-view';
import {inspectCraneSurface} from '../../src/modules/crane-inspection';
import {pickRoverVisibleEvents} from '../../src/modules/pick-rover-visible-events';
const fluid=greenhouseFluidInitial(120,'pot'),soilState=greenhouseSoilHarnessPose(4),temperatureState=greenhouseTemperatureHarnessPose(3);
const parts=greenhouseSupplyParts,button={background:'#6041ba',color:'#fff',border:'1px solid #8065cb',borderRadius:9,padding:'10px 16px'};
function Scene({cursor,setCursor,playing,play,selected,choose}:{cursor:number;setCursor:(v:number)=>void;playing:boolean;play:(v:boolean)=>void;selected:string;choose:(v:string)=>void}){
 const release=greenhouseSupplyClampRelease(greenhouseSupplyPose(cursor)),clampRelease=useMemo(()=>release,[release['greenhouse-load-supply-positive'],release['greenhouse-load-supply-negative']]);
 const r=useThree(),root=useRef<Group>(null),anchor=useRef<FloodAnchor|null>(null),frames=useRef(0);
 useLayoutEffect(()=>{frames.current=0;},[r.size.width,r.size.height]);
 useFrame((_,dt)=>{if(!root.current)return;const model=root.current;model.updateWorldMatrix(true,true);
  if(frames.current++<3){const box=new Box3().setFromObject(model,true),points=[];for(const x of[box.min.x,box.max.x])for(const y of[box.min.y,box.max.y])for(const z of[box.min.z,box.max.z])points.push(new Vector3(x,y,z));framePickGuidePoints(r.camera as PerspectiveCamera,r.controls,points,r.size.width,r.size.height,new Vector3(.2,.55,1).normalize());}
  Object.assign(window,{__greenhouseLoadSupply:{...r,root:model,cursor,playing,selected,anchor:anchor.current,apply:setCursor,metadata:parts,focus:(id:string)=>{const owner=model.getObjectByName(id);if(!owner)return null;const bb=new Box3().setFromObject(owner,true),distance=id.includes('supply-jack')?.1:Math.max(.06,bb.getSize(new Vector3()).length()*1.8),camera=r.camera as PerspectiveCamera;camera.near=distance/500;camera.updateProjectionMatrix();const hit=inspectCraneSurface(model,camera,r.controls as any,id,bb.getCenter(new Vector3()),distance,r.size.width,r.size.height,id.includes('supply-jack')?[[-1,0,0],[-1,.1,.1]]:[[1,.2,.2],[1,0,0],[.4,1.5,1],[0,0,-1]]);if(!hit)return null;frames.current=100;const p=floodAnchorWorld(hit).project(camera);return {x:(p.x+1)*r.size.width/2,y:(1-p.y)*r.size.height/2};}}});
  if(playing){if(cursor===5){play(false);return;}setCursor(Math.min(5,cursor+Math.min(dt,.1)/1.6));}
 },-2);
 return <><Studio/><color attach="background" args={['#f3f0fa']}/><ambientLight intensity={1}/><directionalLight position={[3,6,4]} intensity={2.5}/><group ref={root} scale={.01} onPointerDown={e=>{const id=floodOwner(e.object);if(!parts.some(p=>p.id===id))return;e.stopPropagation();anchor.current=floodSurfaceAnchor(e.object,e.point,e.face,e.instanceId);}}><Bench {...{selected,choose,fluid}} opening={1} probeFitted/><Loom {...{selected,choose}}/><Soil {...{selected,choose}} state={soilState} loom/><Temperature {...{selected,choose}} state={temperatureState} loom/><Jumpers {...{selected,choose}} state={greenhouseReferencePose(6)}/><DriverHarness {...{selected,choose}} state={greenhouseDriverHarnessPose(8)}/><PumpLeads {...{selected,choose}} state={greenhousePumpLeadPose(4)}/><FanOutput {...{selected,choose}} state={greenhouseFanOutputPose(3)}/><Supply {...{selected,choose,clampRelease}} withdrawal={greenhouseSoilWithdrawal(greenhouseSupplyPose(cursor).barrel)*4/3}/><Feeds {...{selected,choose}} state={greenhouseSupplyPose(cursor)}/></group><Label {...{selected,anchor}} targetRadius={.0015} name={parts.find(p=>p.id===selected)?.label??''}/><OrbitControls makeDefault minDistance={.025} maxDistance={20}/></>;
}
function Fixture(){
 const[cursor,setCursor]=useState(0),[playing,play]=useState(false),[selected,choose]=useState(''),step=Math.min(4,Math.floor(cursor)),positive=step<2,clamp=step%2===0;
 const title=step===4?'Seat the low-voltage barrel plug':clamp?'Fit the '+(positive?'positive':'negative')+' supply clamp':'Seat the feed in '+(positive?'A10':'A13');
 return <main style={{maxWidth:1200,margin:'auto',padding:20,fontFamily:'system-ui',color:'#28324a'}}><p>Private load-supply inspection · supply OFF · USB disconnected</p><h1>Power the loads from their separate supply</h1><p>Fit two prepared feed wires before connecting the low-voltage barrel plug. Sensor 5 V remains on its own strip; only the negative references join. The other nineteen circuit wires are fitted in this inspection. It does not yet record a completed greenhouse.</p><div style={{display:'flex',gap:12,flexWrap:'wrap'}}><button style={button} disabled={cursor===5} onClick={()=>play(!playing)}>{playing?'Pause fitting':'Play fitting'}</button><button style={button} disabled={playing} onClick={()=>setCursor(0)}>Reset route</button></div><div style={{height:560}}><Canvas events={pickRoverVisibleEvents} camera={{fov:40,near:.001,far:100}}><Scene {...{cursor,setCursor,playing,play,selected,choose}}/></Canvas></div><section style={{background:'#fff',border:'1px solid #dcd3ef',borderRadius:16,padding:20}}><p>Step {step+1} / 5 · sources remain OFF</p><h2>{cursor===5?'Load-supply wiring fitted':title}</h2><p>{step===4?'Hold the moulded grip and push the matching centre-positive low-voltage plug fully into its jack. The source stays OFF for this inspection.':clamp?'The matching slotted screw loosens while the metal pin enters, then tightens onto it. Keep the insulating grip outside the block.':'Match the printed board coordinate. A10 carries load positive; A13 carries load negative. Neither is the sensor-positive strip A3.'}</p><label>Supply fitting progress<input aria-label="Supply fitting progress" disabled={playing} type="range" min={0} max={5} step={.01} value={cursor} onChange={e=>setCursor(Number(e.target.value))} style={{display:'block',width:'100%',accentColor:'#7046b5'}}/></label><h3>{parts.find(p=>p.id===selected)?.label??'Click a supply part, contact or feed wire'}</h3><p>{parts.find(p=>p.id===selected)?.description??'The enclosed source, two barrel contacts and two feed wires form a separate power path for both loads.'}</p></section></main>;
}
createRoot(document.getElementById('root')!).render(<Fixture/>);
