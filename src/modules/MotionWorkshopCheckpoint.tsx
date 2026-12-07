import {createContext,useContext,useEffect,useLayoutEffect,useRef,type ReactNode,type MutableRefObject} from 'react';
import type {MotionCheckpoint,MotionProgress} from '../data/motion-workshop-session';
export type MotionSessionContext={restore:MotionCheckpoint|null;save:(state:MotionProgress,selected:string,force?:boolean)=>void};
export const MotionWorkshopContext=createContext<MotionSessionContext|null>(null);
/** Active only inside the integrated workshop. Standalone QA studies retain
 * their original clean-start behavior. Restore never starts an animation. */
export function useMotionWorkshopCheckpoint<S extends MotionProgress>(runtime:MutableRefObject<S>,view:S,publish:(state:S)=>void,selected:string,choose:(id:string)=>void,parts:ReadonlyMap<string,unknown>){
 const session=useContext(MotionWorkshopContext),latest=useRef({selected});latest.current={selected};
 useLayoutEffect(()=>{const saved=session?.restore;if(!saved)return;runtime.current={...runtime.current,...saved.state,playing:false};publish({...runtime.current});if(parts.has(saved.selected))choose(saved.selected);},[session]);
 useEffect(()=>{session?.save(runtime.current,selected);},[session,view,selected]);
 useEffect(()=>{if(!session)return;const flush=()=>session.save(runtime.current,latest.current.selected,true);window.addEventListener('pagehide',flush);return()=>{window.removeEventListener('pagehide',flush);flush();};},[session]);
}

export function MotionWorkshopIntro({children}:{children:ReactNode}){const session=useContext(MotionWorkshopContext);return session?<details className="mws-setup"><summary>Chapter setup and preparation</summary><div>{children}</div></details>:<>{children}</>; }
