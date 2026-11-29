import type {BufferAttribute,InterleavedBufferAttribute,Mesh} from 'three';
export type GreenhouseInspectionMesh={m:Mesh;id:string;role:string};
type AttributeState={meta:string;bytes:Uint8Array};
type MeshState={meta:string;position?:AttributeState;index?:AttributeState;instances?:AttributeState};
/** Inspection-only temporal coherence. Compare immutable byte snapshots, not
 * allocation IDs: regenerating an identical mesh does not create a collision.
 * A frame may be committed only after every necessary exact check passes. */
export function createGreenhouseClearanceCache(){
 let previous=new Map<Mesh,MeshState>();
 const attribute=(a:BufferAttribute|InterleavedBufferAttribute|undefined|null,old?:AttributeState):AttributeState|undefined=>{
  if(!a)return undefined;
  const interleaved='isInterleavedBufferAttribute' in a,data=interleaved?a.data.array:a.array;
  const meta=[data.constructor.name,a.count,a.itemSize,a.normalized,interleaved?a.offset:0,interleaved?a.data.stride:a.itemSize].join(':');
  const bytes=new Uint8Array(data.buffer,data.byteOffset,data.byteLength);
  if(old&&old.meta===meta&&old.bytes.length===bytes.length){let same=true;for(let n=0;n<bytes.length;n++)if(bytes[n]!==old.bytes[n]){same=false;break;}if(same)return old;}
  return{meta,bytes:bytes.slice()};
 };
 return{inspect(items:readonly GreenhouseInspectionMesh[]){
  const next=new Map<Mesh,MeshState>(),changed=new Set<Mesh>();
  for(const {m,id,role}of items){
   const old=previous.get(m),g=m.geometry,instance=m as Mesh&{isInstancedMesh?:boolean;instanceMatrix?:BufferAttribute;count?:number;isSkinnedMesh?:boolean},materials=Array.isArray(m.material)?m.material:[m.material],tube=g as typeof g&{parameters?:{radialSegments?:number;tubularSegments?:number}};
   const meta=[id,role,g.type,g.drawRange.start,g.drawRange.count,g.groups.map(v=>[v.start,v.count,v.materialIndex].join(':')).join(','),!!g.userData.inspectionOpenSurface,m.matrixWorld.elements.join(','),instance.isInstancedMesh?instance.count:'',materials.map(v=>v.side).join(','),tube.parameters?.radialSegments,tube.parameters?.tubularSegments].join('|');
   const state={meta,position:attribute(g.getAttribute('position'),old?.position),index:attribute(g.index,old?.index),instances:instance.isInstancedMesh?attribute(instance.instanceMatrix,old?.instances):undefined};next.set(m,state);
   if(!old||old.meta!==meta||old.position!==state.position||old.index!==state.index||old.instances!==state.instances||instance.isSkinnedMesh||g.morphAttributes.position?.length)changed.add(m);
  }
  return{changed,pairChanged:(a:Mesh,b:Mesh)=>changed.has(a)||changed.has(b),commit:()=>{previous=next;}};
 }};
}
