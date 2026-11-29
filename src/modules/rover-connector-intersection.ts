import{Box3,BufferAttribute,BufferGeometry,DoubleSide,Sphere,Triangle,InstancedMesh,Matrix4,Mesh,Raycaster,Vector3,type TubeGeometry}from'three';
const tolerance=1e-6,edges=new WeakMap<BufferGeometry,readonly[number,number][]>();
function edgeIndices(g:BufferGeometry){const cached=edges.get(g);if(cached)return cached;const index=g.index,count=index?index.count:g.attributes.position.count,result:[number,number][]=[],seen=new Set<string>();for(let n=0;n<count;n+=3){const v=[0,1,2].map(k=>index?index.getX(n+k):n+k);for(let k=0;k<3;k++){const a=v[k],b=v[(k+1)%3],key=a<b?a+','+b:b+','+a;if(!seen.has(key)){seen.add(key);result.push([a,b]);}}}edges.set(g,result);return result;}
/** Shared-face contact is not penetration. For a closed target, split an
 * edge at its surface crossings and require an interval strictly inside it.
 * Open inspection bands retain the surface-crossing test. */
function edgeHit(source:Mesh,target:Mesh,box:Box3,ray:Raycaster){
 const attribute=source.geometry.attributes.position,g=target.geometry;
 if(!g.boundingBox)g.computeBoundingBox();
 const size=g.boundingBox!.getSize(new Vector3()),closed=g.type!=='TubeGeometry'&&!g.userData.inspectionOpenSurface&&Math.min(size.x,size.y,size.z)>tolerance;
 const materials=Array.isArray(target.material)?target.material:[target.material],sides=materials.map(m=>m.side),insideRay=new Raycaster();
 try{
  if(closed)materials.forEach(m=>m.side=DoubleSide);
  for(const[i,j]of edgeIndices(source.geometry)){
   const a=new Vector3().fromBufferAttribute(attribute,i).applyMatrix4(source.matrixWorld),b=new Vector3().fromBufferAttribute(attribute,j).applyMatrix4(source.matrixWorld);
   if(['x','y','z'].some(axis=>{const k=axis as'x'|'y'|'z';return a[k]<box.min[k]-tolerance&&b[k]<box.min[k]-tolerance||a[k]>box.max[k]+tolerance&&b[k]>box.max[k]+tolerance;}))continue;
   const length=a.distanceTo(b);if(length<=2*tolerance)continue;
   const direction=b.clone().sub(a).normalize();ray.near=tolerance;ray.far=length-tolerance;ray.set(a,direction);
   const hits=ray.intersectObject(target,false);
   if(closed){
    if(!hits.length)continue;
    const cuts=[0,...hits.map(h=>h.distance).filter((d,n,all)=>!n||d-all[n-1]>tolerance),length];
    for(let n=1;n<cuts.length;n++)if(cuts[n]-cuts[n-1]>2*tolerance&&inside(a.clone().addScaledVector(direction,(cuts[n]+cuts[n-1])/2),target,insideRay))return true;
   }else{
    if(hits.length)return true;
    ray.set(b,a.clone().sub(b).normalize());if(ray.intersectObject(target,false).length)return true;
   }
  }
  return false;
 }finally{materials.forEach((m,i)=>m.side=sides[i]);}
}
function sampleSurface(mesh:Mesh){const g=mesh.geometry,p=g.attributes.position,index=g.index,count=index?index.count:p.count;if(!g.boundingBox)g.computeBoundingBox();const size=g.boundingBox!.getSize(new Vector3()),closed=g.type!=='TubeGeometry'&&!g.userData.inspectionOpenSurface&&Math.min(size.x,size.y,size.z)>tolerance;for(let n=0;n<count;n+=3){const v=[0,1,2].map(k=>new Vector3().fromBufferAttribute(p,index?index.getX(n+k):n+k).applyMatrix4(mesh.matrixWorld)),normal=v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0]));if(normal.lengthSq()<1e-20)continue;const point=v[0].clone().add(v[1]).add(v[2]).divideScalar(3);return closed?point.addScaledVector(normal.normalize(),-4*tolerance):point;}return new Vector3().setFromMatrixPosition(mesh.matrixWorld);}

