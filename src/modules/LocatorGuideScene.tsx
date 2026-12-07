import{useEffect,useRef}from'react';
import{useFrame,useThree}from'@react-three/fiber';
import{Box3,Vector3,type Group,type Mesh,type Object3D,type PerspectiveCamera}from'three';
import Model from'./LocatorWorkshopModel';
import Usb from'./LocatorUsb';
import Phone from'./LocatorPhone';
import Lighting from'./MimicStudioLighting';
import{locatorAssemblyPrepared}from'../data/locator-workshop';
import{locatorUsbInitial}from'../data/locator-usb';
import{locatorGuideKeep,type LocatorGuideMode}from'../data/locator-guide-kit';
const noop=()=>{};
function owner(o:Object3D){for(let p:Object3D|null=o;p;p=p.parent)if(p.userData.partId)return String(p.userData.partId);return'';}
export type LocatorGuideApi=ReturnType<typeof useThree>&{root:Group;visibleIDs:string[]};
export default function LocatorGuideScene({mode,selected='',choose=noop,revision=0,onReady}:{mode:LocatorGuideMode;selected?:string;choose?:(id:string)=>void;revision?:number;onReady?:(api:LocatorGuideApi)=>void}){
 const s=useThree(),root=useRef<Group>(null),assembly=useRef(locatorAssemblyPrepared()),usb=useRef(locatorUsbInitial()),frames=useRef(0),done=useRef(false),rays=useRef(new WeakMap<Mesh,Mesh['raycast']>()),visibleIDs=useRef<string[]>([]);
 useEffect(()=>{frames.current=0;done.current=false;},[mode,s.size.width,s.size.height,revision]);
 useFrame(()=>{
  if(!root.current)return;
  if(done.current){onReady?.({...s,root:root.current,visibleIDs:visibleIDs.current});return;}
  root.current.updateWorldMatrix(true,true);const bounds=new Box3(),points:Vector3[]=[],ids=new Set<string>();let fontsReady=true;
  root.current.traverse(o=>{const m=o as Mesh;if(!m.isMesh)return;const id=owner(m);m.visible=locatorGuideKeep(mode,id);if(!rays.current.has(m))rays.current.set(m,m.raycast);m.raycast=m.visible?rays.current.get(m)!:noop;if(!m.visible)return;let shown=true;for(let p:Object3D|null=m.parent;p;p=p.parent)if(!p.visible)shown=false;if(!shown)return;ids.add(id);if('text'in m){if(!(m as any).textRenderInfo)fontsReady=false;return;}m.geometry.computeBoundingBox();const box=m.geometry.boundingBox;if(!box)return;const b=box.clone().applyMatrix4(m.matrixWorld);bounds.union(b);for(const x of[b.min.x,b.max.x])for(const y of[b.min.y,b.max.y])for(const z of[b.min.z,b.max.z])points.push(new Vector3(x,y,z));});
  if(bounds.isEmpty())return;const centre=bounds.getCenter(new Vector3()),direction=new Vector3(...(mode==='mega'||mode==='gps'?[-.2,1.8,.9]:mode==='modem'?[-.3,1.6,1]:mode==='usb'?[-.35,1.5,1]:mode==='cover'?[-.45,1.45,1.1]:[.7,1.4,1.2])as[number,number,number]).normalize(),right=new Vector3(0,1,0).cross(direction).normalize(),up=direction.clone().cross(right),camera=s.camera as PerspectiveCamera,tan=Math.tan(camera.fov*Math.PI/360)*.88,aspect=s.size.width/s.size.height;let distance=15;for(const p of points){const v=p.clone().sub(centre);distance=Math.max(distance,v.dot(direction)+Math.max(Math.abs(v.dot(right))/(tan*aspect),Math.abs(v.dot(up))/tan));}camera.position.copy(centre).addScaledVector(direction,distance);camera.lookAt(centre);camera.updateMatrixWorld();(s.controls as any)?.target.copy(centre);(s.controls as any)?.update();visibleIDs.current=[...ids];if(++frames.current>=18&&fontsReady){done.current=true;onReady?.({...s,root:root.current,visibleIDs:visibleIDs.current});}
 },-.01);
 return<><color attach="background" args={[mode==='cover'?'#e7e7f0':'#f6f3fc']}/><Lighting/><group ref={root}><Model assembly={assembly} {...{selected,choose}}/><Usb motion={usb} powered={false} rows={[]} {...{selected,choose}}/><Phone message={undefined} available selected={selected} choose={choose}/></group></>;
}
