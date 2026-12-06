import {useRef,type RefObject} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {Box3,Vector3,type Object3D,type Mesh} from 'three';
import {mimicFitReduce,mimicFitSteps,mimicFitStatus,type MimicFitState} from '../data/mimic-hand-assembly';

type Home={position:Vector3;visible:boolean};
type StrandHome={mesh:Mesh;position:Vector3;scale:Vector3;visible:boolean;length:number};
export default function MimicHandAssemblyMotion({state,publish}:{state:RefObject<MimicFitState>;publish:(s:MimicFitState)=>void}){
 const {scene,camera,controls,size}=useThree(),homes=useRef(new Map<Object3D,Home>()),strands=useRef(new Map<Object3D,StrandHome[]>()),lastFrame=useRef(''),elapsed=useRef(0);
 useFrame((_,dt)=>{
  const before=state.current;
  if(before.active&&!document.hidden)state.current=mimicFitReduce(before,{type:'tick',ms:dt*1000});
  const s=state.current;elapsed.current+=dt*1000;
  if(s!==before&&(elapsed.current>100||s.phase!==before.phase||s.index!==before.index)){publish(s);elapsed.current=0;}
  const targets:Object3D[]=[];
  scene.traverse(o=>{
   const id=o.userData.assemblyId??o.userData.partId;if(!id)return;
   const status=mimicFitStatus(s,id);if(!status)return;
   let home=homes.current.get(o);if(!home){home={position:o.position.clone(),visible:o.visible};homes.current.set(o,home);}
   o.visible=status.visible&&home.visible;o.position.copy(home.position);
   if(status.visible&&status.offset.some(v=>v!==0)&&o.parent){
    o.parent.updateWorldMatrix(true,false);
    const origin=o.parent.localToWorld(home.position.clone()),moved=o.parent.worldToLocal(origin.add(new Vector3(...status.offset)));o.position.copy(moved);
   }
   if(s.active&&mimicFitSteps[s.index].parts.includes(id))targets.push(o);
   if(status.thread){
    let list=strands.current.get(o);
    if(!list){list=[];o.traverse(child=>{const mesh=child as Mesh;if(!mesh.isMesh)return;const geometry=mesh.geometry as any;list!.push({mesh,position:mesh.position.clone(),scale:mesh.scale.clone(),visible:mesh.visible,length:geometry.type==='TubeGeometry'?geometry.parameters.path.getLength():geometry.parameters.height??1});});strands.current.set(o,list);}
    const total=list.reduce((sum,item)=>sum+item.length,0);let done=0;
    for(const item of list){const fraction=Math.max(0,Math.min(1,(total*status.progress-done)/item.length));done+=item.length;item.mesh.position.copy(item.position);item.mesh.scale.copy(item.scale);item.mesh.visible=item.visible&&fraction>0;
     if(item.mesh.geometry.type==='TubeGeometry'){const count=item.mesh.geometry.index?.count??0;item.mesh.geometry.setDrawRange(0,Math.floor(count*fraction/6)*6);}
     else{item.mesh.scale.y*=fraction;item.mesh.position.add(new Vector3(0,item.length*(fraction-1)/2,0).applyQuaternion(item.mesh.quaternion));}
    }
   }
  });
  if(!s.active){for(const list of strands.current.values())for(const item of list){item.mesh.position.copy(item.position);item.mesh.scale.copy(item.scale);item.mesh.visible=item.visible;item.mesh.geometry.setDrawRange(0,Infinity);}strands.current.clear();lastFrame.current='';return;}
  const key=s.index+':'+size.width+':'+size.height;
  if(lastFrame.current!==key&&targets.length&&controls){
   scene.updateMatrixWorld(true);const box=new Box3();targets.forEach(o=>box.union(new Box3().setFromObject(o)));
   const offset=new Vector3(...mimicFitSteps[s.index].approach);box.union(box.clone().translate(offset.negate()));
   const center=box.getCenter(new Vector3()),direction=new Vector3(-1,1.1,1.2).normalize(),right=new Vector3(0,1,0).cross(direction).normalize(),up=direction.clone().cross(right).normalize(),vertical=Math.tan(42*Math.PI/360)/1.3,horizontal=vertical*size.width/size.height;let distance=65;for(const x of[box.min.x,box.max.x])for(const y of[box.min.y,box.max.y])for(const z of[box.min.z,box.max.z]){const corner=new Vector3(x,y,z).sub(center),depth=corner.dot(direction);distance=Math.max(distance,depth+Math.abs(corner.dot(right))/horizontal,depth+Math.abs(corner.dot(up))/vertical);}
   camera.position.copy(center).addScaledVector(direction,distance);(controls as any).target.copy(center);(controls as any).update();lastFrame.current=key;
  }
 },-1);
 return null;
}
