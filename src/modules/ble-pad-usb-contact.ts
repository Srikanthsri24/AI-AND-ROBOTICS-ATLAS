import{Box3,Mesh,Object3D,Vector3}from'three';
const visible=(o:Object3D)=>{for(let p:Object3D|null=o;p;p=p.parent)if(!p.visible)return false;return true;};
function solid(o:Object3D|undefined){let found:Mesh|undefined;o?.traverse(m=>{if(found||!(m as Mesh).isMesh||!visible(m))return;const mesh=m as Mesh,g=mesh.geometry,n=g.index?.count??g.attributes.position?.count??0;if(n>0&&g.drawRange.start===0&&g.drawRange.count>=n)found=mesh;});return found;}
/** Five actual retained plug/socket metals; no fitting flag admits a contact.
 * This is nominal contact overlap only, not source power or USB enumeration. */
export function blePadObservedMicro(root:Object3D){root.updateWorldMatrix(true,true);return['vbus','d-minus','d-plus','id','gnd'].map((key,i)=>{const a=solid(root.getObjectByName('bp-micro-finger-'+i)),b=solid(root.getObjectByName('esp-usb-contact-'+i)),size=a&&b?new Box3().setFromObject(a,true).intersect(new Box3().setFromObject(b,true)).getSize(new Vector3()):new Vector3();return{key,engaged:size.x>=.2&&size.y>=.03&&size.z>=.5,overlap:size.toArray()};});}
/** Nominal factory lead continuity requires both actual connector ends and the
 * complete drawn jacket meeting the actual relief exits. Enclosed conductors
 * are assumed intact; this does not perform USB enumeration or energize5V. */
export function blePadObservedUsb(root:Object3D){
 root.updateWorldMatrix(true,true);const micro=blePadObservedMicro(root),host=['vbus','d-minus','d-plus','gnd'].map((key,i)=>{const a=solid(root.getObjectByName('bp-usb-a-finger-'+i)),b=solid(root.getObjectByName('bp-usb-host-finger-'+i)),size=a&&b?new Box3().setFromObject(a,true).intersect(new Box3().setFromObject(b,true)).getSize(new Vector3()):new Vector3();return{key,engaged:size.x>=.5&&size.y>=.01&&size.z>=.5,overlap:size.toArray()};});
 const cord=solid(root.getObjectByName('bp-usb-cord-solid')),a=solid(root.getObjectByName('bp-micro-relief-core')),b=solid(root.getObjectByName('bp-usb-a-relief-solid'));let cableIntact=false;
 if(cord&&a&&b&&cord.geometry.type==='TubeGeometry'){
  const g=cord.geometry,p=(g as any).parameters,n=p.tubularSegments,r=p.radialSegments,positions=g.attributes.position;
  if(n>0&&r>=3&&positions.count===(n+1)*(r+1)&&g.index?.count===n*r*6){const ring=(row:number)=>{const c=new Vector3();for(let j=0;j<r;j++)c.add(new Vector3().fromBufferAttribute(positions,row*(r+1)+j));return c.divideScalar(r).applyMatrix4(cord.matrixWorld);};const bounds=new Box3().setFromObject(a,true),exitA=bounds.getCenter(new Vector3());exitA.z=bounds.min.z;const exitB=b.localToWorld(new Vector3(0,(b.geometry as any).parameters.height/2,0));cableIntact=ring(0).distanceTo(exitA)<.02&&ring(n).distanceTo(exitB)<.02;}
 }
 const joined=(mi:number,hi:number)=>micro[mi].engaged&&host[hi].engaged;return{micro,host,cableIntact,powerPath:cableIntact&&joined(0,0)&&joined(4,3),dataPath:cableIntact&&joined(0,0)&&joined(4,3)&&joined(1,1)&&joined(2,2)};
}
