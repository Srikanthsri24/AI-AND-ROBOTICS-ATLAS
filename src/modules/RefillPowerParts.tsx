import {useMemo,useRef,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import type {Group} from 'three';
import Power from './TapPowerParts';
import {refillSupplyClampRelease} from '../data/tank-refill-supply-leads';
import {refillPowerAssembly,refillFoundationSteps} from '../data/tank-refill-assembly';
import {refillPowerPlacement as placement,refillPowerCord} from '../data/tank-refill-power';
export default function RefillPowerParts({selected,choose,withdrawal}:{selected:string;choose:(id:string)=>void;withdrawal:number}){
 const root=useRef<Group>(null),[view,setView]=useState({withdrawal,groundRelease:0,vinRelease:0});
 const cordCurve=useMemo(()=>refillPowerCord(view.withdrawal),[view.withdrawal]);
 useFrame(()=>{const kit=root.current,bench=kit?.parent;if(!kit)return;const active=!!bench?.userData.foundationActive,cursor=bench?.userData.foundationCursor??0,q=refillPowerAssembly(cursor,active),sourceStage=refillFoundationSteps.findIndex(s=>s.power==='source'),showSource=!active||(bench?.userData.foundationActor>=sourceStage&&cursor>=sourceStage);
 const adapter=kit.getObjectByName('refill-power-adapter-assembly'),source=kit.getObjectByName('refill-supply-case'),cord=kit.getObjectByName('refill-supply-cord'),plug=kit.getObjectByName('refill-power-plug-assembly');
 if(adapter)adapter.position.y=placement.adapter[1]+q.adapterLift;
 for(const o of[source,cord])if(o){o.position.y=q.sourceLift;o.visible=showSource;}
 if(plug){plug.position.y=q.sourceLift-q.adapterLift;plug.visible=showSource;}
 Object.assign(kit.userData,{...q,sourceVisible:showSource});
 const next={withdrawal:active?q.barrelWithdrawal:withdrawal,groundRelease:q.groundRelease,vinRelease:q.vinRelease};setView(p=>p.withdrawal===next.withdrawal&&p.groundRelease===next.groundRelease&&p.vinRelease===next.vinRelease?p:next);
 },-.3);
 return <group ref={root} name="refill-power-kit"><Power {...{selected,choose,placement,cordCurve}} withdrawal={view.withdrawal} partPrefix="refill-" clampRelease={{'refill-supply-positive':refillSupplyClampRelease+view.vinRelease,'refill-supply-negative':refillSupplyClampRelease+view.groundRelease}}/></group>;
}
