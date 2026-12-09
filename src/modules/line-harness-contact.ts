import {roverConnectorMeshesIntersect} from './rover-connector-intersection';
import {Box3,Matrix4,Vector3,type Mesh,type Object3D,type InstancedMesh} from 'three';
import {lineHarnessReferenceNodes,lineHarnessPort} from '../data/line-harness-ports';
import {lineHarnessWires} from '../data/line-harness';
import type {LineCircuitLead} from '../data/line-workshop-circuit';
const tolerance=.02;
export type LineContactResult={node:string;engaged:boolean;reason:string;overlap:number;alignment:number;sideGap:number};
const visible=(o:Object3D|null)=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return !!o;};
function drawn(mesh:Mesh){const g=mesh.geometry,count=g.index?.count??g.attributes.position?.count??0;return visible(mesh)&&count>0&&g.drawRange.start===0&&g.drawRange.count>=count&&(!(mesh as InstancedMesh).isInstancedMesh||(mesh as InstancedMesh).count>0);}
function meshes(o:Object3D|undefined){const out:Mesh[]=[];o?.traverse(m=>{if((m as Mesh).isMesh&&!('text'in m)&&drawn(m as Mesh))out.push(m as Mesh)});return out;}
function bounds(root:Object3D,mesh:Mesh,instance?:number){mesh.geometry.computeBoundingBox();const transform=new Matrix4().copy(root.matrixWorld).invert().multiply(mesh.matrixWorld);if(instance!==undefined){const m=new Matrix4();(mesh as InstancedMesh).getMatrixAt(instance,m);transform.multiply(m);}return mesh.geometry.boundingBox!.clone().applyMatrix4(transform);}
/** Reads the actual retained metal transforms in the robot construction frame.
 * No completed-step counts or requested withdrawal values admit a contact.
 * This nominal teaching fit is not a contact-resistance or force simulation. */
export function lineObservedContact(root:Object3D,node:string,matricesCurrent=false):LineContactResult{
 if(!matricesCurrent)root.updateWorldMatrix(true,true);
 const p=lineHarnessPort(node),index=lineHarnessReferenceNodes.indexOf(node),metal=root.getObjectByName('lf-contact-end-'+index+'-metal'),fixed=root.getObjectByName(p.fixedOwner),result:LineContactResult={node,engaged:false,reason:'Contact is absent or hidden.',overlap:0,alignment:Infinity,sideGap:Infinity};
 if(!visible(metal??null)||!visible(fixed??null))return result;
 const copper=meshes(metal),fixedCopper=meshes(fixed);
 if(p.family==='male'){
  const shaft=copper.find(m=>{const q=(m.geometry as any).parameters;return m.geometry.type==='BoxGeometry'&&q.width===.64&&q.height===5.5});if(!shaft)return{...result,reason:'Actual male shaft is missing.'};
  const leafMeshes=p.fixedMeshes!.map(name=>root.getObjectByName(name)as Mesh);if(leafMeshes.some(m=>!m||!drawn(m))||p.instanceIds?.some(i=>i>=(leafMeshes[0]as InstancedMesh).count))return{...result,reason:'Actual socket leaves are missing.'};
  const leaves=p.instanceIds?p.instanceIds.map(i=>bounds(root,leafMeshes[0],i)):leafMeshes.map(m=>bounds(root,m));leaves.sort((a,b)=>a.min.x-b.min.x);
  const pin=bounds(root,shaft),innerLeft=leaves[0].max.x,innerRight=leaves[1].min.x,centre=pin.getCenter(new Vector3());
  result.overlap=Math.max(0,Math.min(pin.max.y,leaves[0].max.y,leaves[1].max.y)-Math.max(pin.min.y,leaves[0].min.y,leaves[1].min.y));
  result.alignment=Math.max(Math.abs((innerLeft+innerRight)/2-centre.x),Math.abs(leaves[0].getCenter(new Vector3()).z-centre.z));
  result.sideGap=Math.max(Math.abs(pin.min.x-innerLeft),Math.abs(pin.max.x-innerRight));
  result.engaged=result.overlap>=.35&&result.alignment<=tolerance&&result.sideGap<=tolerance;
 }else if(p.family==='female'){
  const leaves=copper.filter(m=>{const q=(m.geometry as any).parameters;return m.geometry.type==='BoxGeometry'&&q.width===.08&&q.height===5.6}).map(m=>bounds(root,m)).sort((a,b)=>a.min.x-b.min.x),shaft=fixedCopper.find(m=>{const q=(m.geometry as any).parameters;return m.geometry.type==='BoxGeometry'&&q.width===.64&&(q.depth===.64||q.height===.64)});
  if(leaves.length!==2||!shaft)return{...result,reason:'Actual female leaves or fixed pin shaft are missing.'};const pin=bounds(root,shaft),centre=pin.getCenter(new Vector3());
  result.overlap=Math.max(0,Math.min(pin.max.y,leaves[0].max.y)-Math.max(pin.min.y,leaves[0].min.y));
  result.alignment=Math.max(Math.abs((leaves[0].max.x+leaves[1].min.x)/2-centre.x),Math.abs(leaves[0].getCenter(new Vector3()).z-centre.z));
  result.sideGap=Math.max(Math.abs(pin.min.x-leaves[0].max.x),Math.abs(pin.max.x-leaves[1].min.x));
  result.engaged=result.overlap>=.35&&result.alignment<=tolerance&&result.sideGap<=tolerance;
 }else{
  // Only the named factory tab/lug is an allowed solid mate. Bounding-box
  // overlap alone cannot establish the prepared copper joint.
  const a=new Box3();for(const m of copper)a.union(bounds(root,m));const b=new Box3();for(const m of fixedCopper)b.union(bounds(root,m));const intersection=a.clone().intersect(b),size=intersection.getSize(new Vector3());
  result.overlap=Math.max(0,Math.min(...p.axis.map((v,i)=>v?size.getComponent(i):Infinity)));
  const mate=copper.some(a=>fixedCopper.some(b=>roverConnectorMeshesIntersect(a,b)));
  result.alignment=mate?0:Infinity;result.sideGap=0;result.engaged=mate&&result.overlap>=.2;

 }
 result.reason=result.engaged?'Actual nominal metal sides overlap at the named contact.':'The actual metal does not have sufficient aligned engagement.';return result;
}
function capInRoot(root:Object3D,mesh:Mesh,top:boolean){const height=(mesh.geometry as any).parameters.height as number;return new Vector3(0,(top?1:-1)*height/2,0).applyMatrix4(mesh.matrixWorld).applyMatrix4(new Matrix4().copy(root.matrixWorld).invert());}
function cylinder(list:Mesh[],height:number){return list.find(m=>{const p=(m.geometry as any).parameters;return m.geometry.type==='CylinderGeometry'&&p.radiusTop===.23&&p.height===height});}
/** Observe the actual crimp/core chain, not the connector mover's intended
 * position. A displaced or missing upper core cannot join the jacket. */
