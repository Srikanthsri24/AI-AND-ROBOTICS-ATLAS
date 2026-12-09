import{Box3,Mesh,Object3D,Vector3}from'three';
const visible=(o:Object3D)=>{for(let p:Object3D|null=o;p;p=p.parent)if(!p.visible)return false;return true;};
function solid(o:Object3D|undefined){let found:Mesh|undefined;o?.traverse(m=>{if(found||!(m as Mesh).isMesh||!visible(m))return;const mesh=m as Mesh,g=mesh.geometry,n=g.index?.count??g.attributes.position?.count??0;if(n>0&&g.drawRange.start===0&&g.drawRange.count>=n)found=mesh;});return found;}
/** Five actual retained plug/socket metals; no fitting flag admits a contact.
 * This is nominal contact overlap only, not source power or USB enumeration. */
export function blePadObservedMicro(root:Object3D){root.updateWorldMatrix(true,true);return['vbus','d-minus','d-plus','id','gnd'].map((key,i)=>{const a=solid(root.getObjectByName('bp-micro-finger-'+i)),b=solid(root.getObjectByName('esp-usb-contact-'+i)),size=a&&b?new Box3().setFromObject(a,true).intersect(new Box3().setFromObject(b,true)).getSize(new Vector3()):new Vector3();return{key,engaged:size.x>=.2&&size.y>=.03&&size.z>=.5,overlap:size.toArray()};});}
