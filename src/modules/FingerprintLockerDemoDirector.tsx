import {useRef,type RefObject} from 'react';
import {useFrame} from '@react-three/fiber';
import {lockerDemoAdvance,lockerDemoInstruction,type LockerDemoState} from '../data/fingerprint-locker-demo';
import type {LockerRuntime} from '../data/fingerprint-locker-runtime';
import type {LockerLive,LockerPhysicalPose} from './FingerprintLockerRuntimeBridge';
/** Advances only after the same runtime and actual physical model reach each event. */
export default function FingerprintLockerDemoDirector({state,runtime,physical,actual,doorTarget,paused,onPhase}:{state:RefObject<LockerDemoState>;runtime:RefObject<LockerRuntime>;physical:RefObject<LockerLive|null>;actual:RefObject<LockerPhysicalPose>;doorTarget:RefObject<0|105>;paused:boolean;onPhase:(s:LockerDemoState)=>void}){
 const last=useRef('idle');useFrame((_,dt)=>{if(document.hidden)return;const p=physical.current,c=runtime.current.controller;state.current=lockerDemoAdvance(state.current,{usb:p?.usb??false,usbBusy:p?.usbBusy??true,ready:c?.ready??false,waitingForRemoval:c?.waitingForRemoval??false,released:c?.released??false,...actual.current},Math.min(dt*1000,50),paused);if(state.current.phase!==last.current){last.current=state.current.phase;doorTarget.current=lockerDemoInstruction(last.current as LockerDemoState['phase']).door;onPhase({...state.current});}},-.045);return null;
}
