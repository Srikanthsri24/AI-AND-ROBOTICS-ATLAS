import {snakeMechanism} from '../data/android-snake-mechanism';
import {useRef,memo} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {OrbitControls,Html} from '@react-three/drei';
import {Box3,Vector3,type Group} from 'three';
import ConnectorFocus,{type SnakeConnectorFocus} from './AndroidSnakeConnectorFocus';
import FoundationMotion from './AndroidSnakeFoundationMotion';
import Mechanism,{snakeMechanicalParts} from './AndroidSnakeMechanism';
import type {SnakeSession,SnakeSessionSettings} from '../data/android-snake-session';
import WiringFocus from './AndroidSnakeWiringFocus';
import {snakeWiringSteps,type SnakeWiringView} from '../data/android-snake-wiring-assembly';
import {snakeWireSpec} from '../data/android-snake-wiring';
import type {SnakeWireState} from '../data/android-snake-wiring';
import type {SnakeHarnessInsertion} from '../data/android-snake-harness';
import {snakeLogicWireParts} from './AndroidSnakeLogicWires';
import Power,{snakePowerParts} from './AndroidSnakePower';
import Electronics,{snakeElectronicsParts} from './AndroidSnakeElectronics';
import {snakeHarnessParts} from './AndroidSnakeHarness';
import Usb from './AndroidSnakeUsbParts';
import Phone from './AndroidSnakePhone';
import {snakePhoneParts} from '../data/android-snake-phone';
import type {SnakeCommand} from '../data/android-snake';
import View,{type SnakeViewRequest} from './AndroidSnakeView';
import {snakeUsbParts} from '../data/android-snake-usb';
const StableElectronics=memo(Electronics),StablePower=memo(Power);
export const snakeWorkbenchParts=[...snakeMechanicalParts,...snakeHarnessParts,...snakeElectronicsParts,...snakeLogicWireParts,...snakePowerParts,...snakeUsbParts,...snakePhoneParts];
export type SnakeFoundationView={active:boolean;cursor:number;playing:boolean;target:number;focusKey:number;placementLimit?:number;wiringVisible?:boolean;cameraEnabled?:boolean;auxiliaryVisible?:boolean;phoneVisible?:boolean};
export default function AndroidSnakeWorkbenchScene({selected,select,state,settings,foundation,harnessMotion,connectorFocus,usbRequested=false,onUsbPowerChange=()=>{},onUsbBusyChange,viewRequest,onPhoneToggle=()=>{},onPhoneCommand=()=>{},wireState,wiringView,coupledOffsets,shaftAngles,computerRows}:{selected:string;select:(id:string)=>void;state:SnakeSession;settings:SnakeSessionSettings;foundation:SnakeFoundationView;harnessMotion?:readonly SnakeHarnessInsertion[];connectorFocus?:SnakeConnectorFocus;usbRequested?:boolean;onUsbPowerChange?:(powered:boolean)=>void;onUsbBusyChange?:(busy:boolean)=>void;viewRequest?:SnakeViewRequest;onPhoneToggle?:()=>void;onPhoneCommand?:(code:SnakeCommand)=>void;wireState?:SnakeWireState;wiringView?:SnakeWiringView;coupledOffsets?:readonly number[];shaftAngles?:readonly number[];computerRows?:readonly string[]}){
 const root=useRef<Group>(null),anchor=useRef<Group>(null),three=useThree();
 useFrame(()=>{
  const step=wiringView?.active?snakeWiringSteps[Math.min(snakeWiringSteps.length-1,Math.floor(wiringView.cursor))]:null;
  const actor=step?.selected===selected?(step.kind==='harness'?`snake-${step.field==='servoWithdrawal'?'servo':'bench'}-plug-mover-${step.joint}`:step.field==='clampRelease'?'snake-clamp-screw-'+snakeWireSpec(step.wire).clamp:`snake-wire:${step.wire}:${step.field==='fromWithdrawal'?'from':'to'}`):`snake-part:${selected}`;
  const object=root.current?.getObjectByName(actor);
  if(object&&anchor.current){const box=new Box3().setFromObject(object);anchor.current.position.copy(box.getCenter(new Vector3()));anchor.current.position.y=box.max.y+.18;}
  Object.assign(window,{__snakeMechanism:{...three,root:root.current,state:{...state.controller,angles:state.shafts},session:state,settings,foundation,harnessMotion,wireState,wiringView,selected}});
 });
 return <><color attach="background" args={['#e9e6f2']}/><ambientLight intensity={1.1}/><directionalLight position={[2,7,4]} intensity={2.4} castShadow/><directionalLight position={[-3,3,-4]} intensity={1.2} color="#d1d5ff"/>
 <mesh rotation={[-Math.PI/2,0,0]} position={[0,snakeMechanism.benchFloor*.01,0]} receiveShadow><planeGeometry args={[12,8]}/><meshStandardMaterial color="#d3cede" roughness={.85}/></mesh>
 <group ref={root}><Mechanism harnessMotion={harnessMotion} wires shaftAngles={shaftAngles} offsets={coupledOffsets??state.shafts.map(a=>a-90)} selected={selected} select={select}/><group scale={.01} position={[-1.44,0,0]}><StableElectronics wireState={wireState} harnessMotion={harnessMotion} selected={selected} select={select} powered={settings.usb} connected={settings.usb&&settings.phone} uart={settings.uartMode}/><StablePower wireState={wireState} selected={selected} select={select} enabled={settings.servoPower}/>{(!foundation.active||foundation.auxiliaryVisible)&&<Usb requested={usbRequested} selected={selected} choose={select} onPowerChange={onUsbPowerChange} onBusyChange={onUsbBusyChange} rows={computerRows??[`Command: ${state.controller.mode}`,`Simulated angles: ${state.shafts.join(', ')} deg`,'Not sketch serial output']}/>}{(!foundation.active||foundation.phoneVisible)&&<Phone selected={selected} select={select} settings={settings} onConnectToggle={onPhoneToggle} onCommand={onPhoneCommand}/>}</group></group>
 <FoundationMotion root={root} active={foundation.active} cursor={foundation.cursor} focusKey={foundation.focusKey} placementLimit={foundation.placementLimit} wiringVisible={foundation.wiringVisible} cameraEnabled={foundation.cameraEnabled}/>
 <WiringFocus root={root} state={wiringView}/>
 <View root={root} request={viewRequest} disabled={foundation.active&&foundation.cameraEnabled!==false||!!wiringView?.active}/>
 <ConnectorFocus root={root} request={connectorFocus} disabled={foundation.active&&foundation.cameraEnabled!==false||!!wiringView?.active}/>
 <group ref={anchor}>{selected&&<Html center calculatePosition={(object,camera,size)=>{const p=new Vector3().setFromMatrixPosition(object.matrixWorld).project(camera);const halfWidth=Math.min(142,(size.width-24)/2);return [Math.max(halfWidth+8,Math.min(size.width-halfWidth-8,(p.x*.5+.5)*size.width)),Math.max(28,Math.min(size.height-28,(-p.y*.5+.5)*size.height))];}} style={{pointerEvents:'none',whiteSpace:'normal',width:240,maxWidth:'calc(100vw - 64px)',textAlign:'center',background:'#292249',color:'white',padding:'8px 12px',borderRadius:8,font:'14px sans-serif'}}>{snakeWorkbenchParts.find(p=>p.id===selected)?.label}</Html>}</group>
 <OrbitControls makeDefault target={[0,.15,0]} minDistance={.45} maxDistance={9}/></>;
}
