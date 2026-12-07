import{useCallback,useState,useEffect}from'react';
import Assembly from'./LocatorAssemblyStudy';
import Power from'./LocatorPowerStudy';
import{locatorCheckpointInitial,locatorCheckpointDecode,locatorCheckpointEncode,locatorCheckpointKey,locatorAssemblyComplete,type LocatorCheckpoint,type LocatorPreparation}from'../data/locator-checkpoint';
import type{LocatorEvidence}from'../data/locator-learning';
import type{LocatorAssembly}from'../data/locator-workshop';
import'./locator-power-study.css';
function restore(){try{return locatorCheckpointDecode(localStorage.getItem(locatorCheckpointKey)??'')??locatorCheckpointInitial();}catch{return locatorCheckpointInitial();}}
export default function LocatorWorkshop(){const[s,set]=useState<LocatorCheckpoint>(restore),[saved,setSaved]=useState(true);
 useEffect(()=>{try{localStorage.setItem(locatorCheckpointKey,locatorCheckpointEncode(s));setSaved(true);}catch{setSaved(false);}},[s]);
 const progress=useCallback((assembly:LocatorAssembly)=>set(p=>p.assembly.done===assembly.done&&p.assembly.active===assembly.active&&p.assembly.progress===assembly.progress?p:{...p,assembly,preparation:locatorAssemblyComplete(assembly)?p.preparation:[false,false,false],rows:locatorAssemblyComplete(assembly)?p.rows:[]}),[]),prepare=useCallback((preparation:LocatorPreparation)=>set(p=>({...p,preparation})),[]);
 const records=useCallback((rows:LocatorEvidence[])=>set(p=>({...p,rows})),[]);
 return<div className="locator-student"><nav className="locator-chapters" aria-label="Tracker workshop chapters"><span aria-current={s.chapter==='assembly'?'step':undefined}>1 · Assemble42 fittings</span><span aria-current={s.chapter==='program'?'step':undefined}>2 · Program and test</span></nav><p className="locator-save-status" role="status">{saved?'Assembly position is saved on this browser. Returning always starts with USB and battery disconnected; no live fix or message is restored.':'Browser storage is unavailable. Keep this page open to retain your assembly position.'}</p>{s.chapter==='assembly'?<Assembly initial={s.assembly} onProgress={progress} onComplete={assembly=>{if(locatorAssemblyComplete(assembly))set(p=>({...p,assembly,chapter:'program'}));}}/>:<Power initialAssembly={s.assembly} initialPreparation={s.preparation} initialRows={s.rows} onRows={records} onPreparation={prepare} onReturn={()=>set(p=>({...p,chapter:'assembly'}))}/>}</div>;
}
