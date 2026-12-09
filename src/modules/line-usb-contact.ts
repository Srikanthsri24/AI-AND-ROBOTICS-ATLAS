import {Box3,Matrix4,Mesh,Object3D,Vector3} from 'three';
import {roverConnectorMeshesIntersect} from './rover-connector-intersection';
const keys=['vbus','d-minus','d-plus','gnd'] as const;
const visible=(o:Object3D|undefined)=>{if(!o)return false;for(let p:Object3D|null=o;p;p=p.parent)if(!p.visible)return false;return true;};
function solid(o:Object3D|undefined):Mesh|undefined{if(!visible(o))return;let found:Mesh|undefined;o!.traverse(m=>{if(!found&&(m as Mesh).isMesh&&!('text'in m)&&visible(m)){const mesh=m as Mesh,g=mesh.geometry,n=g.index?.count??g.attributes.position?.count??0;if(n>0&&g.drawRange.start===0&&g.drawRange.count>=n)found=mesh;}});return found;}
function bounds(root:Object3D,m:Mesh){m.geometry.computeBoundingBox();return m.geometry.boundingBox!.clone().applyMatrix4(new Matrix4().copy(root.matrixWorld).invert().multiply(m.matrixWorld));}
function cap(root:Object3D,m:Mesh){const p=(m.geometry as any).parameters;if(m.geometry.type!=='CylinderGeometry'||!Number.isFinite(p.height))return null;return new Vector3(0,p.height/2,0).applyMatrix4(m.matrixWorld).applyMatrix4(new Matrix4().copy(root.matrixWorld).invert());}
export type LineUsbContact={end:'a'|'b';pin:number;key:typeof keys[number];engaged:boolean;axialOverlap:number;reason:string};
export type LineUsbObservation={contacts:LineUsbContact[];cableIntact:boolean;powerPath:boolean;dataPath:boolean;powered:boolean;reason:string};
/** Observe the actual retained metal and jacket, in the robot construction
 * frame. No requested fitting position or completed-step count admits power.
 * The prepared factory cable's enclosed conductors are assumed intact; this
 * is nominal connectivity, not USB protocol or contact-resistance simulation. */
export function lineObservedUsb(root:Object3D,bankEnabled:boolean):LineUsbObservation{
 if(typeof bankEnabled!=='boolean')throw new TypeError('Expected enabled bank output');
 root.updateWorldMatrix(true,true);
 const contacts=(['a','b'] as const).flatMap(end=>keys.map((key,i)=>{
  const plug=solid(root.getObjectByName(`lf-usb-${end}-finger-${i+1}`)),socket=solid(root.getObjectByName(end==='a'?`lf-logic-usb-contact-${i+1}`:`room-uno-usb-contact-${i+1}`));
  const result:LineUsbContact={end,pin:i+1,key,engaged:false,axialOverlap:0,reason:'Actual contact metal is absent, hidden or clipped.'};
  if(!plug||!socket)return result;
  const intersection=bounds(root,plug).intersect(bounds(root,socket)),size=intersection.getSize(new Vector3());
  result.axialOverlap=end==='a'?size.z:size.x;
  const across=end==='a'?size.x:size.z;
  result.engaged=result.axialOverlap>=.5&&size.y>=.012&&across>=.3&&roverConnectorMeshesIntersect(plug,socket);
  result.reason=result.engaged?'Actual plug and socket metals meet.':'Actual metal lacks sufficient aligned engagement.';return result;
 }));
 const cord=solid(root.getObjectByName('lf-usb-cord-solid')),a=solid(root.getObjectByName('lf-usb-a-relief')),b=solid(root.getObjectByName('lf-usb-b-relief'));
 let cableIntact=false;
 if(cord&&a&&b&&cord.geometry.type==='TubeGeometry'){
  const g=cord.geometry,p=(g as any).parameters,position=g.attributes.position,n=p.tubularSegments,r=p.radialSegments,index=g.index,inv=new Matrix4().copy(root.matrixWorld).invert();
  if(Number.isInteger(n)&&Number.isInteger(r)&&n>0&&r>=3&&position.count===(n+1)*(r+1)&&index?.count===n*r*6){
   const ring=(row:number)=>{const q=new Vector3();for(let j=0;j<r;j++)q.add(new Vector3().fromBufferAttribute(position,row*(r+1)+j));return q.divideScalar(r).applyMatrix4(cord.matrixWorld).applyMatrix4(inv);};
   const endA=cap(root,a),endB=cap(root,b);
   cableIntact=!!endA&&!!endB&&ring(0).distanceTo(endA)<.02&&ring(n).distanceTo(endB)<.02;
  }
 }
 const path=(indices:number[])=>cableIntact&&contacts.filter(c=>indices.includes(c.pin)).every(c=>c.engaged),powerPath=path([1,4]),dataPath=path([2,3]),powered=bankEnabled&&powerPath;
 return{contacts,cableIntact,powerPath,dataPath,powered,reason:!cableIntact?'The cable does not meet both actual strain-relief exits.':!powerPath?'Fit both plugs: 5 V and ground must meet at both ends.':!bankEnabled?'Both power contacts meet. Enable the bank output to power the Uno.':'Bank 5 V reaches the Uno through the actual USB contacts.'};
}
