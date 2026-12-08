import {useRef,useState} from 'react';
import {Canvas,useFrame,useThree,type ThreeEvent} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import {Raycaster,Vector3,type Group,type Object3D} from 'three';
import Hardware from './RoomExhaustHardware';
import Label from './HorizonStudyLabel';
import Lighting from './MimicStudioLighting';
import {roomExhaustHoles,roomExhaustParts} from '../data/room-exhaust';
import {fitMotionPhysicalView} from './motion-fit-physical-view';
import type {PerspectiveCamera} from 'three';
import {roomSurfaceVisible} from './room-surface-visible';
import {trackerPointerEvents} from './tracker-pointer-events';
import {trackerSurfaceAnchor} from './tracker-surface-anchor';
import './horizon-workshop-study.css';
const parts=new Map(roomExhaustParts.map(([id,label,description])=>[id,{id,label,description}]));
type Anchor={object:Object3D;local:Vector3}|null;
function Engine({selected,hit,playing,back,focus,frame}:{selected:string;hit:{current:Anchor};playing:boolean;back:boolean;focus:string;frame:number}){
 const ray=useRef(new Raycaster());
 const s=useThree(),anchor=useRef<Group>(null),angle=useRef(0),view=useRef('');
 useFrame((_,dt)=>{const root=s.scene.getObjectByName('room-exhaust-hardware');if(!root)return;const key=[back,focus,frame,s.size.width,s.size.height].join(':');if(view.current!==key){view.current=key;const target=focus?s.scene.getObjectByName(focus)??root:root,index=Number(focus.split('-').at(-1)),corner=roomExhaustHoles[index],rear=back||focus==='room-fan-motor'||focus.startsWith('room-fan-nut-')||focus.startsWith('room-fan-washer-'),direction=focus.startsWith('room-fan-spacer-')&&corner?new Vector3(Math.sign(corner[0]),Math.sign(corner[1]),.12):new Vector3(rear?-.7:.7,.4,rear?-1:1);const fitted=fitMotionPhysicalView(target,s.camera as PerspectiveCamera,direction);const controls=s.controls as any;if(controls&&fitted){controls.target.copy(fitted.target);controls.update();}}
 if(playing)angle.current=(angle.current-Math.min(dt,.05)*12)%(Math.PI*2);const rotor=s.scene.getObjectByName('room-fan-rotating-group');if(rotor)rotor.rotation.z=angle.current;
 if(anchor.current){const point=hit.current&&hit.current.object.parent?hit.current.object.localToWorld(hit.current.local.clone()):trackerSurfaceAnchor(s.scene.getObjectByName(selected)??root);anchor.current.visible=!!point&&roomSurfaceVisible(root,s.camera,point,ray.current);if(point)anchor.current.position.copy(point);}
 (window as any).__roomExhaust={...s,ready:true,selected,parts,angle:angle.current,playing,back,anchor:anchor.current};
 });
 return <group ref={anchor}><Label anchor={anchor} text={parts.get(selected as any)?.label??''}/></group>;
}
export default function RoomExhaustStudy(){
 const [selected,setSelected]=useState('room-fan-case'),[playing,setPlaying]=useState(false),[back,setBack]=useState(false),[focus,setFocus]=useState(''),[frame,setFrame]=useState(0),hit=useRef<Anchor>(null),part=parts.get(selected as any);
 const choose=(id:string,e?:ThreeEvent<MouseEvent>)=>{hit.current=e?{object:e.object,local:e.object.worldToLocal(e.point.clone())}:null;setSelected(id);};
 return <main className="hws"><span className="hws-kicker">ROOM CONTROLLER · COMPONENT DEVELOPMENT</span><h1>Inside the guarded exhaust fan</h1><p>Inspect the actual stationary frame and curved rotating blades. The full thermostat, room, wiring and assembly lesson are still being built; this component study is not a completed workshop.</p><div className="hws-grid"><section><div className="hws-view-tools"><button onClick={()=>setPlaying(v=>!v)}>{playing?'Pause rotor':'Spin rotor'}</button><button aria-pressed={back} onClick={()=>{setBack(v=>!v);setFocus('');}}>{back?'View front':'View rear'}</button><button onClick={()=>{setFocus(selected);setFrame(n=>n+1);}}>Inspect selected part</button><button onClick={()=>{setFocus('');setFrame(n=>n+1);}}>Whole fan</button></div><div className="hws-canvas" style={{height:520,position:'relative'}}><Canvas events={trackerPointerEvents} shadows camera={{position:[65,38,95],fov:38,near:.1,far:1500}} dpr={[1,1.5]}><color attach="background" args={['#eeedf7']}/><Lighting/><Hardware {...{selected,choose}}/><OrbitControls makeDefault enableDamping={false}/><Engine {...{selected,hit,playing,back,focus,frame}}/></Canvas></div></section><article className="hws-inspection"><h2>{part?.label}</h2><p>{part?.description}</p><p>Choose a part directly on the model. Purple shows the selected physical part; its label follows the surface as you orbit or rotate the blades.</p><div className="hws-view-tools">{roomExhaustParts.map(([id,label])=><button key={id} aria-pressed={id===selected} onClick={()=>choose(id)}>{label}</button>)}</div><p>Nominal 40 × 40 × 10 mm teaching model. A 2 mm prepared wall sits between the rear washers and fan in the completed assembly. Rotation speed is illustrative; this study does not simulate airflow, balance or tightening torque.</p></article></div></main>;
}
