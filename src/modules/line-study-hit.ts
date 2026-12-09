import type {ThreeEvent} from '@react-three/fiber';
import {Matrix4,Triangle,Vector3,type InstancedMesh,type Mesh,type Object3D} from 'three';
export type LineStudyHit={object:Object3D;local:Vector3;instanceId?:number;binding?:{indices:number[];weights:Vector3}}|null;
/** Keep the actual picked triangle, including a particular tyre tread instance.
 * Deforming wires read their retained vertex buffer; instanced solids read the
 * selected instance's current transform before the ordinary object transform. */
export function lineStudyHit(e:ThreeEvent<MouseEvent>):LineStudyHit{
 const object=e.object,local=object.worldToLocal(e.point.clone()),instance=object as InstancedMesh;
 if(e.instanceId!==undefined&&instance.isInstancedMesh){const matrix=new Matrix4();instance.getMatrixAt(e.instanceId,matrix);local.applyMatrix4(matrix.invert());}
 const hit:NonNullable<LineStudyHit>={object,local,...(e.instanceId!==undefined&&instance.isInstancedMesh?{instanceId:e.instanceId}:{})},g=(object as Mesh).geometry;
 if(e.faceIndex!=null&&g?.attributes.position){const indices=[0,1,2].map(k=>g.index?.getX(e.faceIndex!*3+k)??e.faceIndex!*3+k),points=indices.map(i=>new Vector3().fromBufferAttribute(g.attributes.position,i)),weights=new Triangle(points[0],points[1],points[2]).getBarycoord(local,new Vector3());if(weights)hit.binding={indices,weights};}
 return hit;
}
export function lineStudyHitWorld(hit:NonNullable<LineStudyHit>){
 let local=hit.local.clone();const g=(hit.object as Mesh).geometry;
 if(hit.binding&&g?.attributes.position){const w=hit.binding.weights;local=new Vector3();hit.binding.indices.forEach((index,i)=>local.addScaledVector(new Vector3().fromBufferAttribute(g.attributes.position,index),i===0?w.x:i===1?w.y:w.z));}
 const instance=hit.object as InstancedMesh;if(hit.instanceId!==undefined&&instance.isInstancedMesh){const matrix=new Matrix4();instance.getMatrixAt(hit.instanceId,matrix);local.applyMatrix4(matrix);}
 return hit.object.localToWorld(local);
}
