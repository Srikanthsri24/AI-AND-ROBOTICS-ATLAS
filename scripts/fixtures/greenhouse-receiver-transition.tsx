import {createRoot} from 'react-dom/client';
import {useRef,useState} from 'react';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import {Box3,Vector3,type Group,type PerspectiveCamera} from 'three';
import Workbench from '../../src/modules/GreenhouseWorkingWorkbench';
import Panel from '../../src/modules/GreenhouseReceiverPanel';
import Studio from '../../src/modules/SchoolBellStudioLight';
import {greenhouseWiringPose} from '../../src/data/greenhouse-wiring-workflow';
import {greenhouseWorkingInitial,type GreenhouseWorkingInput} from '../../src/data/greenhouse-working-trial';
import {greenhouseOperationInitial} from '../../src/data/greenhouse-operation';
import {greenhouseModelProgramInitial} from '../../src/data/greenhouse-programming';
import {greenhouseFluidInitial,greenhouseFluidAdvance} from '../../src/data/greenhouse-fluid';
import {greenhouseReceiverAnimate,type GreenhouseReceiverTransition} from '../../src/data/greenhouse-receiver-transition';
import {greenhouseReceiverPose} from '../../src/data/greenhouse-receiver-fitting';
import {greenhouseProbePose} from '../../src/data/greenhouse-probe-fitting';
import {framePickGuidePoints} from '../../src/modules/pick-rover-guide-view';
import {pickRoverVisibleEvents} from '../../src/modules/pick-rover-visible-events';
function prepared(){const kit=greenhouseWiringPose(37);kit.fittings.soil.plug=0;const fluid=greenhouseFluidAdvance(greenhouseFluidAdvance(greenhouseFluidInitial(120),{powered:true},15000),{powered:false},500);const input:GreenhouseWorkingInput={fittings:kit.fittings,usb:kit.usb,network:kit.network,program:greenhouseModelProgramInitial(),shieldSeated:true,usbOn:false,loadOn:false,host:{address:'192.168.4.10',mask:'255.255.255.0'},pageOpen:false,soilAdc:570,temperatureAdc:153};return{state:{receiverCursor:0,probeCursor:0,fluid},input};}
function Scene({state,input,selected,choose,playing,advance,focusSerial,kind}:{state:GreenhouseReceiverTransition;input:GreenhouseWorkingInput;selected:string;choose:(id:string)=>void;playing:boolean;advance:(ms:number)=>void;focusSerial:number;kind:'receiver'|'probe'}){
 const r=useThree(),root=useRef<Group>(null),frames=useRef(0),lastFocus=useRef(0),focused=useRef('');useFrame((_,dt)=>{if(!root.current)return;root.current.updateWorldMatrix(true,true);let target=(root.current.getObjectByName(focused.current)||root.current) as Group;
 if(lastFocus.current!==focusSerial){lastFocus.current=focusSerial;const id=kind==='probe'?'greenhouse-soil-pcb':state.receiverCursor<6?'greenhouse-catch-cup':'greenhouse-plant-pot',owner=root.current.getObjectByName(id);if(owner){target=owner as Group;focused.current=id;choose(id);frames.current=0;}}
 if(frames.current++<2){const b=new Box3().setFromObject(target,true),points=[];for(const x of[b.min.x,b.max.x])for(const y of[b.min.y,b.max.y])for(const z of[b.min.z,b.max.z])points.push(new Vector3(x,y,z));framePickGuidePoints(r.camera as PerspectiveCamera,r.controls,points,r.size.width,r.size.height,new Vector3(.2,.55,1).normalize());}
 Object.assign(window,{__greenhouseReceiverTransition:{...r,root:root.current,state,input,playing,selected}});if(playing)advance(Math.min(dt,.05)*1000);
 },-2);
 return <><Studio/><color attach="background" args={['#f3f0fa']}/><ambientLight intensity={1}/><directionalLight position={[3,6,4]} intensity={2.5}/><group ref={root}><Workbench state={greenhouseWorkingInitial({...greenhouseOperationInitial(120),fluid:state.fluid})} {...{input,selected,choose}} receiverPose={greenhouseReceiverPose(state.receiverCursor)} probePose={greenhouseProbePose(state.probeCursor)} opening={1}/></group><OrbitControls makeDefault minDistance={.025} maxDistance={20}/></>;
}
function Fixture(){const[initial]=useState(prepared),[state,setState]=useState<GreenhouseReceiverTransition>(initial.state),[kind,setKind]=useState<'receiver'|'probe'>('receiver'),[target,setTarget]=useState(0),[playing,setPlaying]=useState(false),[direction,setDirection]=useState<1|-1>(1),[selected,choose]=useState(''),[focusSerial,focus]=useState(0),[continued,continueLesson]=useState(false),input=initial.input,isolation={usbOn:input.usbOn,loadOn:input.loadOn,soilPlug:input.fittings.soil.plug,serviceOpening:1};
 const advance=(ms:number)=>setState(s=>{const next=greenhouseReceiverAnimate(s,isolation,kind,target,ms),cursor=kind==='receiver'?next.receiverCursor:next.probeCursor;if(cursor===target||next===s)setPlaying(false);return next;});
 return <main style={{maxWidth:1450,margin:'auto',padding:20,fontFamily:'system-ui'}}><p>Private prepared receiver preview · both sources OFF · probe cable disconnected · priming water retained. Full installation is not earned by this prepared scene.</p><Panel {...{state,kind,playing,direction}} input={isolation} onAnimate={to=>{setDirection(to<(kind==='receiver'?state.receiverCursor:state.probeCursor)?-1:1);setTarget(to);setPlaying(true);}} onPause={()=>setPlaying(false)} onKind={setKind} onFocus={()=>focus(n=>n+1)} onContinue={()=>continueLesson(true)} workbench={<Canvas events={pickRoverVisibleEvents} camera={{fov:40,near:.001,far:100}}><Scene {...{state,input,selected,choose,playing,advance,focusSerial,kind}}/></Canvas>}/>{continued&&<p role="status">Receiver and probe seated. Review the wiring and reconnect the probe with both sources OFF before program loading.</p>}</main>;
}
createRoot(document.getElementById('root')!).render(<Fixture/>);
