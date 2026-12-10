import{Matrix4,type Object3D,type Mesh,type InstancedMesh,type BufferGeometry}from'three';
const names=new WeakMap<Object3D,Map<string,Object3D>>(),geometryVersions=new WeakMap<BufferGeometry,{position:unknown;version:number}>();
/** Cache identities, never presence, visibility or a contact result. Replaced,
 * renamed and detached parts must be resolved from the current hierarchy. */
export function vending81FindObserved(root:Object3D,name:string){let map=names.get(root);if(!map){map=new Map();root.traverse(o=>{if(o.name&&!map!.has(o.name))map!.set(o.name,o);});names.set(root,map);}const old=map.get(name);if(old&&old.name===name){for(let p:Object3D|null=old;p;p=p.parent)if(p===root)return old;}const found=root.getObjectByName(name);if(found)map.set(name,found);else map.delete(name);return found;}
/** Only the local geometry box is cached. Actual mesh/instance transforms are
 * reapplied on every observation. Edited/replaced position attributes invalidate
 * the local box; no fitted-travel value or prior circuit state is consulted. */
export function vending81ObservedBounds(root:Object3D,mesh:Mesh,instance?:number){const g=mesh.geometry,p=g.attributes.position,version='data'in p?p.data.version:p.version,old=geometryVersions.get(g);if(!g.boundingBox||!old||old.position!==p||old.version!==version){g.computeBoundingBox();geometryVersions.set(g,{position:p,version});}const transform=new Matrix4().copy(root.matrixWorld).invert().multiply(mesh.matrixWorld);if(instance!==undefined){const local=new Matrix4();(mesh as InstancedMesh).getMatrixAt(instance,local);transform.multiply(local);}return g.boundingBox!.clone().applyMatrix4(transform);}