function conductorEnd(root:Object3D,node:string):Vector3|null{
 const p=lineHarnessPort(node),index=lineHarnessReferenceNodes.indexOf(node),metal=root.getObjectByName('lf-contact-end-'+index+'-metal'),copper=meshes(metal),end=cylinder(copper,p.family==='male'?.5:p.family==='female'?1:4);
 if(!end||!visible(end))return null;if(p.family==='prepared')return capInRoot(root,end,true);
 const crimp=cylinder(copper,p.family==='male'?6.5:1.9);if(!crimp||!visible(crimp)||capInRoot(root,crimp,true).distanceTo(capInRoot(root,end,false))>tolerance)return null;
 if(p.family==='male'){
  const shaft=copper.find(m=>{const q=(m.geometry as any).parameters;return m.geometry.type==='BoxGeometry'&&q.width===.64&&q.height===5.5});
  if(!shaft||!visible(shaft)||capInRoot(root,shaft,true).distanceTo(capInRoot(root,crimp,false))>tolerance)return null;
 }else{
  const bridge=copper.find(m=>{const q=(m.geometry as any).parameters;return m.geometry.type==='BoxGeometry'&&q.width===.8&&q.height===.3}),leaves=copper.filter(m=>{const q=(m.geometry as any).parameters;return m.geometry.type==='BoxGeometry'&&q.width===.08&&q.height===5.6});
  if(!bridge||!visible(bridge)||leaves.length!==2||leaves.some(m=>!visible(m))||capInRoot(root,bridge,true).distanceTo(capInRoot(root,crimp,false))>tolerance)return null;
  for(const leaf of leaves){const point=bridge.worldToLocal(leaf.localToWorld(new Vector3(0,2.8,0)));if(Math.abs(point.y+.15)>tolerance||Math.abs(point.x)>.4+tolerance||Math.abs(point.z)>.3+tolerance)return null;}
 }
 return capInRoot(root,end,true);
}
/** Each jacket endpoint is observed from its current retained tube rings. A
 * broken/missing tube index strip or displaced crimp does not conduct. */
export function lineObservedHarness(root:Object3D,wireIds?:readonly string[]):{leads:LineCircuitLead[];contacts:LineContactResult[];jacketFaults:string[]}{
 const requested=wireIds?new Set(wireIds):null;if(requested&&[...requested].some(id=>!lineHarnessWires.some(w=>w.id===id)))throw new RangeError('Unknown observed harness wire');
 const wires=requested?lineHarnessWires.filter(w=>requested.has(w.id)):lineHarnessWires,nodes=requested?[...new Set(wires.flatMap(w=>w.nodes))]:lineHarnessReferenceNodes;
 root.updateWorldMatrix(true,true);const contacts=nodes.map(node=>lineObservedContact(root,node,true)),byNode=new Map(contacts.map(c=>[c.node,c])),jacketFaults:string[]=[];
 const leads=wires.map(w=>{const group=root.getObjectByName('lf-harness-'+w.id+'-jacket'),mesh=meshes(group)[0],g=mesh?.geometry as any;let joined=visible(group??null)&&!!g?.parameters&&g.type==='TubeGeometry';
  if(joined){const radial=g.parameters.radialSegments,segments=g.parameters.tubularSegments,p=g.attributes.position;joined=g.index?.count===segments*radial*6;
   for(const end of[0,1]){const ring=new Vector3();for(let k=0;k<radial;k++)ring.add(new Vector3().fromBufferAttribute(p,(end?segments:0)*(radial+1)+k));ring.multiplyScalar(1/radial).applyMatrix4(mesh.matrixWorld).applyMatrix4(new Matrix4().copy(root.matrixWorld).invert());
    const actual=conductorEnd(root,w.nodes[end]);if(!actual||ring.distanceTo(actual)>tolerance)joined=false;
   }
  }
  if(!joined)jacketFaults.push(w.id);return{id:w.id,from:w.from,to:w.to,conducting:joined&&byNode.get(w.from)!.engaged&&byNode.get(w.to)!.engaged};
 });return{leads,contacts,jacketFaults};
}
