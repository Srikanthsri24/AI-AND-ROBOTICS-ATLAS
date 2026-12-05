import {Matrix4,Vector3,type Object3D,type Mesh,type InstancedMesh} from 'three';
/** Use actual rendered attributes, including live tube rewrites and instancing.
 * Degenerate pole triangles are not a useful label surface. */
export function trackerSurfaceAnchor(root:Object3D,target=new Vector3()):Vector3|null{
 let found=false;const a=new Vector3(),b=new Vector3(),c=new Vector3(),edge=new Vector3(),cross=new Vector3(),instance=new Matrix4();
 root.traverse(object=>{if(found||!(object as Mesh).isMesh)return;for(let p:Object3D|null=object;p;p=p.parent)if(!p.visible)return;const mesh=object as Mesh,geometry=mesh.geometry,positions=geometry.attributes.position;if(!positions)return;const tube=geometry as any;
 if(tube.parameters?.tubularSegments&&tube.parameters?.radialSegments){const index=Math.floor(tube.parameters.tubularSegments/2)*(tube.parameters.radialSegments+1);target.fromBufferAttribute(positions,index);found=Number.isFinite(target.lengthSq());}
 else{const indices=geometry.index,count=indices?indices.count:positions.count;for(let i=0;i+2<count;i+=3){a.fromBufferAttribute(positions,indices?indices.getX(i):i);b.fromBufferAttribute(positions,indices?indices.getX(i+1):i+1);c.fromBufferAttribute(positions,indices?indices.getX(i+2):i+2);if(![a,b,c].every(p=>Number.isFinite(p.lengthSq())))continue;edge.copy(b).sub(a);cross.copy(c).sub(a).cross(edge);if(cross.lengthSq()<1e-16)continue;target.copy(a).add(b).add(c).multiplyScalar(1/3);found=true;break;}}
 if(found){if((mesh as InstancedMesh).isInstancedMesh){const instanced=mesh as InstancedMesh;if(!instanced.count){found=false;return;}instanced.getMatrixAt(0,instance);target.applyMatrix4(instance);}target.applyMatrix4(mesh.matrixWorld);}
 });return found?target:null;
}
