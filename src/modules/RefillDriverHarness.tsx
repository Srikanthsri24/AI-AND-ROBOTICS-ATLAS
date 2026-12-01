import {useLayoutEffect,useRef,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import type {Group} from 'three';
import Plug from './RefillDriverPlug';
import Signal from './RefillDriverSignal';
import SupplyLeads from './RefillSupplyLeads';
import {refillSignalPlacement,refillPowerAssembly} from '../data/tank-refill-assembly';
/** The intact three-wire harness has independently staged free contacts.
 * Its keyed plug and supply contacts stay unseated during the D9 step. */
export default function RefillDriverHarness({selected,choose,seated}:{selected:string;choose:(id:string)=>void;seated:boolean}){
 const manual=useRef(seated?1:0),root=useRef<Group>(null),[view,setView]=useState({phase:seated?1:0,lift:0,withdrawal:0,groundWithdrawal:0,vinWithdrawal:0});
 useFrame((_,dt)=>{const step=Math.min(dt,.05)/.8,target=seated?1:0;manual.current=target>manual.current?Math.min(target,manual.current+step):Math.max(target,manual.current-step);const bench=root.current?.parent,active=!!bench?.userData.foundationActive,power=refillPowerAssembly(bench?.userData.foundationCursor??0,active),next=active?{phase:power.phase,lift:refillSignalPlacement(bench?.userData.foundationCursor??0),withdrawal:power.groundWithdrawal,groundWithdrawal:power.groundWithdrawal,vinWithdrawal:power.vinWithdrawal}:{phase:manual.current,lift:0,withdrawal:0,groundWithdrawal:0,vinWithdrawal:0};setView(p=>p.phase===next.phase&&p.lift===next.lift&&p.withdrawal===next.withdrawal&&p.vinWithdrawal===next.vinWithdrawal?p:next);},-.35);
 useLayoutEffect(()=>{if(root.current)Object.assign(root.current.userData,{phase:view.phase,signalLift:view.lift,powerWithdrawal:view.withdrawal,groundWithdrawal:view.groundWithdrawal,vinWithdrawal:view.vinWithdrawal});},[view]);
 return <group ref={root} name="refill-driver-harness"><Plug {...{selected,choose,phase:view.phase}}/><Signal {...{selected,choose,phase:view.phase,lift:view.lift}}/><SupplyLeads {...{selected,choose,phase:view.phase}} withdrawals={{ground:view.groundWithdrawal,vin:view.vinWithdrawal}}/></group>;
}
