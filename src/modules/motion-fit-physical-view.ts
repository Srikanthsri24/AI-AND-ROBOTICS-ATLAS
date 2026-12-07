import {Matrix4,Vector3,type Mesh,type Object3D,type PerspectiveCamera} from 'three';
/** Frame rendered hardware rather than the unused corners of its world box.
 * Wires, instances and small projecting parts remain in the fit. */
export function fitMotionPhysicalView(root:Object3D,camera:PerspectiveCamera,direction:Vector3,padding=1.12){
 root.updateWorldMatrix(true,true);
 const dir=direction.clone().normalize(),right=new Vector3(0,1,0).cross(dir);
 if(right.lengthSq()<1e-8)right.set(1,0,0);else right.normalize();
 const up=dir.clone().cross(right).normalize(),meshes:Mesh[]=[],point=new Vector3(),instance=new Matrix4(),world=new Matrix4();let count=0;
 root.traverse(o=>{if(!(o as Mesh).isMesh||'text'in o)return;for(let p:Object3D|null=o;p;p=p.parent)if(!p.visible)return;const mesh=o as Mesh,positions=mesh.geometry.attributes.position;if(!positions)return;meshes.push(mesh);count+=positions.count*((mesh as any).isInstancedMesh?(mesh as any).count:1);});
 if(!count)return null;
 const points=new Float64Array(count*3),min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];let at=0;
 for(const mesh of meshes){const positions=mesh.geometry.attributes.position,instanced=mesh as any,n=instanced.isInstancedMesh?instanced.count:1;for(let i=0;i<n;i++){
  if(instanced.isInstancedMesh){instanced.getMatrixAt(i,instance);world.multiplyMatrices(mesh.matrixWorld,instance);}else world.copy(mesh.matrixWorld);
  for(let k=0;k<positions.count;k++){point.fromBufferAttribute(positions,k).applyMatrix4(world);const values=[point.dot(right),point.dot(up),point.dot(dir)];for(let axis=0;axis<3;axis++){const v=values[axis];points[at++]=v;min[axis]=Math.min(min[axis],v);max[axis]=Math.max(max[axis],v);}}
 }}
 let cx=(min[0]+max[0])/2,cy=(min[1]+max[1])/2;const cz=(min[2]+max[2])/2,tan=Math.tan(camera.fov*Math.PI/360),horizontal=tan*camera.aspect;
 const distanceFor=()=>{let distance=camera.near+1;for(let n=0;n<points.length;n+=3)distance=Math.max(distance,points[n+2]-cz+Math.max(padding*Math.abs(points[n]-cx)/horizontal,padding*Math.abs(points[n+1]-cy)/tan,camera.near+1));return distance;};
 for(let iteration=0;iteration<4;iteration++){
  const distance=distanceFor();let left=Infinity,rightEdge=-Infinity,bottom=Infinity,top=-Infinity;
  for(let n=0;n<points.length;n+=3){const depth=distance-(points[n+2]-cz),x=(points[n]-cx)/(depth*horizontal),y=(points[n+1]-cy)/(depth*tan);left=Math.min(left,x);rightEdge=Math.max(rightEdge,x);bottom=Math.min(bottom,y);top=Math.max(top,y);}
  cx+=(left+rightEdge)*.5*distance*horizontal;cy+=(bottom+top)*.5*distance*tan;
 }
 const distance=distanceFor(),target=right.clone().multiplyScalar(cx).addScaledVector(up,cy).addScaledVector(dir,cz);
 camera.position.copy(target).addScaledVector(dir,distance);camera.lookAt(target);camera.updateMatrixWorld(true);
 return{target,distance,pointCount:count};
}

/** Keep a chosen close-up relative to the actual rendered planar rover pose.
 * Preserves the user's orbit/pan instead of refitting on every movement. */
export function followMotionPhysicalView(camera:PerspectiveCamera,target:Vector3,previous:Matrix4,current:Matrix4){
 const delta=current.clone().multiply(previous.clone().invert());
 camera.position.applyMatrix4(delta);target.applyMatrix4(delta);camera.lookAt(target);camera.updateMatrixWorld(true);
}
