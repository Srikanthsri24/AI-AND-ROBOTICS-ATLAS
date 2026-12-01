import {useState,useRef,type RefObject} from 'react';
import {createRoot} from 'react-dom/client';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {OrbitControls,Html} from '@react-three/drei';
import {Box3,Vector3,type Group} from 'three';
import Mechanism,{snakeMechanicalParts} from '../../src/modules/AndroidSnakeMechanism';
import {snakeControllerInitial,snakeControllerLoop} from '../../src/data/android-snake-controller';
import {snakeLogicWireParts} from '../../src/modules/AndroidSnakeLogicWires';
import Electronics,{snakeElectronicsParts} from '../../src/modules/AndroidSnakeElectronics';
import {snakeHarnessParts} from '../../src/modules/AndroidSnakeHarness';
import type {SnakeCommand} from '../../src/data/android-snake';
const allParts=[...snakeMechanicalParts,...snakeHarnessParts,...snakeElectronicsParts,...snakeLogicWireParts];
function Scene({selected,select,state}:{selected:string;select:(id:string)=>void;state:ReturnType<typeof snakeControllerInitial>}){
 const root=useRef<Group>(null),anchor=useRef<Group>(null),three=useThree();
 useFrame(()=>{
  const object=root.current?.getObjectByName(`snake-part:${selected}`);
  if(object&&anchor.current){const box=new Box3().setFromObject(object);anchor.current.position.copy(box.getCenter(new Vector3()));anchor.current.position.y=box.max.y+.18;}
  Object.assign(window,{__snakeMechanism:{...three,root:root.current,state,selected}});
 });
 return <><color attach="background" args={['#e9e6f2']}/><ambientLight intensity={1.1}/><directionalLight position={[2,7,4]} intensity={2.4} castShadow/><directionalLight position={[-3,3,-4]} intensity={1.2} color="#d1d5ff"/>
 <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.015,0]} receiveShadow><planeGeometry args={[12,8]}/><meshStandardMaterial color="#d3cede" roughness={.85}/></mesh>
 <group ref={root}><Mechanism wires offsets={state.angles.map(a=>a-90)} selected={selected} select={select}/><group scale={.01} position={[-1.44,0,0]}><Electronics selected={selected} select={select}/></group></group>
 <group ref={anchor}>{selected&&<Html center style={{pointerEvents:'none',whiteSpace:'nowrap',background:'#292249',color:'white',padding:'8px 12px',borderRadius:8,font:'14px sans-serif'}}>{allParts.find(p=>p.id===selected)?.label}</Html>}</group>
 <OrbitControls makeDefault target={[0,.15,0]} minDistance={2} maxDistance={9}/></>;
}
function Clock({running,now,state,onState}:{running:boolean;now:RefObject<number>;state:RefObject<ReturnType<typeof snakeControllerInitial>>;onState:(state:ReturnType<typeof snakeControllerInitial>)=>void}){const budget=useRef(0);useFrame((_,delta)=>{if(!running)return;budget.current+=Math.min(delta*1000,100);let changed=false;while(budget.current>=20){now.current=(now.current+20)>>>0;state.current=snakeControllerLoop(state.current,now.current);budget.current-=20;changed=true;}if(changed)onState(state.current);});return null;}
function Fixture(){
 const [state,setState]=useState(snakeControllerInitial),[selected,select]=useState(''),[running,run]=useState(false);
 const now=useRef(0),ref=useRef(state);ref.current=state;
 function send(command:SnakeCommand){const next=snakeControllerLoop(ref.current,now.current,command);ref.current=next;setState(next);}

 const part=allParts.find(p=>p.id===selected);
 return <main style={{maxWidth:1200,margin:'auto',padding:20,fontFamily:'system-ui',color:'#252244'}}><p>PRIVATE MECHANISM CANDIDATE · WIRING & ASSEMBLY NOT COMPLETE</p><h1>Android-controlled snake · four links, three joints</h1><div style={{height:500,borderRadius:18,overflow:'hidden'}}><Canvas shadows camera={{position:[2.7,3.5,4.5],fov:38,near:.01,far:40}}><Scene selected={selected} select={select} state={state}/><Clock running={running} now={now} state={ref} onState={setState}/></Canvas></div>
 <div style={{display:'flex',gap:12,flexWrap:'wrap',margin:'16px 0'}}><button onClick={()=>run(!running)}>{running?'Pause motion':'Run motion'}</button>{(['W','L','R','S'] as const).map(command=><button key={command} onClick={()=>send(command)}>{command}</button>)}</div><p>Command {state.mode} · Servo shafts {state.angles.join('°, ')}°</p><p>This supported bench mechanism demonstrates joint motion; it does not claim forward crawling.</p>
 <article><h2>{part?.label??'Click a real part'}</h2><p>{part?.what}</p><p>{part?.connection}</p></article><details><summary>Find the mechanical parts</summary><div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{allParts.map(p=><button key={p.id} onClick={()=>select(p.id)}>{p.label}</button>)}</div></details></main>;
}
createRoot(document.getElementById('root')!).render(<Fixture/>);
