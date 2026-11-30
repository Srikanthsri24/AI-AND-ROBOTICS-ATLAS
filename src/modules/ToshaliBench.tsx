import{Suspense,useCallback,useEffect,useRef,useState}from'react';
import{Canvas,useFrame,useThree}from'@react-three/fiber';
import{OrbitControls}from'@react-three/drei';
import{Box3,Vector3,type Group,type Mesh,type PerspectiveCamera}from'three';
import Model from'./ToshaliBenchModel';
import MatchExplanation from'./ToshaliMatchExplanation';
import Studio from'./DetectionStudio';
import Label from'./CraneSurfaceLabel';
import{floodSurfaceAnchor,floodVisible,type FloodAnchor}from'../data/flood-surface';
import{framePickGuidePoints}from'./pick-rover-guide-view';
import{toshaliInitial,toshaliAdvance,toshaliMount,toshaliConnect,toshaliClassify,toshaliPause,toshaliCancel,toshaliProgress,toshaliRate,toshaliReport,toshaliFits,type ToshaliBench as State}from'../data/toshali-bench-runtime';
import{toshaliBenchParts}from'../data/toshali-bench-parts';
import exhibit from'../data/toshali-exhibit.json';
import{download}from'./state';
import'../styles/classroom-workshop.css';
import'../styles/toshali-exhibit.css';
import'../styles/toshali-bench.css';
function Scene({state,selected,choose,view,revision,tick}:{state:State;selected:string;choose:(id:string)=>void;view:string;revision:number;tick:(ms:number)=>void}){
 const r=useThree(),root=useRef<Group>(null),anchor=useRef<FloodAnchor|null>(null),framed=useRef(''),elapsed=useRef(0);
 useFrame((_,delta)=>{
  if(state.motion&&!state.paused){elapsed.current+=Math.min(.08,delta);if(elapsed.current>=.04){tick(Math.min(80,elapsed.current*1000));elapsed.current=0;}}else elapsed.current=0;
  const key=view+revision+r.size.width+r.size.height+state.fitted.length;
  if(root.current&&r.controls&&framed.current!==key){
   root.current.updateWorldMatrix(true,true);const node=root.current.getObjectByName(view==='terminal'?'tb-terminal-placement':view==='keyboard'?'tb-keyboard-placement':view==='whole'?'toshali-bench-model':'tb-card-'+view)??root.current,box=new Box3();
   node.traverse(o=>{if((o as Mesh).isMesh&&!('text'in o)&&floodVisible(o))box.expandByObject(o,true);});const points:Vector3[]=[];
   for(const x of[box.min.x,box.max.x])for(const y of[box.min.y,box.max.y])for(const z of[box.min.z,box.max.z])points.push(new Vector3(x,y,z));
   framePickGuidePoints(r.camera as PerspectiveCamera,r.controls as unknown as{target:Vector3;update:()=>void},points,r.size.width,r.size.height,new Vector3(.2,.5,1).normalize());framed.current=key;
  }
  Object.assign(window,{__toshaliBench:{...r,root:root.current,anchor:anchor.current,state,selected,parts:toshaliBenchParts}});
 });
 return <><color attach="background" args={['#eee9f5']}/><Studio/><ambientLight intensity={.65}/><directionalLight position={[-3,5,4]} intensity={3} castShadow shadow-mapSize={[2048,2048]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-3}/><group ref={root} scale={.0022} onPointerDown={e=>{e.stopPropagation();anchor.current=floodSurfaceAnchor(e.object,e.point,e.face,e.instanceId);}}><Model {...{state,selected,choose}}/></group><mesh name="tb-floor" position={[0,-.8108,0]} receiveShadow><boxGeometry args={[8,.02,6]}/><meshStandardMaterial color="#d5cdd5" roughness={.9}/></mesh><Label {...{selected,anchor}} targetRadius={.001} name={toshaliBenchParts.find(p=>p.id===selected)?.label??''}/><OrbitControls makeDefault minDistance={.04} maxDistance={12}/></>;
}
let session:{state:State;phrase:string;view:string}|null=null;
const labels={terminal:'Visitor terminal',keyboard:'Keyboard',pattachitra:'Pattachitra display',chandua:'Pipili appliqué display',tarakasi:'Tarakasi display'};
export default function ToshaliBench(){
 const[state,setState]=useState(()=>session?.state??toshaliInitial()),[phrase,setPhrase]=useState(()=>session?.phrase??''),[view,setView]=useState(()=>session?.view??'whole'),[selected,choose]=useState(''),[revision,setRevision]=useState(0),[epoch,setEpoch]=useState(0),latest=useRef({state,phrase,view});
 latest.current={state,phrase,view};useEffect(()=>()=>{session={...latest.current,state:toshaliCancel(latest.current.state)};},[]);
 const tick=useCallback((ms:number)=>setState(s=>toshaliAdvance(s,ms)),[]),part=toshaliBenchParts.find(p=>p.id===selected),last=state.trials.at(-1),craft=exhibit.crafts.find(c=>c.id===last?.result.craftId),busy=!!state.motion,p=toshaliProgress(state),phase=state.motion?.kind==='classify'?(p<.25?'Normalize words':p<.7?'Compare examples':'Check cutoff and lead'):null;
 function focus(id:string){setView(id);setRevision(v=>v+1);choose('');}
 return <section className="classroom-workshop toshali-bench tsh-page">
 <header className="classbench-hero"><span>PRIVATE 3D WORKSHOP · TOSHALI CRAFT EXHIBIT</span><h1>A visitor’s words. A craft’s story.</h1><p>Assemble a prepared offline visitor station. Try Odia and English phrases, inspect the strongest example matches, and explain when the guide should ask a visitor to try again.</p></header>
 <div className="classbench-layout">
 <aside className="classbench-controls"><button onClick={()=>{setState(toshaliInitial());setPhrase('');choose('');setView('whole');setEpoch(v=>v+1);}}>Start a new exhibit</button>
 <h2>Arrange the visitor station</h2><p>The fixtures wait above the table for placement. Their internal supports are prepared; you place the terminal, keyboard and three reference stands.</p>
 <div className="classbench-stack">{toshaliFits.map(id=><button key={id} disabled={busy||state.fitted.includes(id)} onClick={()=>setState(s=>toshaliMount(s,id))}>{state.fitted.includes(id)?'Placed: ':'Fit: '}{labels[id]}</button>)}
 <button disabled={busy||state.connected} className="classbench-primary" onClick={()=>setState(toshaliConnect)}>{state.connected?'Keyboard connected':'Connect keyboard lead'}</button></div>
 <h2>Ask the craft guide</h2><form onSubmit={e=>{e.preventDefault();setState(s=>toshaliClassify(s,phrase));}}><label htmlFor="tb-phrase">Visitor phrase</label><input id="tb-phrase" dir="auto" maxLength={120} value={phrase} onChange={e=>setPhrase(e.target.value)} placeholder="Try pattachitra or ପଟ୍ଟଚିତ୍ର"/><button className="classbench-primary" disabled={busy||!phrase.trim()}>Run visitor request</button></form>
 <h3>Try the five reference cases</h3><div className="classbench-stack">{exhibit.trials.map(trial=><button type="button" key={trial.label} disabled={busy} onClick={()=>{setPhrase(trial.phrase);setState(s=>toshaliClassify(s,trial.phrase));}}>{trial.label}</button>)}</div>
 <p>This is the existing local word-overlap rule: at least 50% similarity and a 20 percentage-point lead. It is not a trained language model and its scores are not probabilities.</p>
 {phase&&<div className="tb-phase" role="status"><strong>{phase}</strong><progress value={p} max={1}/><span>Slowed software-flow annotation · no result recorded until completion.</span></div>}
 <div className="classbench-notice" role="status">{state.notice}</div>
 <details className="tb-credits"><summary>Photographs and credits</summary>{exhibit.crafts.map(c=><p key={c.id}><strong>{c.title}</strong><br/>{c.author} · <a href={c.licenseUrl} target="_blank" rel="noreferrer">{c.license}</a> · <a href={c.photo} target="_blank" rel="noreferrer">Original photograph</a></p>)}</details>
 </aside>
 <div className="classbench-visual"><nav aria-label="Exhibit camera views">{[['whole','Whole exhibit'],['terminal','Visitor terminal'],['keyboard','Keyboard'],['pattachitra','Pattachitra'],['chandua','Pipili appliqué'],['tarakasi','Tarakasi']].map(([id,label])=><button key={id} aria-pressed={view===id} onClick={()=>focus(id)}>{label}</button>)}</nav>
 <div className="classbench-stage"><div className="classbench-scene"><Canvas shadows camera={{position:[0,2,5],near:.005,far:25,fov:40}}><Suspense fallback={null}><Scene key={epoch} {...{state,selected,choose,view,revision,tick}}/></Suspense></Canvas></div><div className="classbench-actions"><button disabled={!busy} onClick={()=>setState(toshaliPause)}>{state.paused?'Resume action':'Pause action'}</button><button disabled={!busy} onClick={()=>setState(toshaliCancel)}>Stop current action</button></div></div>
 <article><h2>{part?.label??'Inspect the actual exhibit parts'}</h2><p>{part?.description??'Click a real frame, photograph, keyboard, cable, socket, computer or workflow surface. The selected part highlights and its label follows it during assembly.'}</p>{part&&<p><strong>How it connects:</strong> {part.connection}</p>}</article>
 <article aria-label="Completed visitor result"><h2>Last completed visitor request</h2>{last?<><p dir="auto"><q>{last.phrase}</q></p><div className="tb-result">{craft&&<img src={'./images/toshali-crafts/'+craft.id+'.jpg'} alt={craft.alt}/>}<div><h3>{craft?craft.title:last.result.reason==='ambiguous'?'Choose one craft':'Try a craft phrase'}</h3>{craft&&<p lang="or">{craft.odia}</p>}<p>{craft?craft.description:last.result.reason==='ambiguous'?'Several crafts are too close. Ask for one craft name at a time.':'None of the supplied examples matches strongly enough. Try a name from the exhibit.'}</p></div></div>
 <h3>Strongest word-match score for each craft</h3>{last.result.ranks.map(rank=><div className="tb-score" key={rank.id}><label htmlFor={'tb-score-'+rank.id}>{exhibit.crafts.find(c=>c.id===rank.id)!.title}<strong>{Math.round(rank.score*100)}%</strong></label><meter id={'tb-score-'+rank.id} min={0} max={1} value={rank.score}/>{rank.example&&<small>Closest example: <q dir="auto">{rank.example}</q></small>}</div>)}
 <MatchExplanation phrase={last.phrase}/><div className="classbench-actions">{(['Helpful','Needs improvement']as const).map(rating=><button key={rating} disabled={busy||!!last.rating} onClick={()=>setState(s=>toshaliRate(s,rating))}>{rating}</button>)}<span>{last.rating?'Saved: '+last.rating:'Feedback is for this request only.'}</span></div></>:<p>Complete a request to see the craft card, the actual overlap scores and the retry explanation here. Editing the phrase does not change an already completed result.</p>}
 <button disabled={!state.trials.length} onClick={()=>download('toshali-workshop-session.json',JSON.stringify(toshaliReport(state),null,2)+'\n','application/json')}>Download visitor session</button><p className="tb-scope">Only the latest 20 requests are retained in this browser session. Feedback does not train the matcher. A new exhibit clears the session.</p>
 </article></div></div></section>;
}
