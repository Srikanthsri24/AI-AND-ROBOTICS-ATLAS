import {memo,useMemo} from 'react';
import TerminalLabels from './BleArmTerminalLabels';
import UsbParts from './RoverArmUsbParts';
import {bleArmUsbCurve,bleArmUsbPose,type BleArmUsbFit} from '../data/ble-arm-usb';
export default memo(function BleArmUsbHardware({fit,host,selected,choose}:{fit:BleArmUsbFit;host:boolean;selected:string;choose:(id:string)=>void}){
 const cableCurve=useMemo(()=>bleArmUsbCurve(fit),[fit[0],fit[1]]);
 return <group name="ble-arm-usb-complete"><group name="ble-arm-host-support" userData={{partId:'ble-arm-host-support'}} onClick={e=>{e.stopPropagation();choose('ble-arm-host-support');}}><mesh position={[-285,-6,-150]} receiveShadow castShadow><boxGeometry args={[156,12,106]}/><meshStandardMaterial color={selected==='ble-arm-host-support'?'#c4a2ff':'#716780'} roughness={.8}/></mesh></group><UsbParts selected={selected} select={choose} unoWithdrawal={fit[0]} hostWithdrawal={fit[1]} usb={host} cableCurve={cableCurve}/></group>;
});
export function BleArmUsbLabels({fit,selected}:{fit:BleArmUsbFit;selected:string}){const pose=bleArmUsbPose(fit);return <TerminalLabels kind="usb" active={selected.startsWith('ra-arm-usb-')||selected==='ra-arm-computer-usb-port'} points={[pose.uno,pose.host]} text={['USB-B · Uno logic','USB-A · Computer host']}/>;}
