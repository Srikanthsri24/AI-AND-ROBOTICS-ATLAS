import Network from '../../src/modules/GreenhouseNetworkParts';
import {greenhouseNetworkPose,greenhouseNetworkParts} from '../../src/data/greenhouse-network-fitting';
import {greenhouseEthernetParts} from '../../src/data/greenhouse-ethernet';
import Usb from '../../src/modules/GreenhouseUsbParts';
import {greenhouseUsbPose,greenhouseUsbMated} from '../../src/data/greenhouse-usb';
import {createRoot} from 'react-dom/client';
import {useRef,useState,useLayoutEffect} from 'react';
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
import {greenhouseSupplyPose,greenhouseSupplyClampRelease} from '../../src/data/greenhouse-load-supply';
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
const parts=[...greenhouseNetworkParts,...greenhouseEthernetParts.filter(p=>p.id.startsWith('greenhouse-ethernet-rj45'))],button={background:'#6041ba',color:'#fff',border:'1px solid #8065cb',borderRadius:9,padding:'10px 16px'};
function Scene({cursor,setCursor,playing,play,selected,choose,hostOn,setHostOn}:{hostOn:boolean;setHostOn:(v:boolean)=>void;cursor:number;setCursor:(v:number)=>void;playing:boolean;play:(v:boolean)=>void;selected:string;choose:(v:string)=>void}){
 const motion=useRef({unoWithdrawal:0,hostWithdrawal:0}),networkState=greenhouseNetworkPose(cursor);
 const logicPowered=greenhouseUsbMated(hostOn,motion.current);
 const clampRelease=greenhouseSupplyClampRelease(greenhouseSupplyPose(5));
 const r=useThree(),root=useRef<Group>(null),anchor=useRef<FloodAnchor|null>(null),frames=useRef(0);
 useLayoutEffect(()=>{frames.current=0;},[r.size.width,r.size.height]);
 useFrame((_,dt)=>{if(!root.current)return;const model=root.current;model.updateWorldMatrix(true,true);
  if(frames.current++<3){const box=new Box3().setFromObject(model,true),points=[];for(const x of[box.min.x,box.max.x])for(const y of[box.min.y,box.max.y])for(const z of[box.min.z,box.max.z])points.push(new Vector3(x,y,z));framePickGuidePoints(r.camera as PerspectiveCamera,r.controls,points,r.size.width,r.size.height,new Vector3(.2,.55,1).normalize());}
  Object.assign(window,{__greenhouseNetwork:{...r,root:model,cursor,playing,selected,hostOn,logicPowered,setHostOn,anchor:anchor.current,apply:setCursor,metadata:parts,networkState,pose:greenhouseUsbPose(motion.current.unoWithdrawal,motion.current.hostWithdrawal),focus:(id:string)=>{const owner=model.getObjectByName(id);if(!owner)return null;const bb=new Box3().setFromObject(owner,true),distance=id.includes('supply-jack')?.1:Math.max(.06,bb.getSize(new Vector3()).length()*1.8),camera=r.camera as PerspectiveCamera;camera.near=distance/500;camera.updateProjectionMatrix();const hit=inspectCraneSurface(model,camera,r.controls as any,id,bb.getCenter(new Vector3()),distance,r.size.width,r.size.height,id.startsWith('greenhouse-ethernet-rj45')?[[-1,.28,0],[-1,.22,.08],[-1,0,0]]:[[1,.2,.2],[1,0,0],[.4,1.5,1],[0,0,-1]]);if(!hit)return null;frames.current=100;const p=floodAnchorWorld(hit).project(camera);return {x:(p.x+1)*r.size.width/2,y:(1-p.y)*r.size.height/2};}}});
  if(playing){if(cursor===2){play(false);return;}setCursor(Math.min(2,cursor+Math.min(dt,.1)/1.6));}
 },-2);
 return <><Studio/><color attach="background" args={['#f3f0fa']}/><ambientLight intensity={1}/><directionalLight position={[3,6,4]} intensity={2.5}/><group ref={root} scale={.01} onPointerDown={e=>{const id=floodOwner(e.object);if(!parts.some(p=>p.id===id))return;e.stopPropagation();anchor.current=floodSurfaceAnchor(e.object,e.point,e.face,e.instanceId);}}><Bench {...{selected,choose,fluid,logicPowered}} opening={1} probeFitted/><Loom {...{selected,choose}}/><Soil {...{selected,choose}} state={soilState} loom/><Temperature {...{selected,choose}} state={temperatureState} loom/><Jumpers {...{selected,choose}} state={greenhouseReferencePose(6)}/><DriverHarness {...{selected,choose}} state={greenhouseDriverHarnessPose(8)}/><PumpLeads {...{selected,choose}} state={greenhousePumpLeadPose(4)}/><FanOutput {...{selected,choose}} state={greenhouseFanOutputPose(3)}/><Supply {...{selected,choose,clampRelease}} withdrawal={0}/><Feeds {...{selected,choose}} state={greenhouseSupplyPose(5)}/><Usb {...{selected,choose,motion}} powered={logicPowered}/><Network {...{selected,choose}} state={networkState}/></group><Label {...{selected,anchor}} targetRadius={.0015} name={parts.find(p=>p.id===selected)?.label??''}/><OrbitControls makeDefault minDistance={.025} maxDistance={20}/></>;
}
function Fixture(){
 const[cursor,setCursor]=useState(0),[playing,play]=useState(false),[selected,choose]=useState(''),[hostOn,setHostOn]=useState(false);
 return <main style={{maxWidth:1200,margin:'auto',padding:20,fontFamily:'system-ui',color:'#28324a'}}><p>Private Ethernet fitting inspection · USB and load sources OFF</p><h1>Connect the private greenhouse network</h1><p>The data cable joins the Ethernet shield to the bench computer. Its eight separate contacts carry network data. USB remains the independent logic-power path; the load supply is separate again.</p><div style={{display:'flex',gap:12,flexWrap:'wrap'}}><button style={button} disabled={cursor===2} onClick={()=>play(!playing)}>{playing?'Pause fitting':'Play fitting'}</button><button style={button} disabled={playing} onClick={()=>{setHostOn(false);setCursor(0);}}>Reset route</button></div><div style={{height:560}}><Canvas events={pickRoverVisibleEvents} camera={{fov:40,near:.001,far:100}}><Scene {...{cursor,setCursor,playing,play,selected,choose,hostOn,setHostOn}}/></Canvas></div><section style={{background:'#fff',border:'1px solid #dcd3ef',borderRadius:16,padding:20}}><p>Step {Math.min(2,Math.floor(cursor)+1)} / 2 · sources remain OFF</p><h2>{cursor===2?'Private network cable fitted':cursor<1?'Fit the computer network plug':'Fit the shield network plug'}</h2><p>{cursor<1?'Align the plug with the computer’s front Ethernet socket. Push the clear housing along the opening axis; the strain relief stays outside.':'Align the second plug with the shield’s metal RJ45 socket. The individual gold pads meet the eight springs. Both plugs must be fully fitted before the dashboard can receive a fresh reading.'}</p><label>Ethernet fitting progress<input aria-label="Ethernet fitting progress" disabled={playing} type="range" min={0} max={2} step={.01} value={cursor} onChange={e=>setCursor(Number(e.target.value))} style={{display:'block',width:'100%',accentColor:'#7046b5'}}/></label><h3>{parts.find(p=>p.id===selected)?.label??'Click a plug, socket, contact or cable part'}</h3><p>{parts.find(p=>p.id===selected)?.description??'After the physical fitting lesson, configure the private computer address and load the greenhouse program. This inspection alone does not earn a completed greenhouse.'}</p></section></main>;
}
createRoot(document.getElementById('root')!).render(<Fixture/>);
