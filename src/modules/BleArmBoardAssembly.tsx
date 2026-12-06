import {memo} from 'react';
import {bleArmBoardPart,type BleArmBoardAssembly} from '../data/ble-arm-board-assembly';
import {raArmUnoAt,raArmPcaAt} from '../data/rover-arm-electronics';
import {bleArmRadioAt} from '../data/ble-arm-logic-harness';
import Uno from './BluetoothCarUno';
import Pca from './RoverArmPcaParts';
import Radio from './BluetoothWorkshopBoards';
const UnoModel=memo(Uno),PcaModel=memo(Pca),RadioModel=memo(Radio);
/** Board bodies only; the shared fixture supplies the animated mounting stack. */
export default function BleArmBoardAssembly({assembly,selected,choose}:{assembly:BleArmBoardAssembly;selected:string;choose:(id:string)=>void}){
 const uno=bleArmBoardPart(assembly,'ble-arm-uno-pcb'),pca=bleArmBoardPart(assembly,'ra-pca-board'),radio=bleArmBoardPart(assembly,'ble-arm-radio-pcb'),travel=(p:number)=>25*(1-p*p*(3-2*p));
 return <group name="ble-controller-boards">
  {uno.visible&&<group name="ble-mounting-uno" position={[raArmUnoAt[0],raArmUnoAt[1]+travel(uno.progress),raArmUnoAt[2]]}><group scale={50}><UnoModel partPrefix="ble-arm-" selected={selected} select={choose} powered={false} individualHeaders cpuGlyphs exactContacts exactHeaders flatUsbContacts/></group></group>}
  {pca.visible&&<group name="ble-mounting-pca" position={[raArmPcaAt[0],raArmPcaAt[1]+travel(pca.progress),raArmPcaAt[2]]}><PcaModel {...{selected,choose}}/></group>}
  {radio.visible&&<group name="ble-mounting-radio" position={[bleArmRadioAt[0],bleArmRadioAt[1]+travel(radio.progress),bleArmRadioAt[2]]}><group scale={1/.03}><RadioModel kind="bluefruit" idPrefix="ble-arm-radio" selected={selected} select={choose} powered={false} connected={false} uart individualHeaders individualComponents cpuGlyphs flatHeaderPins/></group></group>}
 </group>;
}
