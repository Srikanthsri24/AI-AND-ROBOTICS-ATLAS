import {useRef,type RefObject} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {Box3,PerspectiveCamera,Quaternion,Vector3,type Group} from 'three';
export type SnakeConnectorFocus={joint:number;end:'servo'|'bench';serial:number};
type Orbit={target:Vector3;maxDistance:number;update:()=>void};
/** Fit the socket, plug and its full insertion travel, rather than chasing the moving tip. */
export default function AndroidSnakeConnectorFocus({root,request,disabled}:{root:RefObject<Group|null>;request?:SnakeConnectorFocus;disabled:boolean}){
 const camera=useThree(s=>s.camera),controls=useThree(s=>s.controls) as unknown as Orbit|null,last=useRef('');
 useFrame(()=>{if(disabled||!request||!root.current||!controls||!(camera instanceof PerspectiveCamera))return;const key=`${request.joint}/${request.end}/${request.serial}`;if(key===last.current)return;
  root.current.updateMatrixWorld(true);const j=request.joint,servo=request.end==='servo',plug=root.current.getObjectByName(`snake-part:${servo?'plug':'bench-plug'}-${j}`),mover=root.current.getObjectByName(`snake-${servo?'servo':'bench'}-plug-mover-${j}`),socket=root.current.getObjectByName(`snake-part:${servo?'socket':'servo-port'}-${j}`);if(!plug||!mover?.parent||!socket)return;
  const frame=mover.parent,origin=frame.localToWorld(new Vector3()),full=frame.localToWorld(servo?new Vector3(0,0,-12):new Vector3(0,12,0)).sub(origin),withdrawal=servo?-mover.position.z:mover.position.y;
  const fitted=new Box3().setFromObject(plug).translate(full.clone().multiplyScalar(-withdrawal/12)),box=fitted.clone().union(fitted.clone().translate(full)).union(new Box3().setFromObject(socket));
  if(servo){const body=root.current.getObjectByName(`snake-part:servo-${j}`);if(body)box.union(new Box3().setFromObject(body));}
  box.max.y+=.22;const center=box.getCenter(new Vector3()),direction=servo?new Vector3(1,.85,-1.6).normalize().applyQuaternion(frame.getWorldQuaternion(new Quaternion())):new Vector3(1,.6,1.6).normalize();
  camera.position.copy(center).add(direction);camera.lookAt(center);camera.updateMatrixWorld(true);const right=new Vector3().setFromMatrixColumn(camera.matrixWorld,0),up=new Vector3().setFromMatrixColumn(camera.matrixWorld,1),tanV=Math.tan(camera.fov*Math.PI/360)*.8,tanH=tanV*camera.aspect;
  let distance=.5;for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){const p=new Vector3(x,y,z).sub(center),near=p.dot(direction);distance=Math.max(distance,Math.abs(p.dot(right))/tanH+near,Math.abs(p.dot(up))/tanV+near);}
  controls.maxDistance=Math.max(controls.maxDistance,distance*1.1);controls.target.copy(center);camera.position.copy(center).addScaledVector(direction,distance);controls.update();last.current=key;
 });return null;
}
