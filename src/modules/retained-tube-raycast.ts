import {Box3,Matrix4,Mesh,Ray,Vector3,type TubeGeometry,type Raycaster,type Intersection,type BufferAttribute} from 'three';
type Node={bounds:Box3;start:number;end:number;left?:Node;right?:Node};
type Index={position:BufferAttribute;version:number;root:Node};
const indices=new WeakMap<TubeGeometry,Index>(),original=Mesh.prototype.raycast;
/** Spatially reject empty tube spans, then delegate to Three's exact triangle
 * raycast. No marker/capsule substitutes: UVs, faces, sides and distances retain
 * the normal Mesh result. Mutable tube buffers invalidate the bounds by version. */
function index(geometry:TubeGeometry){
 const position=geometry.getAttribute('position') as BufferAttribute,old=indices.get(geometry);if(old?.position===position&&old.version===position.version)return old.root;
 const {tubularSegments:n,radialSegments:r}=geometry.parameters;
 const build=(start:number,end:number):Node=>{
  if(end-start<=16){const bounds=new Box3(),point=new Vector3();for(let vertex=start*(r+1);vertex<(end+1)*(r+1);vertex++)bounds.expandByPoint(point.fromBufferAttribute(position,vertex));bounds.expandByScalar(1e-6);return{bounds,start,end};}
  const middle=(start+end)>>1,left=build(start,middle),right=build(middle,end);return{bounds:left.bounds.clone().union(right.bounds),start,end,left,right};
 };
 const root=build(0,n);indices.set(geometry,{position,version:position.version,root});return root;
}
export function retainedTubeRaycast(this:Mesh,raycaster:Raycaster,intersections:Intersection[]){
 const geometry=this.geometry as TubeGeometry;if(geometry.type!=='TubeGeometry'||!geometry.index||geometry.groups.length>0||geometry.drawRange.start%3!==0||!!geometry.morphAttributes.position?.length){original.call(this,raycaster,intersections);return;}
 const ray=new Ray().copy(raycaster.ray).applyMatrix4(new Matrix4().copy(this.matrixWorld).invert()),root=index(geometry),saved={...geometry.drawRange},stride=geometry.parameters.radialSegments*6;
 const visit=(node:Node)=>{if(!ray.intersectsBox(node.bounds))return;if(node.left&&node.right){visit(node.left);visit(node.right);return;}
  const first=Math.max(saved.start,node.start*stride),last=Math.min(saved.start+saved.count,node.end*stride);if(last<=first)return;geometry.setDrawRange(first,last-first);original.call(this,raycaster,intersections);
 };
 try{visit(root);}finally{geometry.setDrawRange(saved.start,saved.count);}
}
