import {useLayoutEffect,useRef} from 'react';
import type {Group,Mesh,TubeGeometry} from 'three';
import {motionBatterySpring,motionSourceBench} from '../data/motion-source-preparation';
import {rewriteCubeSatTube} from './cubesat-tube-motion';
import Battery from './PickRoverBattery';
import Supply from './PickRoverServoSupply';
import Usb from './PickRoverUsb';
import WheelLeads from './MotionPickWheelFeed';
import {motionSources} from '../data/motion-pick-sources';
import Scope from './MotionPickPartScope';

/** Three independently switched supplies. USB contact withdrawal is physical;
 * wheel/servo power leads are fitted by the separate wiring assembly. */
export default function MotionPickSources({selected='',choose=()=>{},wheelOn=false,servoOn=false,usbOn=false,onWheelToggle,onServoToggle,onUsbToggle,usbWithdrawal=0,unoUsbWithdrawal=usbWithdrawal,bankUsbWithdrawal=usbWithdrawal,preparation=false,preparedWheelLeads=preparation}:{selected?:string;choose?:(id:string)=>void;wheelOn?:boolean;servoOn?:boolean;usbOn?:boolean;onWheelToggle?:()=>void;onServoToggle?:()=>void;onUsbToggle?:()=>void;usbWithdrawal?:number;unoUsbWithdrawal?:number;bankUsbWithdrawal?:number;preparation?:boolean;preparedWheelLeads?:boolean}){
 const root=useRef<Group>(null);useLayoutEffect(()=>{for(let i=0;i<4;i++){const mesh=root.current?.getObjectByName('motion-aa-spring-'+i) as Mesh<TubeGeometry>|undefined;if(!mesh)throw Error('Missing motion AA spring');rewriteCubeSatTube(mesh.geometry,motionBatterySpring(i).curve);}root.current?.traverse(o=>{if((o as Mesh).isMesh&&!('text'in o)){o.castShadow=true;o.receiveShadow=true;}});if(preparation)root.current?.traverse(o=>{if(o.userData.partId?.includes('-mount-'))o.visible=false;});},[]);
 const original=selected.replace(/^motion-/,'pick-'),select=(id:string)=>choose(id.replace(/^pick-/,'motion-'));
 return <group ref={root} name="motion-rover-sources" userData={{units:'mm',servoVoltage:5}}>
  <group name="motion-wheel-source-unit" position={preparation?[...motionSourceBench.wheel]:[0,0,0]}><Scope from="pick-" to="motion-"><Battery selected={original} choose={select} on={wheelOn} onToggle={onWheelToggle}>{preparedWheelLeads&&<group position={motionSources.wheel.at.map(v=>-v) as [number,number,number]}><WheelLeads selected={selected} choose={choose} prepared/></group>}</Battery></Scope></group>
  <group name="motion-servo-source-unit" position={preparation?[...motionSourceBench.servo]:[0,0,0]}><Scope from="pick-" to="motion-"><Supply selected={original} choose={select} on={servoOn} onToggle={onServoToggle} voltage={5}/></Scope></group>
  {/* Preserve the USB component's internal object names: its retained cable
      deformation adapter resolves those names after contact withdrawal. */}
  <group name="motion-usb-source-unit" position={preparation?[...motionSourceBench.usb]:[0,0,0]}><Scope from="pick-" to="motion-" names={false}><Usb selected={original} choose={select} on={usbOn} onToggle={onUsbToggle} unoWithdrawal={unoUsbWithdrawal} bankWithdrawal={bankUsbWithdrawal}/></Scope></group>
 </group>;
}
