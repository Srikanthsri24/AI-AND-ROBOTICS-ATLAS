import {events,type RootStore} from '@react-three/fiber';
/** MouseEvent offsets can round half-pixel canvas origins differently from
 * PointerEvent offsets. Use client coordinates against the actual canvas rect. */
export function trackerPointerEvents(store:RootStore){const manager=events(store);manager.compute=(event,state)=>{const bounds=state.gl.domElement.getBoundingClientRect();if(!bounds.width||!bounds.height)return;state.pointer.set((event.clientX-bounds.left)/bounds.width*2-1,1-(event.clientY-bounds.top)/bounds.height*2);state.raycaster.setFromCamera(state.pointer,state.camera);};manager.filter=hits=>hits.filter(hit=>{for(let p:typeof hit.object|null=hit.object;p;p=p.parent)if(!p.visible)return false;return true;});return manager;}
