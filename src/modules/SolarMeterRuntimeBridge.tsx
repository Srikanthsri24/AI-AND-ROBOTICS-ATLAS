import{useRef,type RefObject}from'react';
import{useFrame,useThree}from'@react-three/fiber';
import{solarMeterWires,type SolarWireId}from'../data/solar-meter-wiring';
import{solarRuntimeAdvance,type SolarRuntime,type SolarPhysical,type SolarTarget}from'../data/solar-meter-runtime';
import type{SolarLoad}from'../data/solar-meter';
export default function SolarMeterRuntimeBridge({runtime,physical,target,load,light,onUpdate}:{runtime:RefObject<SolarRuntime>;physical:RefObject<SolarPhysical>;target:SolarTarget;load:SolarLoad;light:number;onUpdate:(s:SolarRuntime,p:SolarPhysical)=>void}){
 const{scene}=useThree(),last=useRef('');
 useFrame((_,dt)=>{if(document.hidden)return;const usb=scene.getObjectByName('solar-usb-connection')?.userData.motion,panel=scene.getObjectByName('solar-panel-cord-and-adapter')?.userData,shade=scene.getObjectByName('solar-meter-physical-bench')?.userData.shade??0,clamps=scene.getObjectByName('solar-ina-board')?.userData.clamps;
 const loose:SolarWireId[]=solarMeterWires(load).filter(w=>{const m=scene.getObjectByName('solar-wire-assembly-'+w.id)?.userData;return!m||m.from!==0||m.to!==0;}).map(w=>w.id);
 physical.current={usb:usb?.powered===true,usbBusy:usb?.busy??true,panelMated:panel?.mated===true,shade,load,light,loose,clampsClosed:clamps?.['VIN+']===0&&clamps?.['VIN-']===0};
 runtime.current=solarRuntimeAdvance(runtime.current,Math.min(dt,.05)*1000,target,physical.current);
 const key=JSON.stringify([runtime.current.programmed,runtime.current.uploading,Math.floor(runtime.current.uploadMs/100),runtime.current.session.controller,Math.round(shade*10),shade===0,shade===1,load,light,physical.current.usb,physical.current.usbBusy,physical.current.panelMated,loose,physical.current.clampsClosed,runtime.current.notice]);if(key!==last.current){last.current=key;onUpdate(runtime.current,physical.current);}
 },.0);return null;
}
