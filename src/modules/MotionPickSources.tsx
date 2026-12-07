import Battery from './PickRoverBattery';
import Supply from './PickRoverServoSupply';
import Usb from './PickRoverUsb';
import Scope from './MotionPickPartScope';

/** Three independently switched supplies. USB contact withdrawal is physical;
 * wheel/servo power leads are fitted by the separate wiring assembly. */
export default function MotionPickSources({selected='',choose=()=>{},wheelOn=false,servoOn=false,usbOn=false,onWheelToggle,onServoToggle,onUsbToggle,usbWithdrawal=0,unoUsbWithdrawal=usbWithdrawal,bankUsbWithdrawal=usbWithdrawal}:{selected?:string;choose?:(id:string)=>void;wheelOn?:boolean;servoOn?:boolean;usbOn?:boolean;onWheelToggle?:()=>void;onServoToggle?:()=>void;onUsbToggle?:()=>void;usbWithdrawal?:number;unoUsbWithdrawal?:number;bankUsbWithdrawal?:number}){
 const original=selected.replace(/^motion-/,'pick-'),select=(id:string)=>choose(id.replace(/^pick-/,'motion-'));
 return <group name="motion-rover-sources" userData={{units:'mm',servoVoltage:5}}>
  <group name="motion-wheel-source-unit"><Scope from="pick-" to="motion-"><Battery selected={original} choose={select} on={wheelOn} onToggle={onWheelToggle}/></Scope></group>
  <group name="motion-servo-source-unit"><Scope from="pick-" to="motion-"><Supply selected={original} choose={select} on={servoOn} onToggle={onServoToggle} voltage={5}/></Scope></group>
  {/* Preserve the USB component's internal object names: its retained cable
      deformation adapter resolves those names after contact withdrawal. */}
  <group name="motion-usb-source-unit"><Scope from="pick-" to="motion-" names={false}><Usb selected={original} choose={select} on={usbOn} onToggle={onUsbToggle} unoWithdrawal={unoUsbWithdrawal} bankWithdrawal={bankUsbWithdrawal}/></Scope></group>
 </group>;
}
