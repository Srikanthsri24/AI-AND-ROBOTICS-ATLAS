import {Box3,InstancedMesh,Matrix4,Mesh,Object3D,Vector3} from 'three';
import {lineButtonPins} from '../data/line-breadboard-layout';
import {roverConnectorMeshesIntersect} from './rover-connector-intersection';
const visible=(o:Object3D|undefined)=>{if(!o)return false;for(let p:Object3D|null=o;p;p=p.parent)if(!p.visible)return false;return true;};
function drawn(o:Object3D|undefined):o is Mesh{if(!o||!(o as Mesh).isMesh||!visible(o))return false;const m=o as Mesh,g=m.geometry,n=g.index?.count??g.attributes.position?.count??0;return n>0&&g.drawRange.start===0&&g.drawRange.count>=n;}
function matrix(root:Object3D,m:Object3D){return new Matrix4().copy(root.matrixWorld).invert().multiply(m.matrixWorld);}
function bounds(root:Object3D,m:Mesh,instance?:number){m.geometry.computeBoundingBox();const t=matrix(root,m);if(instance!==undefined){const local=new Matrix4();(m as InstancedMesh).getMatrixAt(instance,local);t.multiply(local);}return m.geometry.boundingBox!.clone().applyMatrix4(t);}
export type LineStartContact={hole:string;engaged:boolean;legJoined:boolean;axialOverlap:number;reason:string};
export type LineStartObservation={present:boolean;contacts:LineStartContact[];fitted:boolean;travel:number;closed:boolean;reason:string};
/** Nominal factory tactile-switch operation follows the retained cap/stem
 * displacement, not the requested pressed flag. Each actual leg and its
 * terminal bridge must join the named breadboard fork independently. */
export function lineObservedStart(root:Object3D):LineStartObservation{
 root.updateWorldMatrix(true,true);
 const frame=root.getObjectByName('lf-start-switch'),cap=root.getObjectByName('lf-start-cap-solid'),stem=root.getObjectByName('lf-start-stem-solid'),bridges=['a','b'].map(bank=>root.getObjectByName(`lf-start-terminal-${bank}-bridge`));
 const contacts=lineButtonPins.map(p=>{
  const column=p.column===10?-2.54:2.54,id=`lf-start-terminal-${p.bank<0?'a':'b'}`,leg=root.getObjectByName(`${id}-leg-${column}`),bridge=bridges[p.bank<0?0:1],tie=`lf-bb-tie-${p.column+1}-${p.bank<0?'ae':'fj'}`,fork=root.getObjectByName(tie+'-leaves');
  const result:LineStartContact={hole:`${p.bank<0?'E':'F'}${p.column+1}`,engaged:false,legJoined:false,axialOverlap:0,reason:'Actual leg, terminal bridge or spring contacts are absent.'};
  if(!drawn(leg)||!drawn(bridge)||!drawn(fork)||!(fork instanceof InstancedMesh)||fork.count<=p.row*2+1)return result;
  result.legJoined=roverConnectorMeshesIntersect(leg,bridge);if(!result.legJoined){result.reason='The leg is detached from its actual terminal bridge.';return result;}
  const transform=matrix(root,leg),points=leg.geometry.attributes.position,box=bounds(root,leg),foot=new Box3();
  // Lowest actual vertices identify the narrow insertion foot, rather than
  // the wider upper fold of the stamped terminal.
  for(let i=0;i<points.count;i++){const q=new Vector3().fromBufferAttribute(points,i).applyMatrix4(transform);if(Math.abs(q.y-box.min.y)<.001)foot.expandByPoint(q);}
  const leaves=[bounds(root,fork,p.row*2),bounds(root,fork,p.row*2+1)].sort((a,b)=>a.min.x-b.min.x),centre=foot.getCenter(new Vector3());
  result.axialOverlap=Math.max(0,Math.min(box.max.y,leaves[0].max.y,leaves[1].max.y)-Math.max(box.min.y,leaves[0].min.y,leaves[1].min.y));
  const aligned=Math.abs(foot.min.x-leaves[0].max.x)<=.02&&Math.abs(foot.max.x-leaves[1].min.x)<=.02&&leaves.every(leaf=>Math.abs(leaf.getCenter(new Vector3()).z-centre.z)<=.02);
  result.engaged=!foot.isEmpty()&&aligned&&result.axialOverlap>=.35;
  result.reason=result.engaged?'Actual stamped leg meets both spring faces.':'Actual leg lacks aligned spring-face engagement.';return result;
 });
 let travel=0,actuated=false;
 const present=visible(frame)&&contacts.some(c=>c.legJoined);
 if(frame&&drawn(cap)&&drawn(stem)&&bridges.every(drawn)){
  const inv=new Matrix4().copy(frame.matrixWorld).invert(),c=new Vector3().setFromMatrixPosition(cap.matrixWorld).applyMatrix4(inv),s=new Vector3().setFromMatrixPosition(stem.matrixWorld).applyMatrix4(inv);
  travel=13.2-c.y;
  actuated=travel>=.3&&travel<=.42&&Math.abs(c.x)<.02&&Math.abs(c.z)<.02&&Math.abs(s.x)<.02&&Math.abs(s.z)<.02&&Math.abs(c.y-s.y-1.1)<.02&&roverConnectorMeshesIntersect(cap,stem);
 }
 const fitted=contacts.every(c=>c.engaged),closed=present&&actuated;
 return{present,contacts,fitted,travel,closed,reason:!present?'The actual switch terminal assembly is absent.':!fitted?'One or more switch legs do not meet their breadboard springs.':closed?'The moved plunger closes the factory switch terminals.':'The fitted momentary switch is released; its two terminal pairs remain separate.'};
}