function inside(point:Vector3,mesh:Mesh,ray:Raycaster){const g=mesh.geometry;if(g.type==='TubeGeometry'||g.userData.inspectionOpenSurface)return false;if(!g.boundingBox)g.computeBoundingBox();const size=g.boundingBox!.getSize(new Vector3());if(Math.min(size.x,size.y,size.z)<=tolerance)return false;// A parity ray can miss a near-zero crossing on a shared face after rotation.
 const p=g.attributes.position,index=g.index,count=index?index.count:p.count,triangle=new Triangle(),closest=new Vector3();
 for(let n=0;n<count;n+=3){triangle.a.fromBufferAttribute(p,index?index.getX(n):n).applyMatrix4(mesh.matrixWorld);triangle.b.fromBufferAttribute(p,index?index.getX(n+1):n+1).applyMatrix4(mesh.matrixWorld);triangle.c.fromBufferAttribute(p,index?index.getX(n+2):n+2).applyMatrix4(mesh.matrixWorld);if(triangle.closestPointToPoint(point,closest).distanceToSquared(point)<=tolerance*tolerance)return false;}
 const materials=Array.isArray(mesh.material)?mesh.material:[mesh.material],sides=materials.map(m=>m.side);try{materials.forEach(m=>m.side=DoubleSide);ray.set(point,new Vector3(.873,.327,.363).normalize());ray.near=0;ray.far=Infinity;const hits=ray.intersectObject(mesh,false).map(h=>h.distance);if(hits.some(d=>d<=tolerance))return false;return hits.filter((d,i,a)=>!i||Math.abs(d-a[i-1])>tolerance).length%2===1;}finally{materials.forEach((m,i)=>m.side=sides[i]);}}
/** Inspection-only triangle edge/solid containment check. Reads current vertex
 * buffers, so a retained, deformed tube is not checked at its original shape.
 * When both meshes are tubes, both sides are split into exact open bands;
 * this avoids ray-testing an entire long tube for every nearby ring section.
 * No mating/contact exemptions: those belong to the named-contact caller. */
export function roverConnectorMeshesIntersect(a:Mesh,b:Mesh):boolean{const boxA=new Box3().setFromObject(a),boxB=new Box3().setFromObject(b);if(!boxA.clone().expandByScalar(-tolerance).intersectsBox(boxB))return false;if(a.geometry.type==='TubeGeometry'&&b.geometry.type==='TubeGeometry'&&a.geometry.index&&b.geometry.index&&!(a instanceof InstancedMesh)&&!(b instanceof InstancedMesh)&&!Array.isArray(a.material)&&!Array.isArray(b.material))return indexedTubePairIntersect(a,b);if(b.geometry.type==='TubeGeometry'&&b.geometry.index&&!Array.isArray(b.material))return tubeBandsIntersect(a,b,boxA);if(a.geometry.type==='TubeGeometry'&&a.geometry.index&&!Array.isArray(a.material)&&b.geometry.userData.inspectionOpenSurface)return tubeBandsIntersect(b,a,boxB);const ray=new Raycaster(),matrices:Matrix4[]=[];if(b instanceof InstancedMesh){b.geometry.computeBoundingBox();for(let n=0;n<b.count;n++){const matrix=new Matrix4();b.getMatrixAt(n,matrix);matrix.premultiply(b.matrixWorld);if(b.geometry.boundingBox!.clone().applyMatrix4(matrix).intersectsBox(boxA))matrices.push(matrix);}}else matrices.push(b.matrixWorld);
 for(const matrix of matrices){const target=b instanceof InstancedMesh?new Mesh(b.geometry,b.material):b;if(target!==b){target.matrixAutoUpdate=false;target.matrixWorld.copy(matrix);}const box=target.geometry.boundingBox!.clone().applyMatrix4(matrix);if(edgeHit(a,target,box,ray)||edgeHit(target,a,boxA,ray)||inside(sampleSurface(a),target,ray)||inside(sampleSurface(target),a,ray))return true;}return false;}

/** Split the indexed tube into exact ring-to-ring triangle bands for inspection.
 * Position/normal buffers stay shared and current; only temporary index subsets
 * and local bounds are created. Open bands are never treated as solid containers. */
