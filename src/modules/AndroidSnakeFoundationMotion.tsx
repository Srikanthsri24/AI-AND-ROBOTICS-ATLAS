import {useEffect,useRef,type RefObject} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {Box3,Vector3,PerspectiveCamera,type Group,type Object3D,type Euler} from 'three';
import {snakeFoundationSteps,snakeFoundationHiddenNames,snakeFoundationPose} from '../data/android-snake-foundation';
type Orbit={target:Vector3;maxDistance:number;update:()=>void};
const noRaycast=()=>{};
type Snapshot={raycasts:{object:Object3D;raycast:Object3D['raycast']}[];object:Object3D;position:Vector3;visible:boolean;spins:{object:Object3D;rotation:Euler}[]};
export default function AndroidSnakeFoundationMotion({root,active,cursor,focusKey=0,placementLimit=snakeFoundationSteps.length,wiringVisible=false,cameraEnabled=true}:{root:RefObject<Group|null>;active:boolean;cursor:number;focusKey?:number;placementLimit?:number;wiringVisible?:boolean;cameraEnabled?:boolean}){
 const camera=useThree(s=>s.camera),controls=useThree(s=>s.controls) as unknown as Orbit|null;
 const saved=useRef(new Map<string,Snapshot>()),view=useRef<{position:Vector3;target:Vector3;max:number;controls:Orbit}|null>(null),wasActive=useRef(false),lastFit=useRef('');
 const restore=()=>{for(const state of saved.current.values()){state.object.position.copy(state.position);state.object.visible=state.visible;state.raycasts.forEach(r=>{r.object.raycast=r.raycast;});state.spins.forEach(spin=>spin.object.rotation.copy(spin.rotation));}saved.current.clear();if(view.current){camera.position.copy(view.current.position);view.current.controls.target.copy(view.current.target);view.current.controls.maxDistance=view.current.max;view.current.controls.update();view.current=null;}lastFit.current='';wasActive.current=false;};
 useEffect(()=>()=>restore(),[]);
 useFrame(()=>{
  if(!active){if(wasActive.current)restore();return;}
  if(!root.current||!controls)return;
  if(!wasActive.current){
   const names=[...snakeFoundationSteps.flatMap(s=>s.actors.map(a=>a.name)),...snakeFoundationHiddenNames];
   for(const name of names){const object=root.current.getObjectByName(name);if(!object)throw new Error('Missing snake foundation actor '+name);const spins:Snapshot['spins']=[],raycasts:Snapshot['raycasts']=[];object.traverse(child=>{if('isMesh' in child)raycasts.push({object:child,raycast:child.raycast});if(child.name==='snake-fastener')spins.push({object:child,rotation:child.rotation.clone()});});saved.current.set(name,{object,position:object.position.clone(),visible:object.visible,spins,raycasts});}
   view.current={position:camera.position.clone(),target:controls.target.clone(),max:controls.maxDistance,controls};wasActive.current=true;
  }
  snakeFoundationSteps.forEach((step,index)=>step.actors.forEach(actor=>{const state=saved.current.get(actor.name)!,pose=snakeFoundationPose(cursor,index,actor.lift);const visible=pose.visible&&index<placementLimit;state.object.visible=visible;state.raycasts.forEach(r=>{r.object.raycast=visible?r.raycast:noRaycast;});state.object.position.copy(state.position);state.object.position.y+=pose.height;state.spins.forEach(spin=>{spin.object.rotation.copy(spin.rotation);if(actor.fasteners)spin.object.rotation.y+=pose.spin;});}));
  snakeFoundationHiddenNames.forEach(name=>{const state=saved.current.get(name)!;state.object.visible=wiringVisible&&state.visible;state.raycasts.forEach(r=>{r.object.raycast=wiringVisible?r.raycast:noRaycast;});});
  root.current.updateMatrixWorld(true);
  const index=Math.min(snakeFoundationSteps.length-1,placementLimit-1,Math.floor(cursor)),step=snakeFoundationSteps[index],fitKey=`${index}/${focusKey}`;
  if(!cameraEnabled||fitKey===lastFit.current||!(camera instanceof PerspectiveCamera))return;
  const envelope=new Box3();
  for(const actor of step.actors){const object=saved.current.get(actor.name)!.object,box=new Box3().setFromObject(object),parent=object.parent!;
   const origin=parent.localToWorld(new Vector3()),height=snakeFoundationPose(cursor,index,actor.lift).height;
   const currentOffset=parent.localToWorld(new Vector3(0,height,0)).sub(origin),fullOffset=parent.localToWorld(new Vector3(0,actor.lift,0)).sub(origin);
   box.translate(currentOffset.negate());envelope.union(box);envelope.union(box.clone().translate(fullOffset));
  }
  step.context.forEach(name=>{const object=root.current!.getObjectByName(name);if(object)envelope.union(new Box3().setFromObject(object));});
  if(envelope.isEmpty())return;
  envelope.max.y+=.24;
  const center=envelope.getCenter(new Vector3()),direction=new Vector3(1,1.25,1.6).normalize();camera.position.copy(center).add(direction);camera.lookAt(center);camera.updateMatrixWorld(true);
  const right=new Vector3().setFromMatrixColumn(camera.matrixWorld,0),up=new Vector3().setFromMatrixColumn(camera.matrixWorld,1),tanV=Math.tan(camera.fov*Math.PI/360)*.82,tanH=tanV*camera.aspect;
  let distance=.6;for(const x of [envelope.min.x,envelope.max.x])for(const y of [envelope.min.y,envelope.max.y])for(const z of [envelope.min.z,envelope.max.z]){const p=new Vector3(x,y,z).sub(center),near=p.dot(direction);distance=Math.max(distance,Math.abs(p.dot(right))/tanH+near,Math.abs(p.dot(up))/tanV+near);}
  controls.maxDistance=Math.max(view.current!.max,distance*1.1);controls.target.copy(center);camera.position.copy(center).addScaledVector(direction,distance);controls.update();lastFit.current=fitKey;
 });
 return null;
}
