import {Vector3,type Camera,type Object3D,type Raycaster} from 'three';
/** Keep the leader on its actual surface, but never label through an opaque wall.
 * Hidden future assembly objects must not occlude an already visible part. */
export function roomSurfaceVisible(root:Object3D,camera:Camera,point:Vector3,ray:Raycaster){
 const origin=camera.getWorldPosition(new Vector3()),direction=point.clone().sub(origin),distance=direction.length();if(distance<.001)return false;
 ray.set(origin,direction.normalize());ray.near=.001;ray.far=distance+.05;
 const first=ray.intersectObject(root,true).find(hit=>{for(let p:Object3D|null=hit.object;p;p=p.parent)if(!p.visible)return false;return true;});
 return !first||first.distance>=distance-.05;
}
