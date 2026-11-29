import {Box3,Matrix4,Mesh,Raycaster,Vector2,Vector3,type Camera,type InstancedMesh,type Object3D} from 'three';
import {floodOwner,floodVisible,floodSurfaceAnchor,type FloodAnchor} from '../data/flood-surface';
/** Anchor a lesson callout to a real visible triangle without moving the
 * movement camera. Very clear enclosure panes remain selectable, but do not
 * conceal the part visible through them. Opaque obstructions still block it. */
export function greenhouseVisibleAnchor(root:Object3D,camera:Camera,selected:string):FloodAnchor|null{
 if(!selected)return null;
 root.updateWorldMatrix(true,true);camera.updateMatrixWorld();
 const targets:Mesh[]=[],occluders:{mesh:Mesh;box:Box3}[]=[];
 root.traverse(object=>{const mesh=object as Mesh;if(!mesh.isMesh||!floodVisible(mesh)||(mesh as Mesh&{text?:unknown}).text!==undefined)return;const own=floodOwner(mesh)===selected,materials=Array.isArray(mesh.material)?mesh.material:[mesh.material];if(own)targets.push(mesh);if(own||!materials.every(m=>m.transparent&&m.opacity<=.2))occluders.push({mesh,box:new Box3().setFromObject(mesh)});});
 const ray=new Raycaster();
 for(const mesh of targets){const geometry=mesh.geometry,position=geometry.attributes.position,index=geometry.index;if(!position)continue;const count=index?index.count:position.count,step=3*Math.max(1,Math.floor(count/96)),instance=mesh as InstancedMesh,transforms:Matrix4[]=[];
  if(instance.isInstancedMesh){for(let n=0;n<instance.count;n++){const matrix=new Matrix4();instance.getMatrixAt(n,matrix);transforms.push(matrix.premultiply(mesh.matrixWorld));}}else transforms.push(mesh.matrixWorld);
  for(const matrix of transforms)for(let n=0;n+2<count;n+=step){const point=new Vector3();for(let k=0;k<3;k++)point.add(new Vector3().fromBufferAttribute(position,index?index.getX(n+k):n+k));point.divideScalar(3).applyMatrix4(matrix).project(camera);if(Math.abs(point.x)>.95||Math.abs(point.y)>.95||Math.abs(point.z)>1)continue;ray.setFromCamera(new Vector2(point.x,point.y),camera);const first=ray.intersectObjects(occluders.filter(o=>ray.ray.intersectsBox(o.box)).map(o=>o.mesh),false)[0];if(first&&floodOwner(first.object)===selected)return floodSurfaceAnchor(first.object,first.point,first.face,first.instanceId);}
 }
 return null;
}