function tubeBandsIntersect(a:Mesh,b:Mesh,boxA:Box3):boolean{const source=b.geometry as TubeGeometry,radial=source.parameters.radialSegments,segments=source.parameters.tubularSegments,position=source.attributes.position,index=source.index!;for(let n=0;n<segments;n++){const local=new Box3();for(const ring of[n,n+1])for(let k=0;k<=radial;k++)local.expandByPoint(new Vector3().fromBufferAttribute(position,ring*(radial+1)+k));if(!local.clone().applyMatrix4(b.matrixWorld).intersectsBox(boxA))continue;const fragment=new BufferGeometry();fragment.setAttribute('position',position);if(source.attributes.normal)fragment.setAttribute('normal',source.attributes.normal);fragment.setIndex(new BufferAttribute(index.array.slice(n*radial*6,(n+1)*radial*6),1));fragment.boundingBox=local;fragment.boundingSphere=local.getBoundingSphere(new Sphere());fragment.userData.inspectionOpenSurface=true;const proxy=new Mesh(fragment,b.material);proxy.matrixAutoUpdate=false;proxy.matrix.copy(b.matrixWorld);proxy.matrixWorld.copy(b.matrixWorld);try{if(roverConnectorMeshesIntersect(a,proxy))return true;}finally{fragment.dispose();}}return false;}


type TubeBand={local:Box3;world:Box3;first:number;last:number};
type TubeNode={box:Box3;bands?:TubeBand[];left?:TubeNode;right?:TubeNode};
/** Read current vertex buffers on every call. The tree only rejects disjoint
 * exact band bounds; candidate triangles still use the original surface check. */
function currentTubeBands(mesh:Mesh):TubeBand[]{const geometry=mesh.geometry as TubeGeometry,radial=geometry.parameters.radialSegments,segments=geometry.parameters.tubularSegments,p=geometry.attributes.position,point=new Vector3(),result:TubeBand[]=[];for(let n=0;n<segments;n++){const local=new Box3(),world=new Box3();for(const ring of[n,n+1])for(let k=0;k<=radial;k++){point.fromBufferAttribute(p,ring*(radial+1)+k);local.expandByPoint(point);world.expandByPoint(point.applyMatrix4(mesh.matrixWorld));}result.push({local,world,first:n*radial*6,last:(n+1)*radial*6});}return result;}
function tubeTree(bands:TubeBand[]):TubeNode{const box=new Box3();for(const band of bands)box.union(band.world);if(bands.length<=8)return {box,bands};const size=box.getSize(new Vector3()),axis:'x'|'y'|'z'=size.x>=size.y&&size.x>=size.z?'x':size.y>=size.z?'y':'z',sorted=[...bands].sort((a,b)=>a.world.min[axis]+a.world.max[axis]-b.world.min[axis]-b.world.max[axis]),middle=Math.floor(sorted.length/2);return {box,left:tubeTree(sorted.slice(0,middle)),right:tubeTree(sorted.slice(middle))};}
function indexedTubePairIntersect(a:Mesh,b:Mesh):boolean{
 const bandsA=currentTubeBands(a),bandsB=currentTubeBands(b),tree=tubeTree(bandsA),created:BufferGeometry[]=[],proxiesA=new Map<TubeBand,Mesh>(),proxiesB=new Map<TubeBand,Mesh>();
 const proxy=(mesh:Mesh,band:TubeBand,cache:Map<TubeBand,Mesh>)=>{const cached=cache.get(band);if(cached)return cached;const geometry=new BufferGeometry();geometry.setAttribute('position',mesh.geometry.attributes.position);if(mesh.geometry.attributes.normal)geometry.setAttribute('normal',mesh.geometry.attributes.normal);geometry.setIndex(new BufferAttribute(mesh.geometry.index!.array.slice(band.first,band.last),1));geometry.boundingBox=band.local;geometry.boundingSphere=band.local.getBoundingSphere(new Sphere());geometry.userData.inspectionOpenSurface=true;created.push(geometry);const result=new Mesh(geometry,mesh.material);result.matrixAutoUpdate=false;result.matrix.copy(mesh.matrixWorld);result.matrixWorld.copy(mesh.matrixWorld);cache.set(band,result);return result;};
 const intersects=(bandB:TubeBand,node:TubeNode):boolean=>{if(!bandB.world.intersectsBox(node.box))return false;if(node.bands){for(const bandA of node.bands)if(bandB.world.intersectsBox(bandA.world)&&roverConnectorMeshesIntersect(proxy(b,bandB,proxiesB),proxy(a,bandA,proxiesA)))return true;return false;}return intersects(bandB,node.left!)||intersects(bandB,node.right!);};
 try{for(const band of bandsB)if(intersects(band,tree))return true;return false;}finally{for(const geometry of created)geometry.dispose();}
}
