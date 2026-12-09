import{useRef}from'react';import{useFrame}from'@react-three/fiber';import type{Group}from'three';
import{blePadObservedHarness}from'./ble-pad-contact';import{blePadObservedUsb}from'./ble-pad-usb-contact';
import{blePadRuntimeInitial,blePadRuntimeLoop}from'../data/ble-pad-runtime';
import{blePadProgramInitial,blePadProgramStart,blePadProgramTick,blePadGameInitial,blePadGameTick}from'../data/ble-pad-program';
export const blePadSessionInitial=(preloaded=false)=>({runtime:blePadRuntimeInitial(),program:preloaded?{...blePadProgramInitial(),loaded:true,message:'Supplied Arduino C++ sketch preloaded for this finished demonstration.'}:blePadProgramInitial(),game:blePadGameInitial(),dataPath:false});
export type BlePadSession=ReturnType<typeof blePadSessionInitial>;
export default function BlePadRuntimeMonitor({root,source,link,uploadRequest,onChange,preloaded=false}:{preloaded?:boolean;root:{current:Group|null};source:boolean;link:boolean;uploadRequest:number;onChange:(s:BlePadSession)=>void}){
 const state=useRef(blePadSessionInitial(preloaded)),lastUpload=useRef(0),ms=useRef(0),remainder=useRef(0),publish=useRef(0);
 useFrame((_,dt)=>{if(!root.current)return;const elapsed=Math.min(dt*1000,50),usb=blePadObservedUsb(root.current),wires=blePadObservedHarness(root.current),powered=source&&usb.powerPath;let s=state.current;
 if(lastUpload.current!==uploadRequest){lastUpload.current=uploadRequest;s={...s,program:blePadProgramStart(powered,usb.dataPath)};}
 const program=blePadProgramTick(s.program,powered,usb.dataPath,elapsed);let runtime=s.runtime,game=s.game;remainder.current+=elapsed;
 while(remainder.current>=5){remainder.current-=5;ms.current=(ms.current+5)>>>0;runtime=blePadRuntimeLoop(runtime,{leads:wires.leads,switches:wires.switches,powered,programLoaded:program.loaded,hostConnected:link},ms.current);game=blePadGameTick(game,runtime.hat,runtime.buttons,5);}
 s={runtime,program,game,dataPath:usb.dataPath};state.current=s;(window as any).__blePadRuntime=s;publish.current+=elapsed;if(publish.current>=80){publish.current=0;onChange(s);}
 },0);return null;
}
