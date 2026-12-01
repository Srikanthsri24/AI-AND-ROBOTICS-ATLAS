import {useState,useRef,useEffect,type RefObject,type SetStateAction} from 'react';
import {createRoot} from 'react-dom/client';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {OrbitControls,Html} from '@react-three/drei';
import {Box3,Vector3,type Group} from 'three';
import FoundationMotion from '../../src/modules/AndroidSnakeFoundationMotion';
import {snakeFoundationSteps,snakeFoundationPlayback} from '../../src/data/android-snake-foundation';
import Mechanism,{snakeMechanicalParts} from '../../src/modules/AndroidSnakeMechanism';
import {snakeSessionInitial,snakeSessionDefaults,snakeSessionStep,snakeSessionOutputs,type SnakeSession,type SnakeSessionSettings} from '../../src/data/android-snake-session';
import {snakeLogicWireParts} from '../../src/modules/AndroidSnakeLogicWires';
import Power,{snakePowerParts} from '../../src/modules/AndroidSnakePower';
import Electronics,{snakeElectronicsParts} from '../../src/modules/AndroidSnakeElectronics';
import {snakeHarnessParts} from '../../src/modules/AndroidSnakeHarness';
import type {SnakeCommand} from '../../src/data/android-snake';
const allParts=[...snakeMechanicalParts,...snakeHarnessParts,...snakeElectronicsParts,...snakeLogicWireParts,...snakePowerParts];
type Foundation={active:boolean;cursor:number;playing:boolean;target:number;focusKey:number};
function Scene({selected,select,state,settings,foundation}:{selected:string;select:(id:string)=>void;state:SnakeSession;settings:SnakeSessionSettings;foundation:Foundation}){
 const root=useRef<Group>(null),anchor=useRef<Group>(null),three=useThree();
 useFrame(()=>{
  const object=root.current?.getObjectByName(`snake-part:${selected}`);
  if(object&&anchor.current){const box=new Box3().setFromObject(object);anchor.current.position.copy(box.getCenter(new Vector3()));anchor.current.position.y=box.max.y+.18;}
  Object.assign(window,{__snakeMechanism:{...three,root:root.current,state:{...state.controller,angles:state.shafts},session:state,settings,foundation,selected}});
 });
 return <><color attach="background" args={['#e9e6f2']}/><ambientLight intensity={1.1}/><directionalLight position={[2,7,4]} intensity={2.4} castShadow/><directionalLight position={[-3,3,-4]} intensity={1.2} color="#d1d5ff"/>
 <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.015,0]} receiveShadow><planeGeometry args={[12,8]}/><meshStandardMaterial color="#d3cede" roughness={.85}/></mesh>
 <group ref={root}><Mechanism wires offsets={state.shafts.map(a=>a-90)} selected={selected} select={select}/><group scale={.01} position={[-1.44,0,0]}><Electronics selected={selected} select={select} powered={settings.usb} connected={settings.usb&&settings.phone} uart={settings.uartMode}/><Power selected={selected} select={select} enabled={settings.servoPower}/></group></group>
 <FoundationMotion root={root} active={foundation.active} cursor={foundation.cursor} focusKey={foundation.focusKey}/>
 <group ref={anchor}>{selected&&<Html center style={{pointerEvents:'none',whiteSpace:'normal',width:'max-content',maxWidth:260,textAlign:'center',background:'#292249',color:'white',padding:'8px 12px',borderRadius:8,font:'14px sans-serif'}}>{allParts.find(p=>p.id===selected)?.label}</Html>}</group>
 <OrbitControls makeDefault target={[0,.15,0]} minDistance={.45} maxDistance={9}/></>;
}
function Clock({running,session,settings,onState}:{running:boolean;session:RefObject<SnakeSession>;settings:SnakeSessionSettings;onState:(state:SnakeSession)=>void}){const budget=useRef(0);useFrame((_,delta)=>{if(!running||document.hidden)return;budget.current+=Math.min(delta*1000,100);let changed=false;while(budget.current>=20){session.current=snakeSessionStep(session.current,settings,20);budget.current-=20;changed=true;}if(changed)onState(session.current);});return null;}
function FoundationClock({state:ref,onState}:{state:RefObject<Foundation>;onState:(state:Foundation)=>void}){useFrame((_,delta)=>{const state=ref.current;if(!state.active||!state.playing||document.hidden)return;const cursor=Math.min(state.target,state.cursor+Math.min(100,delta*1000)/900);onState({...state,cursor,playing:cursor<state.target});});return null;}
function Fixture(){
 const [state,setState]=useState(snakeSessionInitial),[settings,setSettings]=useState(snakeSessionDefaults),[selected,select]=useState(''),[running,run]=useState(false),[notice,tell]=useState('Connect logic, servo power and the simulated phone.');
 const [foundation,renderFoundation]=useState<Foundation>({active:false,cursor:0,playing:false,target:1,focusKey:0});
 const foundationRef=useRef(foundation);
 function setFoundation(update:SetStateAction<Foundation>){const next=typeof update==='function'?update(foundationRef.current):update;foundationRef.current=next;renderFoundation(next);}
 const step=snakeFoundationSteps[Math.min(snakeFoundationSteps.length-1,Math.floor(foundation.cursor))];
 useEffect(()=>{if(!foundation.active)return;const name=step.actors[0].name;select(name.startsWith('snake-part:')?name.slice(11):name==='snake-uno-unit'?'snake-uno-pcb':'snake-radio-pcb');},[foundation.active,step.id]);
 const ref=useRef(state);ref.current=state;
 const output=snakeSessionOutputs(state,settings);
 function apply(next:SnakeSessionSettings){setSettings(next);const value=snakeSessionStep(ref.current,next,0);ref.current=value;setState(value);}
 function send(command:SnakeCommand){const next=snakeSessionStep(ref.current,settings,0,command);ref.current=next;setState(next);tell(output.receiving?`Delivered ${command}.`:'No UART character delivered. Check phone connection, UART/Data mode and TXO wiring.');}
 const part=allParts.find(p=>p.id===selected);
 return <main style={{maxWidth:1200,margin:'auto',padding:20,fontFamily:'system-ui',color:'#252244'}}><p>PRIVATE WORKBENCH CANDIDATE · ASSEMBLY & STUDENT UI NOT COMPLETE</p><h1>Android-controlled snake · four links, three joints</h1><div style={{height:500,borderRadius:18,overflow:'hidden'}}><Canvas shadows camera={{position:[2.7,3.5,4.5],fov:38,near:.01,far:40}}><Scene selected={selected} select={select} state={state} settings={settings} foundation={foundation}/><FoundationClock state={foundationRef} onState={setFoundation}/><Clock running={running&&!foundation.active} session={ref} settings={settings} onState={setState}/></Canvas></div>
 <section style={{padding:16,marginTop:16,border:'1px solid #bcb2db',borderRadius:12}}>
 {!foundation.active?<><button disabled={settings.usb||settings.servoPower||state.shafts.some(a=>a!==90)} onClick={()=>{run(false);setFoundation({active:true,cursor:0,playing:false,target:1,focusKey:0});}}>Inspect physical assembly</button><p>Begin with prepared 90° servo shafts and both supplies off. This inspection covers mechanical placement; wiring and centring instructions are separate release work.</p></>:<>
 <h2>{foundation.cursor===snakeFoundationSteps.length?'Foundation placement complete':step.title}</h2><p>{step.why}</p><p><strong>Do:</strong> {step.instruction}</p><p><strong>Check:</strong> {step.check}</p>{step.requiresCentered&&<p>Prepared sample: shafts are already centred at 90°. Do not fit a real horn before centring its servo.</p>}
 <p>Step {Math.min(snakeFoundationSteps.length,Math.floor(foundation.cursor)+1)} of {snakeFoundationSteps.length} · {step.chapter}</p><progress value={foundation.cursor} max={snakeFoundationSteps.length} aria-label="Foundation placement progress"/>
 <div style={{display:'flex',gap:10,flexWrap:'wrap'}}><button disabled={foundation.cursor===snakeFoundationSteps.length} onClick={()=>{const intent=foundation.playing?'pause':'play';setFoundation(current=>({...current,...snakeFoundationPlayback(current,intent)}));}}>{foundation.playing?'Pause placement':'Play placement'}</button><button disabled={foundation.cursor===0} onClick={()=>setFoundation(current=>({...current,cursor:Math.max(0,Math.ceil(current.cursor)-1),playing:false}))}>Undo placement</button><button onClick={()=>setFoundation(current=>({...current,focusKey:current.focusKey+1}))}>Frame current placement</button><button onClick={()=>setFoundation(current=>({...current,active:false,playing:false}))}>Return to fitted reference</button></div>
 <label>Inspect assembly progress<input aria-label="Foundation inspection step" type="range" min={0} max={snakeFoundationSteps.length} step={1} disabled={foundation.playing} value={foundation.cursor} onChange={e=>setFoundation(current=>({...current,cursor:+e.target.value,playing:false}))}/></label><p>Factory leads travel with their servos. Service plugs and wiring remain hidden during this foundation-only inspection.</p>
 </>}
 </section>
 <fieldset disabled={foundation.active} style={{border:0,padding:0}}><div style={{display:'flex',gap:12,flexWrap:'wrap',margin:'16px 0'}}><button onClick={()=>apply({...settings,usb:!settings.usb,phone:settings.usb?false:settings.phone})}>{settings.usb?'Disconnect USB logic':'Connect USB logic'}</button><button onClick={()=>apply({...settings,servoPower:!settings.servoPower})}>{settings.servoPower?'Turn servo supply off':'Turn servo supply on'}</button><button disabled={!settings.usb} onClick={()=>apply({...settings,phone:!settings.phone})}>{settings.phone?'Disconnect simulated phone':'Connect simulated phone'}</button><button onClick={()=>run(!running)}>{running?'Pause motion':'Run motion'}</button>{(['W','L','R','S'] as const).map(command=><button key={command} disabled={!settings.usb||!settings.phone} onClick={()=>send(command)}>{command}</button>)}</div>
 <p role="status">{notice}</p><p>Command {state.controller.mode} · Shaft positions {state.shafts.join('°, ')}° · Targets {state.controller.angles.join('°, ')}°</p><p>Drive enabled: {output.driven.map((value,i)=>`joint ${i+1} ${value?'yes':'no'}`).join(' · ')}</p><p>This supported bench mechanism demonstrates bending, not forward crawling. Disconnected servos retain their inspected pose here; real unpowered joints can be moved by load. Time advances only while visible and running. The simulated shaft rate is illustrative.</p>
 <details><summary>Electrical fault experiments · inspection controls</summary><label><input type="checkbox" checked={settings.uartMode} onChange={e=>apply({...settings,uartMode:e.target.checked})}/>UART/Data mode</label><label><input type="checkbox" checked={settings.uartWire} onChange={e=>apply({...settings,uartWire:e.target.checked})}/>TXO connection</label><label><input type="checkbox" checked={settings.groundReference} onChange={e=>apply({...settings,groundReference:e.target.checked})}/>Common-ground connection</label>{[0,1,2].map(i=><label key={i}><input type="checkbox" checked={settings.signals[i]} onChange={e=>{const signals=[...settings.signals] as SnakeSessionSettings['signals'];signals[i]=e.target.checked;apply({...settings,signals});}}/>Joint {i+1} signal connection</label>)}</details>
 </fieldset>
 <article><h2>{part?.label??'Click a real part'}</h2><p>{part?.what}</p><p>{part?.connection}</p></article><details><summary>Find a part or wire</summary><div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{allParts.map(p=><button key={p.id} disabled={foundation.active} onClick={()=>select(p.id)}>{p.label}</button>)}</div></details></main>;
}
createRoot(document.getElementById('root')!).render(<Fixture/>);
