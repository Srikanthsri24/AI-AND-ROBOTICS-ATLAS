import {useCallback,useRef,useState} from 'react';
import Controller from './GreenhouseControllerMountingWorkspace';
import Enclosure from './GreenhouseEnclosureAssemblyWorkspace';
import Fan from './GreenhouseFanInstallationWorkspace';
import Wiring from './GreenhouseWiringWorkspace';
import Lesson,{type GreenhouseLessonCheckpoint} from './GreenhouseLessonWorkspace';
import {greenhouseWiringHandoff} from '../data/greenhouse-wiring-handoff';
import {greenhouseControllerMountingInitial} from '../data/greenhouse-controller-mounting';
import type {GreenhouseEnclosureAssembly} from '../data/greenhouse-enclosure-assembly';
import {greenhouseFanInstallInitial} from '../data/greenhouse-fan-installation';
import '../styles/greenhouse-workshop-assembly.css';

/** Guided workshop with retained chapter state and a guarded commissioning handoff. */
export default function GreenhouseWorkshop({developerPreview=false}:{developerPreview?:boolean}={}){
 const[chapter,setChapter]=useState(0),[entry,setEntry]=useState<ReturnType<typeof greenhouseWiringHandoff>|null>(null),lessonCheckpoint=useRef<GreenhouseLessonCheckpoint|undefined>(undefined);
 const saved=useRef({controller:greenhouseControllerMountingInitial(),enclosure:{progress:0,reason:null} as GreenhouseEnclosureAssembly,fan:greenhouseFanInstallInitial(),wiring:0});
 const controller=useCallback((state:ReturnType<typeof greenhouseControllerMountingInitial>)=>{saved.current.controller=state;},[]);
 const enclosure=useCallback((state:GreenhouseEnclosureAssembly)=>{saved.current.enclosure=state;},[]);
 const fan=useCallback((state:ReturnType<typeof greenhouseFanInstallInitial>)=>{saved.current.fan=state;},[]);
 const wiring=useCallback((cursor:number)=>{saved.current.wiring=cursor;},[]);
 const lesson=useCallback((snapshot:GreenhouseLessonCheckpoint)=>{lessonCheckpoint.current=snapshot;},[]);
 const labels=['Controller stack','Enclosure panels','Guarded ventilation fan','Wire the circuit','Commission & operate'];
 const navigate=(index:number)=>{if(index===4&&!entry||index===3&&entry)return;setChapter(index);};
 return <section className="gh-assembly-flow"><header><span>SMART GREENHOUSE · GUIDED 3D WORKSHOP</span><h1>Build a greenhouse that responds.</h1><p>Mount the controller, fit the enclosure and ventilation, then connect the circuit. Measure pump flow and soil references before testing the working greenhouse. Each assembly chapter supplies its surrounding kit so you can focus on the selected parts. Your movements are saved when you switch chapters.</p></header><nav aria-label="Greenhouse assembly chapters">{labels.map((label,index)=><button key={label} aria-current={chapter===index?'step':undefined} disabled={index===4&&!entry||index===3&&!!entry} onClick={()=>navigate(index)}><span>{index+1}</span>{label}</button>)}</nav>{entry&&<p role="status">Your circuit is ready. Inspect and reconnect its wires in Commission & operate. The assembly chapters keep their own saved positions. The working bench pauses while another chapter is open and resumes when you return.</p>}<div key={chapter}>{chapter===0?<Controller initialState={saved.current.controller} onCheckpoint={controller}/>:chapter===1?<Enclosure initialState={saved.current.enclosure} onCheckpoint={enclosure}/>:chapter===2?<Fan initialState={saved.current.fan} onCheckpoint={fan}/>:chapter===3?<Wiring initialCursor={saved.current.wiring} onCheckpoint={wiring} onComplete={value=>{setEntry(greenhouseWiringHandoff(value));setChapter(4);}}/>:entry?<Lesson initialLesson={entry.lesson} initialInput={entry.input} initialCheckpoint={lessonCheckpoint.current} onCheckpoint={lesson} developerPreview={developerPreview}/>:null}</div><footer><button disabled={chapter===0} onClick={()=>navigate(chapter===4?2:chapter-1)}>← Previous chapter</button><span>{chapter+1} of {labels.length} · Guided workshop</span><button disabled={chapter===labels.length-1||chapter===3&&!entry} onClick={()=>navigate(chapter===2&&entry?4:chapter+1)}>Next chapter →</button></footer></section>;
}
