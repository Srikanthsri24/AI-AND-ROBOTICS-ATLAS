import {useCallback,useRef,useState} from 'react';
import Controller from './GreenhouseControllerMountingWorkspace';
import Enclosure from './GreenhouseEnclosureAssemblyWorkspace';
import Fan from './GreenhouseFanInstallationWorkspace';
import {greenhouseControllerMountingInitial} from '../data/greenhouse-controller-mounting';
import type {GreenhouseEnclosureAssembly} from '../data/greenhouse-enclosure-assembly';
import {greenhouseFanInstallInitial} from '../data/greenhouse-fan-installation';
import '../styles/greenhouse-workshop-assembly.css';

/** Private integration surface. Progress records real travel, never prepared completion. */
export default function GreenhouseWorkshopAssembly(){
 const[chapter,setChapter]=useState(0);
 const saved=useRef({controller:greenhouseControllerMountingInitial(),enclosure:{progress:0,reason:null} as GreenhouseEnclosureAssembly,fan:greenhouseFanInstallInitial()});
 const controller=useCallback((state:ReturnType<typeof greenhouseControllerMountingInitial>)=>{saved.current.controller=state;},[]);
 const enclosure=useCallback((state:GreenhouseEnclosureAssembly)=>{saved.current.enclosure=state;},[]);
 const fan=useCallback((state:ReturnType<typeof greenhouseFanInstallInitial>)=>{saved.current.fan=state;},[]);
 const labels=['Controller stack','Enclosure panels','Guarded ventilation fan'];
 return <section className="gh-assembly-flow"><header><span>SMART GREENHOUSE · PRIVATE WORKSHOP INTEGRATION</span><h1>Build it. Inspect it. Understand it.</h1><p>Each chapter focuses on its own assembly area. Switching chapters pauses the animation and preserves the exact position of your parts. Completed kit context in another chapter does not complete your saved assembly.</p></header><nav aria-label="Greenhouse assembly chapters">{labels.map((label,index)=><button key={label} aria-current={chapter===index?'step':undefined} onClick={()=>setChapter(index)}><span>{index+1}</span>{label}</button>)}</nav><div key={chapter}>{chapter===0?<Controller initialState={saved.current.controller} onCheckpoint={controller}/>:chapter===1?<Enclosure initialState={saved.current.enclosure} onCheckpoint={enclosure}/>:<Fan initialState={saved.current.fan} onCheckpoint={fan}/>}</div><footer><button disabled={chapter===0} onClick={()=>setChapter(v=>v-1)}>← Previous chapter</button><span>{chapter+1} of {labels.length} · Assembly preview</span><button disabled={chapter===labels.length-1} onClick={()=>setChapter(v=>v+1)}>Next chapter →</button></footer></section>;
}
