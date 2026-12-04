import {useRef,type RefObject} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {Box3,Vector3,PerspectiveCamera,type Group} from 'three';
export type SnakeViewRequest={kind:'whole'|'usb'|'phone';serial:number};
type Orbit={target:Vector3;maxDistance:number;update:()=>void};
export default function AndroidSnakeView({root,request,disabled}:{root:RefObject<Group|null>;request?:SnakeViewRequest;disabled:boolean}){
 const camera=useThree(s=>s.camera),controls=useThree(s=>s.controls) as unknown as Orbit|null,last=useRef('');
 useFrame(()=>{if(disabled||!root.current||!controls||!(camera instanceof PerspectiveCamera))return;const key=request?`${request.kind}/${request.serial}`:'initial';if(last.current===key)return;root.current.updateMatrixWorld(true);const kind=request?.kind??'whole',box=new Box3(),boxes:Box3[]=[];const collect=(object:Group)=>object.traverse(o=>{if('isMesh'in o&&o.visible){const b=new Box3().setFromObject(o);if(!b.isEmpty()){b.expandByScalar(.05);boxes.push(b);box.union(b);}}});
 if(kind==='whole')collect(root.current);else if(kind==='phone'){const o=root.current.getObjectByName('snake-phone-assembly');if(o)collect(o as Group);}else for(const name of['snake-part:snake-usb-cable','snake-usb-a-body','snake-usb-b-body','snake-part:snake-host-port','snake-part:snake-uno-usb']){const o=root.current.getObjectByName(name);if(o)collect(o as Group);}
 if(box.isEmpty())return;const centre=box.getCenter(new Vector3()),direction=(kind==='phone'?new Vector3(0,1,.22):new Vector3(1,1.25,1.6)).normalize();camera.position.copy(centre).add(direction);camera.lookAt(centre);camera.updateMatrixWorld(true);const right=new Vector3().setFromMatrixColumn(camera.matrixWorld,0),up=new Vector3().setFromMatrixColumn(camera.matrixWorld,1),tanV=Math.tan(camera.fov*Math.PI/360)*.84,tanH=tanV*camera.aspect;let distance=.5;
 for(const box of boxes)for(const x of[box.min.x,box.max.x])for(const y of[box.min.y,box.max.y])for(const z of[box.min.z,box.max.z]){const p=new Vector3(x,y,z).sub(centre),near=p.dot(direction);distance=Math.max(distance,Math.abs(p.dot(right))/tanH+near,Math.abs(p.dot(up))/tanV+near);}
 controls.maxDistance=Math.max(9,distance*1.1);controls.target.copy(centre);camera.position.copy(centre).addScaledVector(direction,distance);controls.update();last.current=key;
 });return null;
}
