import {createRoot} from 'react-dom/client';
import {useRef,useState,useLayoutEffect} from 'react';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import {Box3,Vector3,type Group,type PerspectiveCamera} from 'three';
import Workbench from '../../src/modules/GreenhouseWorkingWorkbench';
import Panel from '../../src/modules/GreenhouseWorkingPanel';
import Studio from '../../src/modules/SchoolBellStudioLight';
import Label from '../../src/modules/CraneSurfaceLabel';
import {greenhouseWorkbenchParts as parts} from '../../src/modules/greenhouse-workbench-parts';
import {greenhouseWiringPose} from '../../src/data/greenhouse-wiring-workflow';
import {greenhouseWorkingInitial,greenhouseWorkingAdvance,type GreenhouseWorkingInput,type GreenhouseWorkingTrial} from '../../src/data/greenhouse-working-trial';
import {greenhousePhysicalCircuitInput} from '../../src/data/greenhouse-fitted-circuit';
import {greenhouseOperationInitial} from '../../src/data/greenhouse-operation';
import {greenhouseModelProgramInitial,greenhouseLoadModelProgram} from '../../src/data/greenhouse-programming';
import {greenhousePumpCalibrationInitial,greenhousePumpCalibrationStart,greenhousePumpCalibrationAdvance} from '../../src/data/greenhouse-pump-calibration';
import {greenhouseFluidInitial,greenhouseFluidSetReceiver} from '../../src/data/greenhouse-fluid';
import {greenhouseNetworkDefaults} from '../../src/data/greenhouse-network';
import {framePickGuidePoints} from '../../src/modules/pick-rover-guide-view';
import {type FloodAnchor} from '../../src/data/flood-surface';
import {pickRoverVisibleEvents} from '../../src/modules/pick-rover-visible-events';
function prepared(){
 const kit=greenhouseWiringPose(37),circuit=greenhousePhysicalCircuitInput(kit.fittings,{usb:kit.usb,shieldSeated:true,usbOn:true,loadOn:true}),primeInput={...circuit,cupSeated:true,program:'pump-calibration' as const},primed=greenhousePumpCalibrationAdvance(greenhousePumpCalibrationStart(greenhousePumpCalibrationInitial(greenhouseFluidInitial(120,'catch')),'prime',primeInput),primeInput,15500),fluid=greenhouseFluidSetReceiver(primed.fluid,'pot',false),operation={...greenhouseOperationInitial(120),fluid,pumpPoweredMs:primed.poweredMs},loaded=greenhouseLoadModelProgram(greenhouseModelProgramInitial(),operation,{...circuit,loadOn:false,atMs:fluid.clockMs},'greenhouse',{dry:570,wet:300});
 const input:GreenhouseWorkingInput={fittings:kit.fittings,usb:kit.usb,network:kit.network,program:loaded.program,shieldSeated:true,usbOn:true,loadOn:true,host:{address:greenhouseNetworkDefaults.host,mask:greenhouseNetworkDefaults.mask},pageOpen:false,soilAdc:570,temperatureAdc:164};
 return{input,state:greenhouseWorkingInitial(loaded.operation)};
}
function Scene({state,input,running,advance,selected,choose,focus,focusSerial,pumpCutaway}:{pumpCutaway:boolean;state:GreenhouseWorkingTrial;input:GreenhouseWorkingInput;running:boolean;advance:(ms:number)=>void;selected:string;choose:(id:string)=>void;focus:string;focusSerial:number}){
 const r=useThree(),root=useRef<Group>(null),frames=useRef(0),lastFocus=useRef(0),anchor=useRef<FloodAnchor|null>(null);
 useLayoutEffect(()=>{frames.current=0;},[r.size.width,r.size.height]);
 useFrame((_,dt)=>{if(!root.current)return;root.current.updateWorldMatrix(true,true);const model=root.current;
 if(frames.current++<3){const b=new Box3().setFromObject(model,true),points=[];for(const x of[b.min.x,b.max.x])for(const y of[b.min.y,b.max.y])for(const z of[b.min.z,b.max.z])points.push(new Vector3(x,y,z));framePickGuidePoints(r.camera as PerspectiveCamera,r.controls,points,r.size.width,r.size.height,new Vector3(.2,.55,1).normalize());}
 if(focusSerial!==lastFocus.current){lastFocus.current=focusSerial;if(!focus){frames.current=0;anchor.current=null;choose('');}const owner=model.getObjectByName(focus);if(owner){const b=new Box3().setFromObject(owner,true).expandByScalar(.12),points=[];for(const x of[b.min.x,b.max.x])for(const y of[b.min.y,b.max.y])for(const z of[b.min.z,b.max.z])points.push(new Vector3(x,y,z));framePickGuidePoints(r.camera as PerspectiveCamera,r.controls,points,r.size.width,r.size.height,new Vector3(.6,.7,1).normalize());frames.current=100;anchor.current=null;choose(focus);}}
 Object.assign(window,{__greenhouseWorkingPreview:{...r,root:model,state,input,running,selected,advance,anchor:anchor.current}});
 if(running)advance(Math.min(dt,.05)*1000);
 },-2);
 return <><Studio/><color attach="background" args={['#f3f0fa']}/><ambientLight intensity={1}/><directionalLight position={[3,6,4]} intensity={2.5}/><group ref={root}><Workbench {...{state,input,selected,choose,pumpCutaway}} onSurfacePick={value=>{anchor.current=value;}}/></group><Label {...{selected,anchor}} targetRadius={.0015} name={parts.find(p=>p.id===selected)?.label??''}/><OrbitControls makeDefault minDistance={.025} maxDistance={20}/></>;
}
function Fixture(){
 const[initial]=useState(prepared),[state,setState]=useState(initial.state),[input,setInput]=useState(initial.input),[running,run]=useState(false),[pumpCutaway,setPumpCutaway]=useState(false),[selected,choose]=useState(''),[focus,setFocus]=useState(''),[focusSerial,setFocusSerial]=useState(0),latest=useRef(input);latest.current=input;
 const advance=(ms:number)=>setState(s=>greenhouseWorkingAdvance(s,latest.current,ms)),change=(patch:Partial<GreenhouseWorkingInput>)=>{const next={...latest.current,...patch};latest.current=next;setInput(next);setState(s=>greenhouseWorkingAdvance(s,next,0));};
 return <main style={{maxWidth:1450,margin:'auto',padding:20,fontFamily:'system-ui',color:'#564164'}}><p>Private prepared working preview · example measured references · line primed through the fluid kernel. This does not earn the complete guided build.</p><Panel {...{state,input,running}} part={parts.find(p=>p.id===selected)} onRunToggle={()=>run(!running)} onUsbToggle={()=>change({usbOn:!input.usbOn})} onLoadToggle={()=>change({loadOn:!input.loadOn})} onPageToggle={()=>change({pageOpen:!input.pageOpen})} onHostChange={patch=>change({host:{...input.host,...patch}})} onSensorChange={patch=>change(patch)} onNetworkChange={(end,connected)=>change({network:{...input.network,[end]:connected?1:0}})} inspectionCutaway={pumpCutaway} onFocusPart={id=>{setPumpCutaway(id==='greenhouse-pump-rotor');run(false);setFocus(id);setFocusSerial(v=>v+1);}} workbench={<Canvas events={pickRoverVisibleEvents} camera={{fov:40,near:.001,far:100}}><Scene {...{state,input,running,advance,selected,choose,focus,focusSerial,pumpCutaway}}/></Canvas>}/></main>;
}
createRoot(document.getElementById('root')!).render(<Fixture/>);
