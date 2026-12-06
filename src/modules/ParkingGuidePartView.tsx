import {useRef,useState,useEffect,useCallback,type RefObject} from 'react';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import {Box3,Vector3,PerspectiveCamera,Group,type Mesh,type Object3D} from 'three';
import Model from './ParkingPreviewModel';
import Lighting from './ParkingStudioLighting';
import Course from './ParkingCourse';
import Ruler from './ParkingCalibrationRuler';
import Label from './TrackerPartLabel';
import {trackerPointerEvents} from './tracker-pointer-events';
import {trackerSurfaceAnchor} from './tracker-surface-anchor';
import {parkingPreviewParts} from './parking-kit-parts';
import {parkingGuideKit,parkingGuideMeshVisible,parkingCourseParts} from '../data/parking-guide-kit';
import {parkingWorldInitial,parkingCourse} from '../data/self-parking-world';
import {parkingCalibrationCourse} from '../data/self-parking-program';
import './tracker-live-workbench.css';
import './parking-guide-kit.css';
const descriptions=[...parkingPreviewParts,...parkingCourseParts];
function visible(o:Object3D){for(let p:Object3D|null=o;p;p=p.parent)if(!p.visible)return false;return true;}
function bounds(root:Object3D,skipRoad=false){const box=new Box3();root.updateWorldMatrix(true,true);root.traverse(o=>{const mesh=o as Mesh;if(!mesh.isMesh||!visible(mesh)||(skipRoad&&o.name==='parking-course-road'))return;box.union(new Box3().setFromObject(mesh));});return box;}
function names(mesh:Object3D){const all:string[]=[];for(let p:Object3D|null=mesh;p;p=p.parent){if(p.name)all.push(p.name);if(p.userData.partId)all.push(p.userData.partId);}return all;}
function Inspector({index,calibration,harness,cm,selected,root,loaded}:{index:number;calibration:boolean;harness:boolean;cm:20|40;selected:string;root:RefObject<Group|null>;loaded:(ids:string[])=>void}){
 const state=useThree(),anchor=useRef<Group>(null),original=useRef(new WeakMap<Mesh,boolean>()),masked=useRef(''),framed=useRef(''),settle=useRef(0),catalogIds=useRef<string[]>([]),kitBounds=useRef(new Box3());
 const fit=useCallback((id?:string,direction?:[number,number,number])=>{
  if(!root.current||!(state.camera instanceof PerspectiveCamera)||!state.controls)return;
  let target:Object3D|null=root.current;
  if(id){target=null;root.current.traverse(o=>{if(!target&&o.userData.partId===id)target=o;});}
  if(!target)return;const box=bounds(target,!id&&calibration);if(box.isEmpty())return;
  const centre=box.getCenter(new Vector3()),dir=direction?new Vector3(...direction):id?state.camera.position.clone().sub((state.controls as any).target):new Vector3(-1,1.15,1.35);dir.normalize();
  const right=new Vector3(0,1,0).cross(dir).normalize(),up=dir.clone().cross(right).normalize(),v=Math.tan(state.camera.fov*Math.PI/360)/1.14,h=v*state.size.width/state.size.height;
  let distance=15;for(const x of[box.min.x,box.max.x])for(const y of[box.min.y,box.max.y])for(const z of[box.min.z,box.max.z]){const p=new Vector3(x,y,z).sub(centre),depth=p.dot(dir);distance=Math.max(distance,depth+Math.abs(p.dot(right))/h,depth+Math.abs(p.dot(up))/v);}
  state.camera.position.copy(centre).addScaledVector(dir,distance);const controls=state.controls as any;controls.target.copy(centre);state.camera.lookAt(centre);controls.update();
 },[root,state.camera,state.controls,state.size.width,state.size.height,calibration]);
 useFrame(()=>{
  const model=root.current?.getObjectByName('parking-preview-car'),key=index+':'+calibration+':'+harness+':'+cm+':'+selected;
  if(root.current&&masked.current!==key){
   model?.traverse(o=>{const mesh=o as Mesh;if(!mesh.isMesh)return;if(!original.current.has(mesh))original.current.set(mesh,mesh.visible);mesh.visible=!!original.current.get(mesh)&&parkingGuideMeshVisible(index,names(mesh),calibration,harness);});
   const ids=new Set<string>();root.current.traverse(o=>{if(!(o as Mesh).isMesh||!visible(o))return;for(let p:Object3D|null=o;p&&p!==root.current;p=p.parent)if(p.userData.partId)ids.add(p.userData.partId);});
   catalogIds.current=descriptions.filter(p=>ids.has(p.id)).map(p=>p.id);loaded([...ids]);kitBounds.current.copy(bounds(root.current,calibration));masked.current=key;
  }
  const frameKey=index+':'+calibration+':'+harness+':'+cm+':'+state.size.width+':'+state.size.height;
  if(frameKey!==framed.current){settle.current=0;framed.current=frameKey;}
  if(settle.current<12){fit();settle.current++;}
  if(state.camera instanceof PerspectiveCamera&&state.controls){const near=Math.max(.02,Math.min(100,state.camera.position.distanceTo((state.controls as any).target)/500));if(Math.abs(state.camera.near-near)>.00001){state.camera.near=near;state.camera.updateProjectionMatrix();}}
  const chosen=selected&&root.current?(()=>{let found:Object3D|null=null;root.current!.traverse(o=>{if(!found&&o.userData.partId===selected)found=o;});return found;})():null;
  if(anchor.current){const at=chosen?trackerSurfaceAnchor(chosen):null;anchor.current.visible=!!at;if(at)anchor.current.position.copy(at);}
  (window as any).__parkingKit={...state,index,calibration,harness,cm,selected,root:root.current,ready:settle.current>=12,frame:fit,bounds:kitBounds.current,visibleIds:catalogIds.current};
 });
 useEffect(()=>()=>{if((window as any).__parkingKit?.scene===state.scene)delete (window as any).__parkingKit;},[state.scene]);
 return <group ref={anchor}><Label anchor={anchor} text={descriptions.find(p=>p.id===selected)?.label??''}/></group>;
}
export default function ParkingGuidePartView({index,capture=false,initialCalibration=false,initialHarness=false}:{index:number;capture?:boolean;initialCalibration?:boolean;initialHarness?:boolean}){
 const world=useRef(parkingWorldInitial()),root=useRef<Group>(null),[selected,select]=useState(''),[ids,setIds]=useState<string[]>([]),[calibration,setCalibration]=useState(initialCalibration),[harness,setHarness]=useState(initialHarness),[cm,setCm]=useState<20|40>(40);
 const entry=parkingGuideKit[index],parts=descriptions.filter(p=>ids.includes(p.id)),part=parts.find(p=>p.id===selected),choose=useCallback((id:string)=>select(id),[]);
 useEffect(()=>{select('');setCalibration(initialCalibration);setHarness(initialHarness);},[index,initialCalibration,initialHarness]);
 const calibrationIndex=cm===20?0:1;
 return <div className="parking-guide-kit" data-parking-kit={index}>
  {!capture&&index===7&&<div className="pkit-modes" role="group" aria-label="Wiring component view"><button aria-pressed={!harness} onClick={()=>{setHarness(false);select('');}}>Distribution close-up</button><button aria-pressed={harness} onClick={()=>{setHarness(true);select('');}}>All 32 prepared leads</button></div>}
  {!capture&&index===9&&<div className="pkit-modes" role="group" aria-label="Course component view"><button aria-pressed={!calibration} onClick={()=>{setCalibration(false);select('');}}>Parking lane</button><button aria-pressed={calibration} onClick={()=>{setCalibration(true);select('');}}>Calibration station</button>{calibration&&<select aria-label="Calibration reference distance" value={cm} onChange={e=>{setCm(Number(e.target.value) as 20|40);select('');}}><option value={20}>20 cm reference</option><option value={40}>40 cm reference</option></select>}</div>}
  <div className="pkit-scene" style={{height:capture?'100vh':380}} role="region" aria-label="Matching parking kit component model">
   <Canvas events={trackerPointerEvents} dpr={capture?1.5:[1,1.5]} camera={{position:[-300,400,500],fov:42,near:.05,far:12000}}>
    <color attach="background" args={[index===4?'#283247':'#eceaf4']}/><Lighting/>
    <group ref={root} name="parking-guide-component">
     {(index!==9||calibration)&&<Model world={world} selected={selected} choose={choose} motorPower={false} logicPower={false}/>}
     {index===9&&<><Course course={calibration?parkingCalibrationCourse(calibrationIndex):parkingCourse()} isolated={false} calibration={calibration} selected={selected} choose={choose}/>{calibration&&<Ruler index={calibrationIndex}/>}</>}
    </group>
    <OrbitControls makeDefault minDistance={2} maxDistance={10000}/>
    <Inspector {...{index,calibration,harness,cm,selected,root}} loaded={setIds}/>
   </Canvas>
  </div>
  {!capture&&<div className="pkit-explanation"><strong>{index===7&&harness?'Complete 32-lead prepared harness':entry?.label??'Complete parking car'}</strong><p>{index===7&&harness?'All 32 actual leads in their final routing positions. Other devices are hidden so each wire and connector can be inspected.':entry?.note??'The same prepared car as the workshop and working demonstration.'}</p><label>Explore a visible part<select aria-label="Parking component detail" value={part?selected:''} onChange={e=>select(e.target.value)}><option value="">Click its actual surface or choose here</option>{parts.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</select></label>{part&&<><h4>{part.label}</h4><p data-parking-component-explanation>{part.why}</p></>}<div className="pkit-actions"><button disabled={!part} onClick={()=>(window as any).__parkingKit?.frame(selected)}>Frame selected part</button><button onClick={()=>{select('');(window as any).__parkingKit?.frame();}}>Show full component</button></div><small>Workshop geometry in mounted relative positions; unrelated kit parts are hidden. Drag to rotate and scroll to zoom.</small></div>}
 </div>;
}
