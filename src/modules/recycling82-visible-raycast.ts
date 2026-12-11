import{Mesh,type Raycaster,type Intersection,type Object3D}from'three';
/** Hidden inspection sheets and retracted fault pieces must not intercept
 * picking. This is scoped to the project, rather than changing Three globally. */
export function recycling82VisibleRaycast(this:Mesh,raycaster:Raycaster,hits:Intersection[]){for(let p:Object3D|null=this;p;p=p.parent)if(!p.visible||p.userData.inspectionOverlay)return;Mesh.prototype.raycast.call(this,raycaster,hits);}
