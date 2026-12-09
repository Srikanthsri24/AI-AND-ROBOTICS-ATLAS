import{useEffect,useRef}from'react';
import{useFrame,useThree,type ThreeEvent}from'@react-three/fiber';
import{Box3,Vector3,type Group,type Mesh,type Material,type Object3D,type PerspectiveCamera}from'three';
import Hardware from'./HeadlightCarHardware';import Harness from'./HeadlightHarness';import{headlightFitInitial}from'../data/headlight-harness';
import Usb from'./HeadlightUsbHardware';import Lighting from'./MimicStudioLighting';
import{headlightGuideKeep,type HeadlightGuideMode}from'../data/headlight-guide-kit';
const noop=()=>{},owner=(o:Object3D)=>{for(let p:Object3D|null=o;p;p=p.parent)if(p.userData.partId)return String(p.userData.partId);return'';};
export type HeadlightGuideApi=ReturnType<typeof useThree>&{root:Group;visibleIDs:string[]};
export default function HeadlightGuideScene({mode,selected='',choose=noop,revision=0,focusPart,onReady}:{mode:HeadlightGuideMode;selected?:string;choose?:(id:string,e?:ThreeEvent<MouseEvent>)=>void;revision?:number;focusPart?:string|null;onReady?:(api:HeadlightGuideApi)=>void}){
 const s=useThree(),root=useRef<Group>(null),usb=useRef({unoWithdrawal:16,hostWithdrawal:16}),motions=useRef(headlightFitInitial()),key=useRef(''),done=useRef(false),frames=useRef(0),ids=useRef<string[]>([]),rest=useRef(new Map<Object3D,Vector3>()),rays=useRef(new WeakMap<Mesh,Mesh['raycast']>()),originals=useRef(new Map<Mesh,Material|Material[]>()),last=useRef('');
 const restoreMaterials=()=>{for(const[m,original]of originals.current){const temporary=m.material;m.material=original;(Array.isArray(temporary)?temporary:[temporary]).forEach(v=>v.dispose());}originals.current.clear();};
 useEffect(()=>()=>restoreMaterials(),[]);
 useFrame(()=>{if(!root.current)return;const model=root.current,next=[mode,revision,focusPart,s.size.width,s.size.height].join(':');
  if(last.current!==selected){restoreMaterials();model.getObjectByName(selected)?.traverse(o=>{const m=o as Mesh;if(!m.isMesh||'text'in m)return;const clone=(v:any)=>{const c=v.clone();c.color?.set('#bd95f4');return c;};originals.current.set(m,m.material);m.material=Array.isArray(m.material)?m.material.map(clone):clone(m.material);});last.current=selected;}
  if(key.current!==next){key.current=next;done.current=false;frames.current=0;for(const[o,p]of rest.current)o.position.copy(p);model.updateWorldMatrix(true,true);}
  if(done.current){const c=s.camera as PerspectiveCamera,d=c.position.distanceTo((s.controls as any)?.target??new Vector3()),near=Math.max(.02,Math.min(10,d/50));if(Math.abs(c.near-near)>1e-6){c.near=near;c.updateProjectionMatrix();}onReady?.({...s,root:model,visibleIDs:ids.current});return;}
  model.updateWorldMatrix(true,true);const shown=new Set<string>();let fontsReady=true;
  model.traverse(o=>{const m=o as Mesh;if(!m.isMesh)return;const id=owner(m);m.visible=headlightGuideKeep(mode,id);if(!rays.current.has(m))rays.current.set(m,m.raycast);m.raycast=m.visible?rays.current.get(m)!:noop;if(m.visible){shown.add(id);if('text'in m&&!(m as any).textRenderInfo)fontsReady=false;}});
  if(frames.current===0&&mode==='sensors'){
   const node=model.getObjectByName('hl-ldr-roof')?.parent;
   if(node){if(!rest.current.has(node))rest.current.set(node,node.position.clone());const at=new Vector3(108,52,30);node.position.copy(node.parent!.worldToLocal(at));model.updateWorldMatrix(true,true);}
  }
  if(frames.current===0&&mode==='lamps'){
   const nodes=[0,1,2,3].flatMap(i=>[{node:model.getObjectByName('hl-led-'+i)?.parent,x:i*24,z:0},{node:model.getObjectByName('hl-resistor-module-'+['low-left','low-right','high-left','high-right'][i]),x:i*24,z:26}]);
   for(const{node,x,z}of nodes){if(!node)continue;if(!rest.current.has(node))rest.current.set(node,node.position.clone());const b=new Box3().setFromObject(node,true),centre=b.getCenter(new Vector3()),origin=node.getWorldPosition(new Vector3()).add(new Vector3(x,b.getSize(new Vector3()).y/2,z).sub(centre));node.position.copy(node.parent!.worldToLocal(origin));}model.updateWorldMatrix(true,true);
  }
  const box=new Box3(),points:Vector3[]=[];model.traverse(o=>{const m=o as Mesh;if(!m.isMesh||!m.visible||'text'in m)return;for(let p:Object3D|null=m.parent;p;p=p.parent)if(!p.visible)return;if(focusPart&&owner(m)!==focusPart)return;m.geometry.computeBoundingBox();const b=m.geometry.boundingBox!.clone().applyMatrix4(m.matrixWorld);box.union(b);for(const x of[b.min.x,b.max.x])for(const y of[b.min.y,b.max.y])for(const z of[b.min.z,b.max.z])points.push(new Vector3(x,y,z));});
  if(box.isEmpty())return;const centre=box.getCenter(new Vector3()),direction=focusPart?s.camera.position.clone().sub(centre).normalize():new Vector3(...(mode==='sensors'?[1.5,.8,.25]:mode==='uno'||mode==='breadboard'?[.3,1.7,1]:mode==='dividers'?[.3,1.8,1]:[.7,1.25,1.2])as[number,number,number]).normalize(),right=new Vector3(0,1,0).cross(direction).normalize(),up=direction.clone().cross(right),camera=s.camera as PerspectiveCamera,tan=Math.tan(camera.fov*Math.PI/360)*.86,aspect=s.size.width/s.size.height;let distance=8;for(const p of points){const v=p.clone().sub(centre);distance=Math.max(distance,v.dot(direction)+Math.max(Math.abs(v.dot(right))/(tan*aspect),Math.abs(v.dot(up))/tan));}camera.near=Math.max(.02,Math.min(10,distance/50));camera.far=Math.max(1000,distance*8);camera.updateProjectionMatrix();camera.position.copy(centre).addScaledVector(direction,distance);camera.lookAt(centre);camera.updateMatrixWorld();const controls=s.controls as any;if(controls){controls.target.copy(centre);controls.update();}ids.current=[...shown];if(++frames.current>=18&&fontsReady){done.current=true;onReady?.({...s,root:model,visibleIDs:ids.current});}
 },-.01);
 return<><color attach="background" args={['#f5f2fb']}/><Lighting/><group ref={root} name="headlight-guide-hardware"><Hardware selected={selected} choose={choose} motions={motions.current}/><Harness selected={selected} choose={choose} motions={motions.current}/><Usb selected={selected} choose={choose} motion={usb} powered={false} status="Disconnected kit reference"/></group></>;
}
