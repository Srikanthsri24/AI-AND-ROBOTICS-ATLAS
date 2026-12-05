import {useRef,type RefObject} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {lockerRuntimeAdvance,lockerRuntimeOutput,type LockerRuntime,type LockerRuntimePhysical,type LockerSample} from '../data/fingerprint-locker-runtime';
import {lockerWires,lockerCircuit,type LockerWireMotions,type LockerWireId} from '../data/fingerprint-locker-wiring';
import {lockerContactClosed} from '../data/fingerprint-locker-mechanics';
import {lockerServoStep,lockerDoorStep} from '../data/fingerprint-locker-motion';
export type LockerLive=LockerRuntimePhysical&{door:number;servo:number;contactClosed:boolean;circuit:ReturnType<typeof lockerCircuit>};
export type LockerPhysicalPose={door:number;servo:number};
export default function FingerprintLockerRuntimeBridge({runtime,physical,actual,doorTarget,sample,sourceOn,paused,onUpdate,enabled=true,priority=-.08}:{enabled?:boolean;priority?:number;runtime:RefObject<LockerRuntime>;physical:RefObject<LockerLive|null>;actual:RefObject<LockerPhysicalPose>;doorTarget:RefObject<0|105>;sample:LockerSample;sourceOn:boolean;paused:boolean;onUpdate:(s:LockerRuntime,pose:LockerPhysicalPose,p:LockerLive)=>void}){
 const{scene}=useThree(),last=useRef('');
 useFrame((_,dt)=>{if(document.hidden)return;if(!enabled){physical.current=null;return;}const ms=Math.min(dt,.05)*1000,usb=scene.getObjectByName('locker-usb-connection')?.userData.motion,motions:LockerWireMotions={},present:LockerWireId[]=[];let wiresBusy=false;
  for(const w of lockerWires){const m=scene.getObjectByName('locker-wire-assembly-'+w.id)?.userData;if(m&&Number.isFinite(m.from)&&Number.isFinite(m.to)){present.push(w.id);motions[w.id]={from:m.from,to:m.to};wiresBusy ||= m.busy===true;}}
  const read=():LockerLive=>{const pose=actual.current,contactClosed=lockerContactClosed(pose.door),circuit=lockerCircuit({usb:usb?.powered===true,supply:sourceOn,doorClosed:contactClosed,motions,present});return{usb:usb?.powered===true,usbBusy:usb?.busy??true,wiresBusy,readerLink:circuit.readerReady,doorLow:circuit.doorLow,servoControllable:circuit.servoControllable,servoSourceOn:sourceOn,door:pose.door,servo:pose.servo,contactClosed,circuit};};
  let p=read();const command=lockerRuntimeOutput(runtime.current,p,sample);
  if(!paused){const servo=lockerServoStep(actual.current.door,actual.current.servo,command.commandAngle,ms,command.mayDrive),door=lockerDoorStep(actual.current.door,doorTarget.current,servo,ms);actual.current={door,servo};p=read();}
  physical.current=p;if(!paused||!p.usb)runtime.current=lockerRuntimeAdvance(runtime.current,p,paused?0:ms,sample);
  const s=runtime.current,key=JSON.stringify([Math.floor(performance.now()/100),s.phase,Math.round(s.progressMs/100),s.programmed,s.enrolled,s.notice,s.controller?.ready,s.controller?.angle,s.controller?.released,s.controller?.waitingForRemoval,s.controller?.lines,p.usb,p.usbBusy,p.wiresBusy,p.readerLink,p.doorLow,p.servoControllable,p.servoSourceOn,sample,paused]);
  if(key!==last.current){last.current=key;onUpdate(s,{...actual.current},p);}
 },priority);return null;
}
